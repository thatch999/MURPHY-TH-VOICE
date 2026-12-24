const IDENTITY_MAP = {
  child: {
    male: "A young male child, little boy with a bright youthful boyish voice",
    female: "A young female child, little girl with a high-pitched bright cute feminine voice",
    label: "เด็ก",
  },
  teen: {
    male: "A young male teenager, teenage boy with a clear youthful masculine male voice",
    female: "A young female teenager, teenage girl with a clear, high-pitched, sweet feminine voice",
    label: "วัยรุ่น",
  },
  adult: {
    male: "An adult male speaker, grown man with a clear, resonant masculine male voice",
    female: "An adult female speaker, young woman with a clear, natural, feminine female voice",
    label: "วัยทำงาน",
  },
  middle: {
    male: "A middle-aged male speaker, mature man with a deep, sturdy masculine male voice",
    female: "A middle-aged female speaker, mature woman with a warm, steady feminine female voice",
    label: "วัยกลางคน",
  },
  elderly: {
    male: "An elderly male speaker, old grandfather with a deep, aged raspy masculine male voice",
    female: "An elderly female speaker, old grandmother with a gentle, aged feminine female voice",
    label: "ผู้สูงอายุ",
  },
};

const GENDER_LABELS = {
  male: "ชาย",
  female: "หญิง",
};

const PRESET_LIBRARY = {
  ghost: [
    {
      id: "ghost_folk",
      name: "นักเล่าเรื่องผีพื้นบ้านเสียงเนิบชวนขนลุก",
      style: "Thai folk ghost storyteller, slow unhurried eerie suspenseful delivery, calm and mysterious",
      cfg: 2.2,
      steps: 12,
    },
    {
      id: "ghost_whisper",
      name: "กระซิบหลอนเย็นยะเยือก",
      style: "chilling haunted whispering delivery, slow breathy unsettling horror atmosphere",
      cfg: 2.4,
      steps: 14,
    },
    {
      id: "ghost_doc",
      name: "บรรยายสารคดีอาชญากรรม/ลึกลับ",
      style: "serious true-crime and mystery documentary narrator, dark intriguing investigative cadence",
      cfg: 2.1,
      steps: 12,
    },
    {
      id: "ghost_sad_spirit",
      name: "วิญญาณเศร้าหลอนชวนขนลุก",
      style: "hollow melancholic ghostly tone, slow haunting and sorrowful delivery",
      cfg: 2.3,
      steps: 12,
    },
  ],
  social: [
    {
      id: "social_review",
      name: "รีวิวสายป้ายยาตื่นเต้น",
      style: "energetic social media influencer style, excited enthusiastic product review, friendly and persuasive",
      cfg: 2.0,
      steps: 10,
    },
    {
      id: "social_spoiler",
      name: "สปอยล์หนังกระชับน่าติดตาม",
      style: "crisp engaging movie recap narrator, snappy hooked storytelling delivery",
      cfg: 2.1,
      steps: 10,
    },
    {
      id: "social_comedy",
      name: "พากย์ตลกโบ๊ะบ๊ะกวนๆ",
      style: "playful comedic dubbing style, witty teasing sarcastic tone with lively humorous timing",
      cfg: 1.9,
      steps: 10,
    },
    {
      id: "social_live",
      name: "ไลฟ์ขายของพลังล้น",
      style: "high-energy charismatic livestream host, loud cheerful persuasive rapid delivery",
      cfg: 2.0,
      steps: 10,
    },
  ],
  news: [
    {
      id: "news_formal",
      name: "ผู้ประกาศข่าวชัดเจนทางการ",
      style: "professional broadcast news anchor, clear crisp articulation, composed authoritative steady delivery",
      cfg: 2.2,
      steps: 12,
    },
    {
      id: "news_podcast",
      name: "พอดแคสต์คุยสบายอบอุ่น",
      style: "warm conversational podcast host, soothing natural friendly studio tone, relaxed pacing",
      cfg: 1.9,
      steps: 10,
    },
    {
      id: "news_doc",
      name: "สารคดีเสียงทุ้มลึก",
      style: "rich cinematic documentary narrator, dignified calm measured majestic pacing",
      cfg: 2.2,
      steps: 12,
    },
    {
      id: "news_ai",
      name: "เสียงระบบ AI ผู้ช่วย",
      style: "clean futuristic AI assistant style, ultra-clear neutral polite voice with precise smooth cadence",
      cfg: 2.4,
      steps: 12,
    },
  ],
  anime: [
    {
      id: "anime_genki",
      name: "อนิเมะสดใสร่าเริง",
      style: "bright lively anime character style, expressive sweet cheerful energy",
      cfg: 2.0,
      steps: 10,
    },
    {
      id: "anime_cute",
      name: "ขี้อ้อนน่ารัก",
      style: "adorable soft affectionate anime style, gentle playful sweet and endearing tone",
      cfg: 2.0,
      steps: 11,
    },
    {
      id: "anime_shonen",
      name: "โชเน็นเลือดร้อนจริงจัง",
      style: "passionate fiery shonen anime hero style, bold determined intense heroic spirit",
      cfg: 2.1,
      steps: 11,
    },
    {
      id: "anime_villain",
      name: "ตัวร้ายเย็นชาเจ้าเล่ห์",
      style: "cold calculating aristocratic villain style, smooth menacing calm arrogant delivery",
      cfg: 2.3,
      steps: 12,
    },
    {
      id: "anime_kind_elder",
      name: "ผู้เฒ่าใจดีมีเมตตา",
      style: "warm wise kind-hearted mentor style, gentle compassionate storytelling tone",
      cfg: 2.1,
      steps: 12,
    },
  ],
};

