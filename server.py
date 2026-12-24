import argparse
import gc
import io
import json
import logging
import os
import random
import re
import shutil
import socket
import sys
import threading
import time
import uuid
import webbrowser
from pathlib import Path
from typing import Callable, Optional

import numpy as np
from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

os.environ["TOKENIZERS_PARALLELISM"] = "false"

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)],
)
logger = logging.getLogger("murphy-th-voice")

BASE_DIR = Path(__file__).resolve().parent
WEB_DIR = BASE_DIR / "web"
OUTPUTS_DIR = BASE_DIR / "outputs"
UPLOADS_DIR = BASE_DIR / "uploads"
HISTORY_FILE = OUTPUTS_DIR / "history.json"
PRESETS_FILE = BASE_DIR / "custom_presets.json"

OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)


def split_long_script(text: str, max_chars: int = 240) -> list[str]:
    """Smartly split long Thai/multilingual text into natural chunks."""
    text = (text or "").strip()
    if not text:
        return []
    if len(text) <= max_chars:
        return [text]

    paragraphs = [p.strip() for p in re.split(r"\n+", text) if p.strip()]
    chunks: list[str] = []

    for para in paragraphs:
        if len(para) <= max_chars:
            chunks.append(para)
            continue

        # Split by strong sentence delimiters first
        sentences = [s.strip() for s in re.split(r"(?<=[.!?。！？])\s+", para) if s.strip()]
        buf = ""
        for sent in sentences:
            if len(sent) > max_chars:
                if buf:
                    chunks.append(buf.strip())
                    buf = ""
                # Further split long Thai/English sentences by spaces or commas
                tokens = re.split(r"(\s+|,|،|、|;)", sent)
                sub = ""
                for tok in tokens:
                    if len(sub) + len(tok) <= max_chars:
                        sub += tok
                    else:
                        if sub.strip():
                            chunks.append(sub.strip())
                        # If a single token is still longer than max_chars, hard slice
                        if len(tok) > max_chars:
                            for i in range(0, len(tok), max_chars):
                                part = tok[i : i + max_chars].strip()
                                if part:
                                    chunks.append(part)
                            sub = ""
                        else:
                            sub = tok
                if sub.strip():
                    chunks.append(sub.strip())
            elif not buf:
                buf = sent
            elif len(buf) + 1 + len(sent) <= max_chars:
                buf = f"{buf} {sent}"
            else:
                chunks.append(buf.strip())
                buf = sent
        if buf.strip():
            chunks.append(buf.strip())

    return chunks


def post_process_audio(
    wav: np.ndarray,
    sample_rate: int,
    speed: float = 1.0,
    normalize_loudness: bool = False,
) -> np.ndarray:
    """Apply optional pitch-preserving speed adjustment and -14 LUFS / peak normalization."""
    audio = np.asarray(wav, dtype=np.float32)
    if audio.ndim > 1:
        audio = np.mean(audio, axis=-1)

    speed = max(0.8, min(1.5, float(speed)))
    if abs(speed - 1.0) > 1e-3 and len(audio) > 0:
        import librosa

        audio = librosa.effects.time_stretch(audio, rate=speed).astype(np.float32)

    if normalize_loudness and len(audio) > 0:
        # Approximate -14 LUFS loudness normalization with -1.0 dBFS peak limiter
        rms = float(np.sqrt(np.mean(np.square(audio))) + 1e-9)
        target_rms = 10.0 ** (-14.0 / 20.0)  # ~0.1995
        gain = min(target_rms / rms, 10.0)
        audio = audio * gain
        peak = float(np.max(np.abs(audio)))
        ceiling = 10.0 ** (-1.0 / 20.0)  # ~0.891
        if peak > ceiling:
            audio = audio * (ceiling / peak)
    elif len(audio) > 0:
        peak = float(np.max(np.abs(audio)))
        if peak > 0.99:
            audio = audio * (0.99 / peak)

    return np.clip(audio, -1.0, 1.0).astype(np.float32)


