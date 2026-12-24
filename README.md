<div align="center">
  <img src="web/assets/png/trainer-pikachu.png" alt="Murphy-TH Voice" width="220" />
  <h1>MURPHY-TH VOICE</h1>
  <p><b>Pokémon Dark-Theme Thai &amp; 30-Language Voice AI Studio powered by OpenBMB VoxCPM2 (48kHz)</b></p>
</div>

---

## ✨ ฟีเจอร์หลัก (Features)

- 🎙️ **ครบทั้ง 3 โหมดของ OpenBMB VoxCPM2 (48kHz Studio Audio, รองรับภาษาไทยและอีก 29 ภาษา)**
  - **ออกแบบเสียง (Voice Design)**: สร้างเสียงใหม่จากคำอธิบายโดยไม่ต้องใช้ไฟล์ต้นฉบับ
  - **โคลนเสียง (Controllable Clone)**: อัปโหลดไฟล์เสียง 3–15 วินาที แล้วปรับอารมณ์/สไตล์การพูดเพิ่มได้
  - **โคลนขั้นเทพ (Ultimate Clone)**: อัปโหลดไฟล์เสียง + คำถอดเสียง เพื่อเก็บรายละเอียดทุกอารมณ์และจังหวะ
- 🎛️ **ระบบเลือกเพศ ช่วงวัย และสไตล์เสียงแบบ 3 แถวประสานกัน (Smart Prompt Merger)**
  - เลือก **เพศ** (`ชาย / หญิง`) และ **ช่วงวัย** (`เด็ก / วัยรุ่น / วัยทำงาน / วัยกลางคน / ผู้สูงอายุ`) ได้ตลอดโดยไม่ลบสไตล์ที่เลือกไว้
  - **คลังพรีเซ็ตแยกหมวดหมู่**: 👻 เล่าเรื่องผี & ลี้ลับ, 📱 อินฟลูฯ & โซเชียล, 📰 ข่าว & พอดแคสต์, 🌸 อนิเมะ & คาแรกเตอร์, ⭐ พรีเซ็ตของฉัน
  - **Quick Modifiers**: ปรับเนื้อเสียง, อารมณ์, และจังหวะพูดแบบคลิกเดียว
- ⭐ **บันทึกพรีเซ็ตส่วนตัว + ล็อก Seed**: เก็บตัวตนผู้พูด สไตล์ CFG/Steps และล็อก Seed ลง `custom_presets.json`
- 📜 **โหมดสคริปต์ยาวอัตโนมัติ (Auto-Split + Chunk-1 Voice Anchor Lock)**: ตัดแบ่งสคริปต์ยาวเป็นท่อนอัตโนมัติ ปรับช่วงเว้นวรรค (ms) ได้ พร้อมล็อกเสียงท่อนที่ 1 เป็นตัวอ้างอิงให้ท่อนที่ 2..N พูดด้วยเสียงคนเดิมต่อเนื่องทั้งเรื่อง
- 🔊 **ปรับแต่งเสียงและส่งออก**: ปรับความเร็วเสียง (`0.8x – 1.5x`), Normalize ความดัง `-14 LUFS`, ดาวน์โหลดได้ทั้ง **WAV (48kHz)** และ **MP3 (320kbps)**
- 🖥️ **จัดการการ์ดจอ (VRAM Management)**: แสดงปริมาณ VRAM แบบเรียลไทม์ พร้อมปุ่ม **คืน VRAM (Unload)**

---

## 🚀 วิธีติดตั้งบนเครื่องอื่น (Windows — คลิกเดียวจบ)

### สิ่งที่ต้องมีก่อนติดตั้ง
- **Python 3.10 – 3.12** (แนะนำ Python 3.12 และติ๊กถูก `Add Python to PATH` ตอนติดตั้ง)
- **Git** สำหรับโคลนโปรเจกต์
- การ์ดจอ **NVIDIA GPU (แนะนำ VRAM 8GB ขึ้นไป)** สำหรับเร่งความเร็วด้วย CUDA *(หากไม่มีการ์ดจอ NVIDIA ตัวติดตั้งจะติดตั้งแบบ CPU ให้อัตโนมัติ)*

### ขั้นตอนการติดตั้ง
1. โคลนโปรเจกต์ลงเครื่อง:
   ```bash
   git clone https://github.com/thatch999/MURPHY-TH-VOICE.git
   cd MURPHY-TH-VOICE
   ```
2. ดับเบิลคลิกไฟล์ **`install.bat`**
   - สร้าง `.venv` อัตโนมัติ
   - ตรวจจับการ์ดจอ NVIDIA และติดตั้ง PyTorch (CUDA 12.4 หรือ CPU)
   - ติดตั้ง `OpenBMB/VoxCPM` และไลบรารีเว็บทั้งหมด
   - **ดาวน์โหลดโมเดล `openbmb/VoxCPM2` ลงเครื่องให้อัตโนมัติ**
   - สร้างทางลัดไอคอน Pokéball (`Murphy-TH Voice.lnk`) ให้อัตโนมัติ
3. ดับเบิลคลิก **`Murphy-TH Voice.lnk`** (หรือ **`Murphy-TH Voice.bat`**)
   - เซิร์ฟเวอร์จะเริ่มทำงานและเด้งเปิดหน้าเว็บ **`http://127.0.0.1:8808`** ให้อัตโนมัติ!

---

## 💻 การติดตั้งแบบ Manual (Linux / macOS / PowerShell)

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate  |  Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python download_model.py --model openbmb/VoxCPM2
python server.py --host 127.0.0.1 --port 8808 --open
```

---

## 🙏 Credits
- Powered by [OpenBMB/VoxCPM](https://github.com/OpenBMB/VoxCPM) (Apache-2.0 License)