const state = {
  mode: "design",
  referenceFile: null,
  generating: false,
  gender: "female",
  ageGroup: "teen",
  activeCategory: "anime",
  activePresetId: "anime_genki",
  activeStyleText: PRESET_LIBRARY.anime[0].style,
  customPromptOverride: null,
  customPresets: [],
  currentClip: null,
  modifiers: {
    timbre: [],
    emotion: [],
    pace: [],
  },
};

const els = {
  statusBadge: document.getElementById("statusBadge"),
  statusText: document.getElementById("statusText"),
  vramBadge: document.getElementById("vramBadge"),
  vramText: document.getElementById("vramText"),
  preloadBtn: document.getElementById("preloadBtn"),
  unloadBtn: document.getElementById("unloadBtn"),
  companionBubble: document.getElementById("companionBubble"),
  characterImg: document.getElementById("characterImg"),
  modeTabs: document.querySelectorAll(".mode-tab"),
  form: document.getElementById("ttsForm"),
  targetText: document.getElementById("targetText"),
  charCount: document.getElementById("charCount"),
  autoSplitToggle: document.getElementById("autoSplitToggle"),
  chunkPreviewBadge: document.getElementById("chunkPreviewBadge"),
  pauseControl: document.getElementById("pauseControl"),
  pauseMsSlider: document.getElementById("pauseMsSlider"),
  pauseMsVal: document.getElementById("pauseMsVal"),
  referenceAudioGroup: document.getElementById("referenceAudioGroup"),
  dropzone: document.getElementById("dropzone"),
  referenceAudio: document.getElementById("referenceAudio"),
  dropzoneText: document.getElementById("dropzoneText"),
  clearFileBtn: document.getElementById("clearFileBtn"),
  refPreviewAudio: document.getElementById("refPreviewAudio"),
  promptTextGroup: document.getElementById("promptTextGroup"),
  promptText: document.getElementById("promptText"),
  controlGroup: document.getElementById("controlGroup"),
  controlInput: document.getElementById("controlInput"),
  savePresetBtn: document.getElementById("savePresetBtn"),
  genderBtns: document.querySelectorAll("#genderGroup .identity-pill"),
  ageBtns: document.querySelectorAll("#ageGroup .identity-pill"),
  catBtns: document.querySelectorAll(".cat-btn"),
  savedCount: document.getElementById("savedCount"),
  presetGrid: document.getElementById("presetGrid"),
  tagRows: document.querySelectorAll(".tag-row"),
  resetModifiersBtn: document.getElementById("resetModifiersBtn"),
  sampleChips: document.querySelectorAll(".sample-chip"),
  cfgSlider: document.getElementById("cfgSlider"),
  cfgVal: document.getElementById("cfgVal"),
  stepsSlider: document.getElementById("stepsSlider"),
  stepsVal: document.getElementById("stepsVal"),
  seedInput: document.getElementById("seedInput"),
  normalizeCheck: document.getElementById("normalizeCheck"),
  progressWrap: document.getElementById("progressWrap"),
  progressLabel: document.getElementById("progressLabel"),
  progressPct: document.getElementById("progressPct"),
  progressFill: document.getElementById("progressFill"),
  generateBtn: document.getElementById("generateBtn"),
  generateIcon: document.getElementById("generateIcon"),
  generateLabel: document.getElementById("generateLabel"),
  errorBanner: document.getElementById("errorBanner"),
  resultAudio: document.getElementById("resultAudio"),
  playerMeta: document.getElementById("playerMeta"),
  exportButtons: document.getElementById("exportButtons"),
  downloadWavLink: document.getElementById("downloadWavLink"),
  downloadMp3Link: document.getElementById("downloadMp3Link"),
  playbackSpeedSlider: document.getElementById("playbackSpeedSlider"),
  playbackSpeedVal: document.getElementById("playbackSpeedVal"),
  resetSpeedBtn: document.getElementById("resetSpeedBtn"),
  exportNormalizeToggle: document.getElementById("exportNormalizeToggle"),
  waveCanvas: document.getElementById("waveCanvas"),
  historyList: document.getElementById("historyList"),
  presetModal: document.getElementById("presetModal"),
  presetModalForm: document.getElementById("presetModalForm"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelModalBtn: document.getElementById("cancelModalBtn"),
  modalPresetName: document.getElementById("modalPresetName"),
  modalPresetGender: document.getElementById("modalPresetGender"),
  modalPresetAge: document.getElementById("modalPresetAge"),
  modalPresetControl: document.getElementById("modalPresetControl"),
  modalPresetCfg: document.getElementById("modalPresetCfg"),
  modalPresetSteps: document.getElementById("modalPresetSteps"),
  modalLockSeed: document.getElementById("modalLockSeed"),
  modalPresetSeed: document.getElementById("modalPresetSeed"),
};

function setBubble(text) {
  els.companionBubble.textContent = text;
}

/* ---------- Smart Prompt Merger ---------- */
function getIdentityPhrase(gender, ageGroup) {
  const ageEntry = IDENTITY_MAP[ageGroup] || IDENTITY_MAP.adult;
  return ageEntry[gender] || ageEntry.female;
}

function buildMergedPrompt() {
  const identity = getIdentityPhrase(state.gender, state.ageGroup);
  const parts = [identity];

  if (state.activeStyleText) {
    parts.push(state.activeStyleText);
  }
  if (state.modifiers.timbre.length) {
    parts.push(state.modifiers.timbre.join(", "));
  }
  if (state.modifiers.emotion.length) {
    parts.push(state.modifiers.emotion.join(", "));
  }
  if (state.modifiers.pace.length) {
    parts.push(state.modifiers.pace.join(", "));
  }

  const merged = parts.join(", ");
  els.controlInput.value = merged;
  return merged;
}

function syncIdentityPills() {
  els.genderBtns.forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.gender === state.gender);
  });
  els.ageBtns.forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.age === state.ageGroup);
  });
}