def encode_mp3_320(wav: np.ndarray, sample_rate: int) -> bytes:
    """Encode float32 mono waveform to 320kbps MP3 bytes using lameenc."""
    import lameenc

    pcm16 = (np.clip(wav, -1.0, 1.0) * 32767.0).astype(np.int16)
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(320)
    encoder.set_in_sample_rate(int(sample_rate))
    encoder.set_channels(1)
    encoder.set_quality(2)
    mp3_data = encoder.encode(pcm16.tobytes())
    mp3_data += encoder.flush()
    return bytes(mp3_data)


class VoxCPMEngine:
    def __init__(self, model_id: str = "openbmb/VoxCPM2", device: str = "auto") -> None:
        self.model_id = model_id
        self.requested_device = device
        self.resolved_device = "cpu"
        self.cuda_available = False
        self.gpu_name = None
        self.voxcpm_installed = False
        self.env_checked = False
        self.model = None
        self.loading = False
        self.last_error: Optional[str] = None
        self._lock = threading.Lock()
        threading.Thread(target=self._detect_environment, daemon=True).start()

    def _detect_environment(self) -> None:
        if self.env_checked:
            return
        try:
            import torch

            self.cuda_available = bool(torch.cuda.is_available())
            if self.cuda_available:
                self.gpu_name = torch.cuda.get_device_name(0)
            if self.requested_device == "auto":
                self.resolved_device = "cuda" if self.cuda_available else "cpu"
            else:
                self.resolved_device = self.requested_device
        except Exception as exc:
            logger.warning("PyTorch detection warning: %s", exc)
            self.resolved_device = "cpu"

        try:
            import voxcpm  # noqa: F401

            self.voxcpm_installed = True
        except Exception:
            self.voxcpm_installed = False
        finally:
            self.env_checked = True

    def get_vram_info(self) -> dict:
        if not self.cuda_available:
            return {"vram_used_gb": None, "vram_total_gb": None, "vram_percent": None}
        try:
            import torch

            free_b, total_b = torch.cuda.mem_get_info(0)
            used_b = total_b - free_b
            used_gb = round(used_b / (1024 ** 3), 2)
            total_gb = round(total_b / (1024 ** 3), 2)
            pct = round((used_b / total_b) * 100.0, 1) if total_b > 0 else 0.0
            return {
                "vram_used_gb": used_gb,
                "vram_total_gb": total_gb,
                "vram_percent": pct,
            }
        except Exception:
            return {"vram_used_gb": None, "vram_total_gb": None, "vram_percent": None}

    def status(self) -> dict:
        vram = self.get_vram_info() if self.env_checked else {
            "vram_used_gb": None,
            "vram_total_gb": None,
            "vram_percent": None,
        }
        return {
            "model_id": self.model_id,
            "device": self.resolved_device,
            "cuda_available": self.cuda_available,
            "gpu_name": self.gpu_name,
            "voxcpm_installed": self.voxcpm_installed,
            "env_checked": self.env_checked,
            "model_loaded": self.model is not None,
            "loading": self.loading,
            "last_error": self.last_error,
            **vram,
        }

    def load_model(self):
        with self._lock:
            if self.model is not None:
                return self.model
            self.loading = True
            self.last_error = None
            try:
                import voxcpm

                logger.info(
                    "Loading VoxCPM model '%s' on device '%s' (load_denoiser=False, optimize=False)...",
                    self.model_id,
                    self.resolved_device,
                )
                self.model = voxcpm.VoxCPM.from_pretrained(
                    self.model_id,
                    load_denoiser=False,
                    optimize=False,
                    device=self.resolved_device,
                )
                self.voxcpm_installed = True
                logger.info("VoxCPM model loaded successfully.")
                return self.model
            except Exception as exc:
                self.last_error = str(exc)
                logger.exception("Failed to load VoxCPM model: %s", exc)
                raise
            finally:
                self.loading = False

    def unload_model(self) -> dict:
        with self._lock:
            if self.model is not None:
                logger.info("Unloading VoxCPM model from GPU/RAM...")
                try:
                    del self.model
                except Exception:
                    pass
                self.model = None
            gc.collect()
            if self.cuda_available:
                try:
                    import torch

                    torch.cuda.empty_cache()
                    torch.cuda.ipc_collect()
                except Exception as exc:
                    logger.warning("CUDA cache clear warning: %s", exc)
            logger.info("VRAM cleared.")
        return self.status()

    def generate(
        self,
        *,
        text: str,
        mode: str = "design",
        control: str = "",
        reference_wav_path: Optional[str] = None,
        prompt_text: str = "",
        cfg_value: float = 2.0,
        inference_timesteps: int = 10,
        seed: Optional[int] = None,
        normalize: bool = True,
        auto_split: bool = False,
        pause_ms: int = 350,
        progress_cb: Optional[Callable[[int, int, str], None]] = None,
    ):
        model = self.load_model()

        clean_text = (text or "").strip()
        if not clean_text:
            raise ValueError("กรุณาพิมพ์ข้อความที่ต้องการสร้างเสียง")

        clean_control = re.sub(r"[()（）]", "", (control or "").strip()).strip()
        clean_prompt_text = (prompt_text or "").strip()

        chunks = split_long_script(clean_text, max_chars=240) if auto_split else [clean_text]
        total_chunks = len(chunks)

        # Keep a single consistent seed across all chunks so tone/timbre stays unified
        effective_seed = int(seed) if seed is not None else random.randint(1, 2_147_483_647)

        audio_segments: list[np.ndarray] = []
        sample_rate = int(model.tts_model.sample_rate)
        used_seed = effective_seed

        # In Voice Design mode with multiple chunks, use Chunk 1's own audio as a vocal
        # reference anchor for Chunks 2..N so the speaker's voice stays 100% consistent!
        auto_anchor_path: Optional[Path] = None
        active_ref_path = reference_wav_path

        try:
            for idx, chunk_text in enumerate(chunks, start=1):
                if progress_cb:
                    progress_cb(idx, total_chunks, chunk_text[:60])

                if mode == "ultimate" and active_ref_path and clean_prompt_text:
                    final_text = chunk_text
                    kwargs = dict(
                        text=final_text,
                        prompt_wav_path=active_ref_path,
                        prompt_text=clean_prompt_text,
                        reference_wav_path=active_ref_path,
                        cfg_value=float(cfg_value),
                        inference_timesteps=int(inference_timesteps),
                        normalize=bool(normalize),
                        denoise=False,
                        seed=effective_seed,
                    )
                elif active_ref_path:
                    final_text = f"({clean_control}){chunk_text}" if clean_control else chunk_text
                    kwargs = dict(
                        text=final_text,
                        reference_wav_path=active_ref_path,
                        cfg_value=float(cfg_value),
                        inference_timesteps=int(inference_timesteps),
                        normalize=bool(normalize),
                        denoise=False,
                        seed=effective_seed,
                    )
                else:
                    final_text = f"({clean_control}){chunk_text}" if clean_control else chunk_text
                    kwargs = dict(
                        text=final_text,
                        cfg_value=float(cfg_value),
                        inference_timesteps=int(inference_timesteps),
                        normalize=bool(normalize),
                        denoise=False,
                        seed=effective_seed,
                    )

                logger.info(
                    "Synthesizing [%s %d/%d%s]: %s",
                    mode,
                    idx,
                    total_chunks,
                    " anchored" if (auto_anchor_path and active_ref_path == str(auto_anchor_path)) else "",
                    final_text[:90],
                )
                with self._lock:
                    wav = model.generate(**kwargs)
                    sample_rate = int(model.tts_model.sample_rate)
                    used_seed = getattr(model.tts_model, "last_successful_seed", effective_seed)

                wav_arr = np.asarray(wav, dtype=np.float32)
                audio_segments.append(wav_arr)

                # Save Chunk 1 (up to first 10s) as voice-consistency anchor for remaining chunks
                if idx == 1 and total_chunks > 1 and active_ref_path is None and len(wav_arr) > sample_rate:
                    import soundfile as sf

                    auto_anchor_path = UPLOADS_DIR / f"anchor_{uuid.uuid4().hex[:10]}.wav"
                    anchor_slice = wav_arr[: sample_rate * 10]
                    sf.write(str(auto_anchor_path), anchor_slice, sample_rate)
                    active_ref_path = str(auto_anchor_path)
                    logger.info("Locked Chunk 1 as voice anchor for remaining %d chunks.", total_chunks - 1)

                if idx < total_chunks and pause_ms > 0:
                    silence_len = int(sample_rate * (max(0, int(pause_ms)) / 1000.0))
                    if silence_len > 0:
                        audio_segments.append(np.zeros(silence_len, dtype=np.float32))
        finally:
            if auto_anchor_path and auto_anchor_path.exists():
                try:
                    auto_anchor_path.unlink()
                except Exception:
                    pass

        merged_wav = np.concatenate(audio_segments) if len(audio_segments) > 1 else audio_segments[0]
        return sample_rate, merged_wav, used_seed, total_chunks