function syncCategoryButtons() {
  els.catBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.cat === state.activeCategory);
  });
}

function checkGenderPronounHint() {
  const txt = els.targetText.value || "";
  if (state.gender === "female" && /(ครับ|ผม|นะครับ|กระผม)/.test(txt)) {
    setBubble("ทริค: ข้อความมีคำว่า 'ครับ/ผม' ซึ่ง VoxCPM2 มักตีความเป็นผู้ชาย แนะนำเปลี่ยนเป็น 'ค่ะ/ดิฉัน/หนู' หรือดัน CFG ไปที่ 2.6–3.0 เพื่อให้ได้เสียงผู้หญิงชัดเจนนะคะ!");
    return true;
  }
  if (state.gender === "male" && /(ค่ะ|คะ|ดิฉัน|หนู)/.test(txt)) {
    setBubble("ทริค: ข้อความมีคำว่า 'ค่ะ/คะ/ดิฉัน' ซึ่ง VoxCPM2 มักตีความเป็นผู้หญิง แนะนำเปลี่ยนเป็น 'ครับ/ผม' หรือดัน CFG ไปที่ 2.6–3.0 เพื่อให้ได้เสียงผู้ชายชัดเจนนะคะ!");
    return true;
  }
  return false;
}

/* ---------- Row 1: Gender & Age Handlers ---------- */
els.genderBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.gender = btn.dataset.gender;
    syncIdentityPills();
    buildMergedPrompt();
    if (!checkGenderPronounHint()) {
      const gLabel = GENDER_LABELS[state.gender];
      const aLabel = IDENTITY_MAP[state.ageGroup]?.label || "";
      setBubble(`เปลี่ยนตัวตนผู้พูดเป็น "${gLabel} • ${aLabel}" เรียบร้อย โดยยังเก็บสไตล์เดิมไว้ครบ ปิก๊ะ!`);
    }
  });
});

els.ageBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.ageGroup = btn.dataset.age;
    syncIdentityPills();
    buildMergedPrompt();
    if (!checkGenderPronounHint()) {
      const gLabel = GENDER_LABELS[state.gender];
      const aLabel = IDENTITY_MAP[state.ageGroup]?.label || "";
      setBubble(`เปลี่ยนช่วงวัยเป็น "${gLabel} • ${aLabel}" แล้ว อัปเดต Prompt ให้อัตโนมัติเลย!`);
    }
  });
});

/* ---------- Row 2: Speaking Style Presets ---------- */
function renderPresetGrid() {
  els.presetGrid.innerHTML = "";
  const cat = state.activeCategory;
  const list = cat === "saved" ? state.customPresets : (PRESET_LIBRARY[cat] || []);

  if (!list.length) {
    els.presetGrid.innerHTML =
      '<p class="empty-history" style="grid-column:1/-1;">ยังไม่มีพรีเซ็ตที่บันทึกไว้ — กดปุ่ม "⭐ บันทึกเป็นพรีเซ็ต" เพื่อเก็บสไตล์เสียงตัวละครที่ชอบได้เลย</p>';
    return;
  }

  list.forEach((p) => {
    const card = document.createElement("div");
    card.className = `preset-card${state.activePresetId === p.id ? " active" : ""}`;
    card.setAttribute("role", "button");
    card.tabIndex = 0;

    const cfg = p.cfg ?? p.cfg_value ?? 2.0;
    const steps = p.steps ?? p.inference_timesteps ?? 10;
    let extraMeta = "";
    if (cat === "saved") {
      const gTxt = GENDER_LABELS[p.gender] || "";
      const aTxt = IDENTITY_MAP[p.age_group]?.label || "";
      const idTxt = gTxt || aTxt ? `${gTxt}${aTxt ? " " + aTxt : ""} • ` : "";
      const seedTxt = p.lock_seed && p.seed != null ? ` • 🔒 ${p.seed}` : "";
      extraMeta = `${idTxt}CFG ${cfg} • Steps ${steps}${seedTxt}`;
    } else {
      extraMeta = `CFG ${cfg} • Steps ${steps}`;
    }

    card.innerHTML = `
      <div class="preset-card-title"></div>
      <div class="preset-card-meta"></div>
    `;
    card.querySelector(".preset-card-title").textContent = p.name;
    card.querySelector(".preset-card-meta").textContent = extraMeta;

    if (cat === "saved") {
      const del = document.createElement("button");
      del.type = "button";
      del.className = "preset-card-del";
      del.title = "ลบพรีเซ็ตนี้";
      del.textContent = "×";
      del.addEventListener("click", async (e) => {
        e.stopPropagation();
        await fetch(`/api/presets/${p.id}`, { method: "DELETE" });
        await loadCustomPresets();
      });
      card.appendChild(del);
    }

    const applyPreset = () => {
      if (cat === "saved") {
        state.activePresetId = p.id;
        if (p.gender) state.gender = p.gender;
        if (p.age_group) state.ageGroup = p.age_group;
        syncIdentityPills();
        // Strip leading identity phrase if present so future gender/age changes still work smoothly
        const rawCtrl = p.control || "";
        state.activeStyleText = rawCtrl.replace(/^An?\s+[^,]+(?:,\s*[^,]+)?\s+voice,?\s*/i, "").trim();
        els.controlInput.value = rawCtrl;
        if (p.lock_seed && p.seed != null) {
          els.seedInput.value = String(p.seed);
        }
      } else {
        if (state.activePresetId === p.id) {
          // Toggle off speaking style if clicked again
          state.activePresetId = null;
          state.activeStyleText = "";
        } else {
          state.activePresetId = p.id;
          state.activeStyleText = p.style;
        }
        buildMergedPrompt();
      }

      els.cfgSlider.value = cfg;
      els.cfgVal.textContent = Number(cfg).toFixed(1);
      els.stepsSlider.value = steps;
      els.stepsVal.textContent = String(steps);
      renderPresetGrid();
      setBubble(`เลือกสไตล์ "${p.name}" พร้อมปรับ CFG ${cfg} / Steps ${steps} ให้อัตโนมัติแล้ว ปิก๊ะ!`);
    };

    card.addEventListener("click", applyPreset);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        applyPreset();
      }
    });
    els.presetGrid.appendChild(card);
  });
}

async function loadCustomPresets() {
  try {
    const res = await fetch("/api/presets");
    const data = await res.json();
    state.customPresets = data.items || [];
    els.savedCount.textContent = String(state.customPresets.length);
    if (state.activeCategory === "saved") {
      renderPresetGrid();
    }
  } catch {
    // ignore
  }
}

/* ---------- Row 3: Quick Modifiers ---------- */
els.tagRows.forEach((row) => {
  const group = row.dataset.group;
  const isSingle = row.dataset.single === "true";
  row.querySelectorAll(".tag-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const val = chip.dataset.en;
      const already = chip.classList.contains("selected");
      if (isSingle) {
        row.querySelectorAll(".tag-chip").forEach((c) => c.classList.remove("selected"));
        state.modifiers[group] = [];
        if (!already) {
          chip.classList.add("selected");
          state.modifiers[group] = [val];
        }
      } else {
        chip.classList.toggle("selected");
        if (already) {
          state.modifiers[group] = state.modifiers[group].filter((v) => v !== val);
        } else {
          state.modifiers[group].push(val);
        }
      }
      buildMergedPrompt();
    });
  });
});

els.resetModifiersBtn.addEventListener("click", () => {
  Object.keys(state.modifiers).forEach((k) => {
    state.modifiers[k] = [];
  });
  document.querySelectorAll(".tag-chip.selected").forEach((c) => c.classList.remove("selected"));
  buildMergedPrompt();
});

/* ---------- Long Script & Char Count ---------- */
function estimateChunks(text) {
  const clean = (text || "").trim();
  if (!clean) return 0;
  if (clean.length <= 240) return 1;
  return Math.max(1, Math.ceil(clean.length / 220));
}

function updateCharCount() {
  const txt = els.targetText.value;
  els.charCount.textContent = `${txt.length} ตัวอักษร`;
  if (els.autoSplitToggle.checked) {
    const n = estimateChunks(txt);
    els.chunkPreviewBadge.textContent = `แบ่งอัตโนมัติ ~${n} ท่อน`;
    els.chunkPreviewBadge.classList.remove("hidden");
  } else {
    els.chunkPreviewBadge.classList.add("hidden");
  }
}