engine = VoxCPMEngine()
jobs: dict[str, dict] = {}
jobs_lock = threading.Lock()


def _load_history() -> list:
    if not HISTORY_FILE.exists():
        return []
    try:
        return json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_history(items: list) -> None:
    HISTORY_FILE.write_text(json.dumps(items[:40], ensure_ascii=False, indent=2), encoding="utf-8")


def _load_presets() -> list:
    if not PRESETS_FILE.exists():
        return []
    try:
        return json.loads(PRESETS_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_presets(items: list) -> None:
    PRESETS_FILE.write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")


class CustomPresetCreate(BaseModel):
    name: str
    gender: str = "female"
    age_group: str = "teen"
    control: str = ""
    cfg_value: float = 2.0
    inference_timesteps: int = 10
    lock_seed: bool = False
    seed: Optional[int] = None


app = FastAPI(title="Murphy-TH Voice — VoxCPM2 Voice Studio", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/status")
def api_status():
    return engine.status()


@app.post("/api/load")
def api_load():
    if engine.model is not None or engine.loading:
        return {"ok": True, "status": engine.status()}

    def _bg_load():
        try:
            engine.load_model()
        except Exception:
            pass

    threading.Thread(target=_bg_load, daemon=True).start()
    return {"ok": True, "status": engine.status()}


@app.post("/api/unload")
def api_unload():
    st = engine.unload_model()
    return {"ok": True, "status": st}


@app.get("/api/presets")
def api_get_presets():
    return {"items": _load_presets()}


@app.post("/api/presets")
def api_create_preset(payload: CustomPresetCreate):
    name = (payload.name or "").strip()
    if not name:
        raise HTTPException(status_code=400, detail="กรุณาตั้งชื่อพรีเซ็ต")

    preset = {
        "id": uuid.uuid4().hex[:10],
        "name": name,
        "gender": (payload.gender or "female").strip(),
        "age_group": (payload.age_group or "teen").strip(),
        "control": (payload.control or "").strip(),
        "cfg_value": round(float(payload.cfg_value), 2),
        "inference_timesteps": int(payload.inference_timesteps),
        "lock_seed": bool(payload.lock_seed and payload.seed is not None),
        "seed": int(payload.seed) if (payload.lock_seed and payload.seed is not None) else None,
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
    }
    items = _load_presets()
    items.insert(0, preset)
    _save_presets(items)
    return JSONResponse(preset, status_code=201)


@app.delete("/api/presets/{preset_id}")
def api_delete_preset(preset_id: str):
    items = _load_presets()
    remaining = [p for p in items if p.get("id") != preset_id]
    _save_presets(remaining)
    return {"ok": True}


def _run_generation_and_save(
    *,
    text: str,
    mode: str,
    control: str,
    prompt_text: str,
    cfg_value: float,
    inference_timesteps: int,
    parsed_seed: Optional[int],
    normalize: bool,
    auto_split: bool,
    pause_ms: int,
    temp_ref_path: Optional[Path],
    gender: str = "female",
    age_group: str = "teen",
    progress_cb: Optional[Callable[[int, int, str], None]] = None,
) -> dict:
    import soundfile as sf

    t0 = time.perf_counter()
    sample_rate, wav, used_seed, chunk_count = engine.generate(
        text=text,
        mode=mode,
        control=control,
        reference_wav_path=str(temp_ref_path) if temp_ref_path else None,
        prompt_text=prompt_text,
        cfg_value=cfg_value,
        inference_timesteps=inference_timesteps,
        seed=parsed_seed,
        normalize=normalize,
        auto_split=auto_split,
        pause_ms=pause_ms,
        progress_cb=progress_cb,
    )
    elapsed = round(time.perf_counter() - t0, 2)

    clip_id = uuid.uuid4().hex[:10]
    filename = f"murphy_th_voice_{clip_id}.wav"
    out_path = OUTPUTS_DIR / filename
    sf.write(str(out_path), wav, sample_rate)

    duration = round(len(wav) / float(sample_rate), 2)
    item = {
        "id": clip_id,
        "filename": filename,
        "audio_url": f"/outputs/{filename}",
        "sample_rate": sample_rate,
        "duration": duration,
        "elapsed": elapsed,
        "seed": used_seed,
        "mode": mode,
        "gender": gender,
        "age_group": age_group,
        "control": control.strip(),
        "cfg_value": round(float(cfg_value), 2),
        "inference_timesteps": int(inference_timesteps),
        "chunks": chunk_count,
        "text": text.strip(),
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S"),
    }

    history = _load_history()
    history.insert(0, item)
    _save_history(history)
    return item


def _validate_and_stage_request(
    *,
    mode: str,
    prompt_text: str,
    seed: Optional[str],
    reference_audio: Optional[UploadFile],
) -> tuple[Optional[int], Optional[Path]]:
    if not engine.env_checked:
        engine._detect_environment()
    if not engine.voxcpm_installed:
        raise HTTPException(
            status_code=503,
            detail="VoxCPM กำลังติดตั้งหรือยังไม่ได้ติดตั้งในสภาพแวดล้อม Python ปัจจุบัน",
        )

    parsed_seed: Optional[int] = None
    if seed is not None and str(seed).strip() != "":
        try:
            parsed_seed = int(str(seed).strip())
        except ValueError:
            raise HTTPException(status_code=400, detail="Seed ต้องเป็นตัวเลขจำนวนเต็ม")

    temp_ref_path: Optional[Path] = None
    if reference_audio is not None and reference_audio.filename:
        suffix = Path(reference_audio.filename).suffix or ".wav"
        temp_ref_path = UPLOADS_DIR / f"ref_{uuid.uuid4().hex}{suffix}"
        with temp_ref_path.open("wb") as f:
            shutil.copyfileobj(reference_audio.file, f)

    if mode in ("clone", "ultimate") and temp_ref_path is None:
        raise HTTPException(status_code=400, detail="โหมดโคลนเสียงจำเป็นต้องอัปโหลดไฟล์เสียงต้นฉบับ")
    if mode == "ultimate" and not (prompt_text or "").strip():
        raise HTTPException(status_code=400, detail="โหมด Ultimate Cloning จำเป็นต้องใส่คำถอดเสียงของไฟล์ต้นฉบับ")

    return parsed_seed, temp_ref_path


@app.post("/api/generate")
async def api_generate(
    text: str = Form(...),
    mode: str = Form("design"),
    control: str = Form(""),
    prompt_text: str = Form(""),
    cfg_value: float = Form(2.0),
    inference_timesteps: int = Form(10),
    seed: Optional[str] = Form(None),
    normalize: bool = Form(True),
    auto_split: bool = Form(False),
    pause_ms: int = Form(350),
    gender: str = Form("female"),
    age_group: str = Form("teen"),
    reference_audio: Optional[UploadFile] = File(None),
):
    parsed_seed, temp_ref_path = _validate_and_stage_request(
        mode=mode, prompt_text=prompt_text, seed=seed, reference_audio=reference_audio
    )
    try:
        item = _run_generation_and_save(
            text=text,
            mode=mode,
            control=control,
            prompt_text=prompt_text,
            cfg_value=cfg_value,
            inference_timesteps=inference_timesteps,
            parsed_seed=parsed_seed,
            normalize=normalize,
            auto_split=auto_split,
            pause_ms=pause_ms,
            temp_ref_path=temp_ref_path,
            gender=gender,
            age_group=age_group,
        )
        return JSONResponse(item)
    except HTTPException:
        raise
    except Exception as exc:
        logger.exception("Generation error: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc))
    finally:
        if temp_ref_path and temp_ref_path.exists():
            try:
                temp_ref_path.unlink()
            except Exception:
                pass


@app.post("/api/generate_async")
async def api_generate_async(
    text: str = Form(...),
    mode: str = Form("design"),
    control: str = Form(""),
    prompt_text: str = Form(""),
    cfg_value: float = Form(2.0),
    inference_timesteps: int = Form(10),
    seed: Optional[str] = Form(None),
    normalize: bool = Form(True),
    auto_split: bool = Form(False),
    pause_ms: int = Form(350),
    gender: str = Form("female"),
    age_group: str = Form("teen"),
    reference_audio: Optional[UploadFile] = File(None),
):
    parsed_seed, temp_ref_path = _validate_and_stage_request(
        mode=mode, prompt_text=prompt_text, seed=seed, reference_audio=reference_audio
    )
    planned_chunks = split_long_script(text, max_chars=240) if auto_split else [text.strip()]
    total_chunks = max(1, len(planned_chunks))

    job_id = uuid.uuid4().hex[:12]
    with jobs_lock:
        jobs[job_id] = {
            "job_id": job_id,
            "status": "running",
            "current_chunk": 0,
            "total_chunks": total_chunks,
            "message": "กำลังเตรียมโมเดล VoxCPM2..." if engine.model is None else f"กำลังสร้างท่อนที่ 1/{total_chunks}...",
            "result": None,
            "error": None,
        }

    def _progress(curr: int, total: int, preview: str):
        with jobs_lock:
            if job_id in jobs:
                jobs[job_id]["current_chunk"] = curr
                jobs[job_id]["total_chunks"] = total
                jobs[job_id]["message"] = f"กำลังสร้างท่อนที่ {curr}/{total}..."

    def _worker():
        try:
            item = _run_generation_and_save(
                text=text,
                mode=mode,
                control=control,
                prompt_text=prompt_text,
                cfg_value=cfg_value,
                inference_timesteps=inference_timesteps,
                parsed_seed=parsed_seed,
                normalize=normalize,
                auto_split=auto_split,
                pause_ms=pause_ms,
                temp_ref_path=temp_ref_path,
                gender=gender,
                age_group=age_group,
                progress_cb=_progress,
            )
            with jobs_lock:
                jobs[job_id]["status"] = "done"
                jobs[job_id]["current_chunk"] = item.get("chunks", total_chunks)
                jobs[job_id]["message"] = "สร้างเสียงเสร็จสมบูรณ์!"
                jobs[job_id]["result"] = item
        except Exception as exc:
            logger.exception("Async generation error: %s", exc)
            with jobs_lock:
                jobs[job_id]["status"] = "error"
                jobs[job_id]["error"] = str(exc)
        finally:
            if temp_ref_path and temp_ref_path.exists():
                try:
                    temp_ref_path.unlink()
                except Exception:
                    pass

    threading.Thread(target=_worker, daemon=True).start()
    return {"job_id": job_id, "total_chunks": total_chunks}


@app.get("/api/jobs/{job_id}")
def api_job_status(job_id: str):
    with jobs_lock:
        job = jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="ไม่พบงานที่ระบุ")
    return job


@app.get("/api/export/{clip_id}")
def api_export_clip(
    clip_id: str,
    format: str = Query("wav", pattern="^(wav|mp3)$"),
    speed: float = Query(1.0, ge=0.8, le=1.5),
    normalize: bool = Query(False),
):
    history = _load_history()
    item = next((x for x in history if x.get("id") == clip_id), None)
    if not item:
        raise HTTPException(status_code=404, detail="ไม่พบไฟล์เสียงที่ต้องการส่งออก")

    src_path = OUTPUTS_DIR / item["filename"]
    if not src_path.exists():
        raise HTTPException(status_code=404, detail="ไฟล์เสียงต้นฉบับถูกลบไปแล้ว")

    import soundfile as sf

    wav, sr = sf.read(str(src_path), dtype="float32")
    processed = post_process_audio(wav, sr, speed=speed, normalize_loudness=normalize)

    base_name = f"murphy_th_voice_{clip_id}"
    if format == "mp3":
        mp3_bytes = encode_mp3_320(processed, sr)
        return Response(
            content=mp3_bytes,
            media_type="audio/mpeg",
            headers={"Content-Disposition": f'attachment; filename="{base_name}.mp3"'},
        )

    buf = io.BytesIO()
    sf.write(buf, processed, sr, format="WAV", subtype="PCM_16")
    return Response(
        content=buf.getvalue(),
        media_type="audio/wav",
        headers={"Content-Disposition": f'attachment; filename="{base_name}.wav"'},
    )


@app.get("/api/history")
def api_history():
    items = [item for item in _load_history() if (OUTPUTS_DIR / item["filename"]).exists()]
    return {"items": items}


@app.delete("/api/history/{clip_id}")
def api_delete_history(clip_id: str):
    history = _load_history()
    remaining = []
    for item in history:
        if item.get("id") == clip_id:
            fpath = OUTPUTS_DIR / item["filename"]
            if fpath.exists():
                fpath.unlink()
        else:
            remaining.append(item)
    _save_history(remaining)
    return {"ok": True}


app.mount("/outputs", StaticFiles(directory=str(OUTPUTS_DIR)), name="outputs")
app.mount("/assets", StaticFiles(directory=str(WEB_DIR / "assets")), name="assets")


@app.get("/")
def serve_index():
    return FileResponse(str(WEB_DIR / "index.html"))


@app.get("/favicon.ico")
def serve_favicon():
    return FileResponse(str(WEB_DIR / "assets" / "pokeball.ico"), media_type="image/x-icon")


@app.get("/styles.css")
def serve_css():
    return FileResponse(str(WEB_DIR / "styles.css"))


@app.get("/app.js")
def serve_js():
    return FileResponse(str(WEB_DIR / "app.js"))


def _is_port_open(host: str, port: int) -> bool:
    try:
        with socket.create_connection((host, port), timeout=0.35):
            return True
    except OSError:
        return False


def _open_browser_when_ready(host: str, port: int) -> None:
    url = f"http://{host}:{port}"
    for _ in range(40):
        if _is_port_open(host, port):
            webbrowser.open(url)
            return
        time.sleep(0.25)


def main():
    parser = argparse.ArgumentParser(description="Murphy-TH Voice — VoxCPM2 Pokémon Theme Web Studio")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8808)
    parser.add_argument("--model", default="openbmb/VoxCPM2")
    parser.add_argument("--device", default="auto")
    parser.add_argument("--preload", action="store_true", help="Preload VoxCPM model on startup")
    parser.add_argument("--open", action="store_true", help="Open browser automatically when server starts")
    args = parser.parse_args()

    url = f"http://{args.host}:{args.port}"
    if _is_port_open(args.host, args.port):
        logger.info("Murphy-TH Voice is already running at %s — opening browser...", url)
        if args.open:
            webbrowser.open(url)
        return

    global engine
    engine = VoxCPMEngine(model_id=args.model, device=args.device)
    if args.preload:
        threading.Thread(target=engine.load_model, daemon=True).start()
    if args.open:
        threading.Thread(target=_open_browser_when_ready, args=(args.host, args.port), daemon=True).start()

    import uvicorn

    logger.info("Starting Murphy-TH Voice server at %s", url)
    uvicorn.run(app, host=args.host, port=args.port)


if __name__ == "__main__":
    main()