function setMode(mode) {
  state.mode = mode;
  els.modeTabs.forEach((btn) => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", active ? "true" : "false");
  });

  if (mode === "design") {
    els.referenceAudioGroup.classList.add("hidden");
    els.promptTextGroup.classList.add("hidden");
    els.controlGroup.classList.remove("hidden");
    setBubble("โหมดออกแบบเสียง! เลือกเพศ-วัย สไตล์การพูด และโทนเสริมได้เลย ปิก๊ะ!");
  } else if (mode === "clone") {
    els.referenceAudioGroup.classList.remove("hidden");
    els.promptTextGroup.classList.add("hidden");
    els.controlGroup.classList.remove("hidden");
    setBubble("โหมดโคลนเสียง! อัปโหลดไฟล์เสียงต้นฉบับ 3-15 วินาที แล้วปรับอารมณ์เสียงเพิ่มได้ด้วยนะ!");
  } else {
    els.referenceAudioGroup.classList.remove("hidden");
    els.promptTextGroup.classList.remove("hidden");
    els.controlGroup.classList.add("hidden");
    setBubble("โหมด Master Ball โคลนขั้นเทพ! ใส่ไฟล์เสียงพร้อมคำถอดเสียงเพื่อเก็บรายละเอียดทุกอารมณ์!");
  }
}

/* ---------- Save Custom Preset Modal ---------- */
function openPresetModal({
  name = "",
  gender = state.gender,
  ageGroup = state.ageGroup,
  control = "",
  cfg = 2.0,
  steps = 10,
  seed = "",
  lockSeed = false,
} = {}) {
  els.modalPresetName.value = name;
  els.modalPresetGender.value = gender || "female";
  els.modalPresetAge.value = ageGroup || "teen";
  els.modalPresetControl.value = control;
  els.modalPresetCfg.value = cfg;
  els.modalPresetSteps.value = steps;
  els.modalPresetSeed.value = seed ?? "";
  els.modalLockSeed.checked = Boolean(lockSeed && seed !== "" && seed != null);
  els.presetModal.classList.remove("hidden");
  els.modalPresetName.focus();
}

function closePresetModal() {
  els.presetModal.classList.add("hidden");
}

els.savePresetBtn.addEventListener("click", () => {
  const currentSeed = els.seedInput.value.trim() || (state.currentClip?.seed ?? "");
  openPresetModal({
    name: "",
    gender: state.gender,
    ageGroup: state.ageGroup,
    control: els.controlInput.value.trim(),
    cfg: els.cfgSlider.value,
    steps: els.stepsSlider.value,
    seed: currentSeed,
    lockSeed: Boolean(els.seedInput.value.trim()),
  });
});

els.closeModalBtn.addEventListener("click", closePresetModal);
els.cancelModalBtn.addEventListener("click", closePresetModal);
els.presetModal.addEventListener("click", (e) => {
  if (e.target === els.presetModal) closePresetModal();
});

els.presetModalForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    name: els.modalPresetName.value.trim(),
    gender: els.modalPresetGender.value,
    age_group: els.modalPresetAge.value,
    control: els.modalPresetControl.value.trim(),
    cfg_value: Number(els.modalPresetCfg.value) || 2.0,
    inference_timesteps: Number(els.modalPresetSteps.value) || 10,
    lock_seed: els.modalLockSeed.checked,
    seed: els.modalPresetSeed.value.trim() !== "" ? Number(els.modalPresetSeed.value.trim()) : null,
  };
  const res = await fetch("/api/presets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (res.ok) {
    closePresetModal();
    await loadCustomPresets();
    state.activeCategory = "saved";
    syncCategoryButtons();
    renderPresetGrid();
    setBubble(`บันทึกพรีเซ็ต "${payload.name}" เรียบร้อยแล้ว ปิก๊ะ!`);
  }
});

/* ---------- Reference Audio Upload ---------- */
function setReferenceFile(file) {
  state.referenceFile = file;
  if (!file) {
    els.referenceAudio.value = "";
    els.dropzoneText.innerHTML =
      "<strong>คลิกเพื่อเลือกไฟล์เสียง หรือลากมาวางที่นี่</strong><span>รองรับ WAV, MP3, FLAC, M4A, OGG (แนะนำความยาว 3–15 วินาที เสียงชัดไม่มีเสียงรบกวน)</span>";
    els.clearFileBtn.classList.add("hidden");
    els.refPreviewAudio.classList.add("hidden");
    els.refPreviewAudio.src = "";
    return;
  }

  els.dropzoneText.innerHTML = `<strong>เลือกไฟล์แล้ว: ${file.name}</strong><span>ขนาด ${(file.size / 1024).toFixed(1)} KB — พร้อมโคลนเสียง</span>`;
  els.clearFileBtn.classList.remove("hidden");
  els.refPreviewAudio.src = URL.createObjectURL(file);
  els.refPreviewAudio.classList.remove("hidden");
}

function showError(msg) {
  if (!msg) {
    els.errorBanner.classList.add("hidden");
    els.errorBanner.textContent = "";
    return;
  }
  els.errorBanner.textContent = msg;
  els.errorBanner.classList.remove("hidden");
}

/* ---------- Electric Waveform Visualizer ---------- */
let wavePhase = 0;
let waveAnimating = false;

function drawWave(active = false) {
  const canvas = els.waveCanvas;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const bars = 64;
  const gap = 4;
  const barW = (w - gap * (bars - 1)) / bars;

  for (let i = 0; i < bars; i++) {
    const amp = active
      ? 0.22 + 0.68 * Math.abs(Math.sin(wavePhase + i * 0.35) * Math.cos(wavePhase * 0.6 + i * 0.14))
      : 0.12 + 0.2 * Math.abs(Math.sin(i * 0.45));
    const barH = Math.max(6, amp * (h - 14));
    const x = i * (barW + gap);
    const y = (h - barH) / 2;

    const grad = ctx.createLinearGradient(0, y, 0, y + barH);
    grad.addColorStop(0, "#ffe159");
    grad.addColorStop(0.55, "#ffcb05");
    grad.addColorStop(1, "#ee1515");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 3);
    ctx.fill();
  }
}

function tickWave() {
  if (!waveAnimating) {
    drawWave(false);
    return;
  }
  wavePhase += 0.12;
  drawWave(true);
  requestAnimationFrame(tickWave);
}

function setWaveActive(active) {
  waveAnimating = active;
  els.characterImg.classList.toggle("speaking", active);
  if (active) {
    requestAnimationFrame(tickWave);
  } else {
    drawWave(false);
  }
}

/* ---------- Status & VRAM Management ---------- */
async function refreshStatus() {
  try {
    const res = await fetch("/api/status");
    const data = await res.json();
    els.statusBadge.classList.remove("status-idle", "status-ready", "status-loading", "status-error");

    const gpuLabel =
      data.cuda_available && data.gpu_name
        ? data.gpu_name.replace("NVIDIA GeForce ", "")
        : data.device.toUpperCase();

    if (data.vram_used_gb != null && data.vram_total_gb != null) {
      els.vramBadge.classList.remove("hidden");
      els.vramText.textContent = `VRAM: ${data.vram_used_gb.toFixed(1)} / ${data.vram_total_gb.toFixed(1)} GB`;
    } else {
      els.vramBadge.classList.add("hidden");
    }

    if (!data.env_checked) {
      els.statusBadge.classList.add("status-loading");
      els.statusText.textContent = "กำลังตรวจสอบ GPU / VoxCPM2...";
      els.preloadBtn.disabled = true;
      els.unloadBtn.classList.add("hidden");
    } else if (data.loading) {
      els.statusBadge.classList.add("status-loading");
      els.statusText.textContent = `กำลังโหลด VoxCPM2 (${gpuLabel})...`;
      els.preloadBtn.disabled = true;
      els.unloadBtn.classList.add("hidden");
    } else if (data.model_loaded) {
      els.statusBadge.classList.add("status-ready");
      els.statusText.textContent = `พร้อมใช้งาน • VoxCPM2 (${gpuLabel})`;
      els.preloadBtn.classList.add("hidden");
      els.unloadBtn.classList.remove("hidden");
      els.unloadBtn.disabled = false;
    } else if (!data.voxcpm_installed) {
      els.statusBadge.classList.add("status-error");
      els.statusText.textContent = "ยังไม่ได้ติดตั้ง VoxCPM";
      els.unloadBtn.classList.add("hidden");
    } else {
      els.statusBadge.classList.add("status-idle");
      els.statusText.textContent = `สแตนด์บาย • ${gpuLabel} (โหลดเมื่อใช้งาน)`;
      els.preloadBtn.disabled = false;
      els.preloadBtn.classList.remove("hidden");
      els.unloadBtn.classList.add("hidden");
    }
  } catch {
    els.statusText.textContent = "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์";
  }
}

/* ---------- Audio Post-Processing & Export Links ---------- */
function updateExportLinks() {
  if (!state.currentClip) return;
  const speed = Number(els.playbackSpeedSlider.value).toFixed(2);
  const norm = els.exportNormalizeToggle.checked ? "true" : "false";
  const id = state.currentClip.id;
  els.downloadWavLink.href = `/api/export/${id}?format=wav&speed=${speed}&normalize=${norm}`;
  els.downloadWavLink.download = `murphy_th_voice_${id}.wav`;
  els.downloadMp3Link.href = `/api/export/${id}?format=mp3&speed=${speed}&normalize=${norm}`;
  els.downloadMp3Link.download = `murphy_th_voice_${id}.mp3`;
  els.resultAudio.playbackRate = Number(speed);
}

function playClip(item) {
  state.currentClip = item;
  els.resultAudio.src = item.audio_url;
  const chunkInfo = item.chunks && item.chunks > 1 ? ` • ${item.chunks} ท่อน` : "";
  els.playerMeta.textContent = `ความยาว ${item.duration} วินาที • ${Math.round(item.sample_rate / 1000)}kHz${chunkInfo} • ใช้เวลาสร้าง ${item.elapsed ?? "-"}s • Seed: ${item.seed ?? "-"}`;
  els.exportButtons.classList.remove("hidden");
  updateExportLinks();
  els.resultAudio.play().catch(() => {});
}

/* ---------- History (Pokédex Voice Log) ---------- */
function modeIconPath(mode) {
  if (mode === "clone") return "/assets/png/icon-mic-poke.png";
  if (mode === "ultimate") return "/assets/png/icon-masterball.png";
  return "/assets/png/icon-thunderbolt.png";
}

async function loadHistory() {
  try {
    const res = await fetch("/api/history");
    const data = await res.json();
    const items = data.items || [];
    if (!items.length) {
      els.historyList.innerHTML = '<p class="empty-history">ยังไม่มีประวัติการสร้างเสียง</p>';
      return;
    }

    els.historyList.innerHTML = "";
    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "history-item";
      const chunkText = item.chunks && item.chunks > 1 ? ` • ${item.chunks} ท่อน` : "";
      row.innerHTML = `
        <img src="${modeIconPath(item.mode)}" alt="" class="png-icon-sm" />
        <div class="history-info">
          <div class="history-text"></div>
          <div class="history-meta">${item.created_at} • ${item.duration}s • ${Math.round(item.sample_rate / 1000)}kHz${chunkText} • Seed ${item.seed ?? "-"}</div>
        </div>
        <div class="history-actions">
          <button type="button" class="btn-mini btn-play">เล่น</button>
          <button type="button" class="btn-mini btn-save-hist">⭐ บันทึกพรีเซ็ต</button>
          <a class="btn-mini" href="/api/export/${item.id}?format=wav" download="${item.filename}">WAV</a>
          <a class="btn-mini" href="/api/export/${item.id}?format=mp3" download="murphy_th_voice_${item.id}.mp3">MP3</a>
          <button type="button" class="btn-mini btn-mini-del">ลบ</button>
        </div>
      `;
      row.querySelector(".history-text").textContent = item.text;
      row.querySelector(".btn-play").addEventListener("click", () => playClip(item));
      row.querySelector(".btn-save-hist").addEventListener("click", () => {
        openPresetModal({
          name: "",
          gender: item.gender || state.gender,
          ageGroup: item.age_group || state.ageGroup,
          control: item.control || "",
          cfg: item.cfg_value ?? 2.0,
          steps: item.inference_timesteps ?? 10,
          seed: item.seed ?? "",
          lockSeed: item.seed != null,
        });
      });
      row.querySelector(".btn-mini-del").addEventListener("click", async () => {
        await fetch(`/api/history/${item.id}`, { method: "DELETE" });
        loadHistory();
      });
      els.historyList.appendChild(row);
    });
  } catch {
    // ignore
  }
}

/* ---------- Event Bindings ---------- */
els.modeTabs.forEach((btn) => {
  btn.addEventListener("click", () => setMode(btn.dataset.mode));
});

els.catBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.activeCategory = btn.dataset.cat;
    syncCategoryButtons();
    renderPresetGrid();
  });
});

els.targetText.addEventListener("input", updateCharCount);

els.autoSplitToggle.addEventListener("change", () => {
  els.pauseControl.classList.toggle("hidden", !els.autoSplitToggle.checked);
  updateCharCount();
});

els.pauseMsSlider.addEventListener("input", () => {
  els.pauseMsVal.textContent = `${els.pauseMsSlider.value} ms`;
});

els.sampleChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    els.targetText.value = chip.dataset.text;
    if (chip.dataset.control) {
      els.controlInput.value = chip.dataset.control;
    }
    updateCharCount();
    setBubble("ใส่ข้อความตัวอย่างให้แล้ว! กดปุ่มสร้างเสียงได้เลย ปิก๊ะ!");
  });
});

els.cfgSlider.addEventListener("input", () => {
  els.cfgVal.textContent = Number(els.cfgSlider.value).toFixed(1);
});

els.stepsSlider.addEventListener("input", () => {
  els.stepsVal.textContent = els.stepsSlider.value;
});

els.playbackSpeedSlider.addEventListener("input", () => {
  els.playbackSpeedVal.textContent = `${Number(els.playbackSpeedSlider.value).toFixed(2)}x`;
  updateExportLinks();
});

els.resetSpeedBtn.addEventListener("click", () => {
  els.playbackSpeedSlider.value = "1.0";
  els.playbackSpeedVal.textContent = "1.00x";
  updateExportLinks();
});

els.exportNormalizeToggle.addEventListener("change", updateExportLinks);

els.dropzone.addEventListener("click", (e) => {
  if (e.target === els.clearFileBtn) return;
  els.referenceAudio.click();
});

els.referenceAudio.addEventListener("change", () => {
  if (els.referenceAudio.files && els.referenceAudio.files[0]) {
    setReferenceFile(els.referenceAudio.files[0]);
  }
});

els.dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  els.dropzone.classList.add("dragover");
});

els.dropzone.addEventListener("dragleave", () => {
  els.dropzone.classList.remove("dragover");
});

els.dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  els.dropzone.classList.remove("dragover");
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    setReferenceFile(e.dataTransfer.files[0]);
  }
});

els.clearFileBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  setReferenceFile(null);
});

els.preloadBtn.addEventListener("click", async () => {
  setBubble("กำลังปลุกพลังโมเดล VoxCPM2... ครั้งแรกอาจใช้เวลาดาวน์โหลดโมเดลสักครู่นะคะ!");
  await fetch("/api/load", { method: "POST" });
  refreshStatus();
});

els.unloadBtn.addEventListener("click", async () => {
  els.unloadBtn.disabled = true;
  setBubble("กำลังคืนหน่วยความจำ VRAM ให้การ์ดจอ...");
  await fetch("/api/unload", { method: "POST" });
  await refreshStatus();
  setBubble("คืน VRAM เรียบร้อยแล้ว! เมื่อกดสร้างเสียงรอบหน้า โมเดลจะโหลดกลับอัตโนมัติค่ะ");
});

els.resultAudio.addEventListener("play", () => {
  els.resultAudio.playbackRate = Number(els.playbackSpeedSlider.value);
  setWaveActive(true);
});
els.resultAudio.addEventListener("pause", () => setWaveActive(false));
els.resultAudio.addEventListener("ended", () => setWaveActive(false));

/* ---------- Generate with Async Progress Polling ---------- */
function setProgress(show, label = "", pct = 0) {
  els.progressWrap.classList.toggle("hidden", !show);
  if (show) {
    els.progressLabel.textContent = label;
    els.progressPct.textContent = `${Math.round(pct)}%`;
    els.progressFill.style.width = `${Math.min(100, Math.max(4, pct))}%`;
  }
}

els.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (state.generating) return;
  showError("");

  const text = els.targetText.value.trim();
  if (!text) {
    showError("กรุณาพิมพ์ข้อความที่ต้องการสร้างเสียงก่อนนะคะ");
    return;
  }

  if ((state.mode === "clone" || state.mode === "ultimate") && !state.referenceFile) {
    showError("กรุณาอัปโหลดไฟล์เสียงต้นฉบับสำหรับโหมดโคลนเสียง");
    return;
  }

  if (state.mode === "ultimate" && !els.promptText.value.trim()) {
    showError("กรุณาใส่คำถอดเสียงของไฟล์ต้นฉบับในโหมด Ultimate Cloning");
    return;
  }

  state.generating = true;
  els.generateBtn.disabled = true;
  els.generateIcon.classList.add("spinning");
  els.generateLabel.textContent = "กำลังร่ายพลังเสียง VoxCPM2...";
  setWaveActive(true);
  setProgress(true, "กำลังเริ่มงานสร้างเสียง...", 8);
  setBubble("ปิกาจูกำลังชาร์จพลังเสียงให้คุณ! รอสักครู่นะคะ...");

  try {
    const fd = new FormData();
    fd.append("text", text);
    fd.append("mode", state.mode);
    fd.append("gender", state.gender);
    fd.append("age_group", state.ageGroup);
    fd.append("control", els.controlInput.value.trim());
    fd.append("prompt_text", els.promptText.value.trim());
    fd.append("cfg_value", els.cfgSlider.value);
    fd.append("inference_timesteps", els.stepsSlider.value);
    fd.append("seed", els.seedInput.value.trim());
    fd.append("normalize", els.normalizeCheck.checked ? "true" : "false");
    fd.append("auto_split", els.autoSplitToggle.checked ? "true" : "false");
    fd.append("pause_ms", els.pauseMsSlider.value);
    if (state.referenceFile && state.mode !== "design") {
      fd.append("reference_audio", state.referenceFile);
    }

    const startRes = await fetch("/api/generate_async", {
      method: "POST",
      body: fd,
    });
    const startData = await startRes.json();
    if (!startRes.ok) {
      throw new Error(startData.detail || "เกิดข้อผิดพลาดในการเริ่มสร้างเสียง");
    }

    const jobId = startData.job_id;
    let finalResult = null;

    while (true) {
      await new Promise((r) => setTimeout(r, 450));
      const pollRes = await fetch(`/api/jobs/${jobId}`);
      const job = await pollRes.json();
      if (!pollRes.ok) {
        throw new Error(job.detail || "ไม่สามารถตรวจสอบสถานะงานได้");
      }

      if (job.status === "running") {
        const total = Math.max(1, job.total_chunks || 1);
        const curr = Math.max(0, job.current_chunk || 0);
        const pct = curr > 0 ? Math.min(95, ((curr - 0.35) / total) * 100) : 12;
        setProgress(true, job.message || `กำลังสร้างท่อนที่ ${Math.max(1, curr)}/${total}...`, pct);
      } else if (job.status === "done") {
        setProgress(true, "สร้างเสียงเสร็จสมบูรณ์!", 100);
        finalResult = job.result;
        break;
      } else if (job.status === "error") {
        throw new Error(job.error || "เกิดข้อผิดพลาดระหว่างสร้างเสียง");
      }
    }

    setBubble("สร้างเสียงสำเร็จแล้ว! ปรับความเร็วหรือดาวน์โหลด WAV/MP3 ได้เลยนะ ปิก๊ะ!");
    playClip(finalResult);
    loadHistory();
    refreshStatus();
  } catch (err) {
    showError(err.message || "เกิดข้อผิดพลาดในการเชื่อมต่อ");
    setBubble("อุ๊ปส์! เกิดข้อผิดพลาดเล็กน้อย ลองตรวจสอบข้อความหรือสถานะโมเดลดูนะคะ");
    setWaveActive(false);
  } finally {
    state.generating = false;
    els.generateBtn.disabled = false;
    els.generateIcon.classList.remove("spinning");
    els.generateLabel.textContent = "สร้างเสียงด้วยพลัง VoxCPM2!";
    setTimeout(() => setProgress(false), 1200);
  }
});

/* ---------- Init ---------- */
syncIdentityPills();
syncCategoryButtons();
buildMergedPrompt();
updateCharCount();
drawWave(false);
renderPresetGrid();
loadCustomPresets();
refreshStatus();
loadHistory();
setInterval(refreshStatus, 5000);
