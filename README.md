# Fixit Shield Pro V3.5

โปรแกรมสแกนและกำจัดไวรัสโฆษณา Android แบบครบวงจรสำหรับร้านซ่อมมือถือ ทั้ง **เวอร์ชั่น PC (USB Debug เท่านั้น)**, **แอพมือถือ Android APK (`FixitShieldMobile-V3.5.apk`) สำหรับลบไวรัสแบบไร้สายผ่าน Wi-Fi Debug ด้วย QR Code ในวงแลนเดียวกัน**, และสคริปต์ **`INSTALL_APK_FROM_PC.bat`** สำหรับดาวน์โหลดและติดตั้ง `.apk` ผ่านคอมพิวเตอร์ในคลิกเดียว

---

## จุดเด่นใหม่ใน V3.5 (ดาวน์โหลด & ติดตั้งไฟล์ APK ผ่านคอม)

1. **เพิ่มสคริปต์ `INSTALL_APK_FROM_PC.bat` (คลิกเดียวบน Windows)**
   - ดาวน์โหลดได้ทันทีจากปุ่ม **“⬇ โหลดตัวติดตั้ง APK บนคอม (.BAT)”** ในแท็บ **📱 แอพมือถือ APK (Wi-Fi Debug)**
   - ค้นหาไฟล์ `FixitShieldMobile-V3.5.apk` อัตโนมัติในโฟลเดอร์โปรแกรม / `Downloads` / `android-mobile\out` หรือดาวน์โหลดตรงจาก **GitHub Releases (`mobile-v3.5-latest`)**
   - ดาวน์โหลด `adb.exe` อัตโนมัติหากคอมยังไม่มี และสั่ง **`adb install -r -d`** ติดตั้งลง **มือถือที่เสียบสาย USB** หรือ **Android Emulator บนคอม (BlueStacks / LDPlayer / Nox)** ทันที
   - มีตัวเลือกเปิดโฟลเดอร์ไฟล์ `.apk` สำหรับลากวางใส่ Emulator ได้ด้วย
2. **เพิ่มตัวสร้างลิงก์ดาวน์โหลดตรงจาก GitHub Releases**
   - กรอกชื่อ `user/repo` ในแท็บ **📱 แอพมือถือ APK (Wi-Fi Debug)** เพื่อรับลิงก์ดาวน์โหลดตรง `FixitShieldMobile-V3.5.apk` และคัดลอกให้อัตโนมัติ
3. **คงความสามารถครบทุกเวอร์ชั่นก่อนหน้า**
   - GitHub Actions `build-android-apk.yml` รันอัตโนมัติทุก Push ทุก Branch และปล่อยไฟล์ `.apk` ทั้งแท็บ **Releases** และ **Actions → Artifacts**
   - ล็อกป้องกัน **True, AIS, dtac, 3BB, NT, ธนาคารทุกธนาคาร (MyMo, ธ.ก.ส., TrueMoney), กล้องวงจรปิด CCTV, โซเชียล และแอพจาก Play/OS Store** 100%
   - ถามยืนยันก่อนลบทุกครั้ง • เน้นลบโฆษณาเด้ง & Launcher ปลอม • รายงานก่อน/หลัง/ที่ลบ • กู้คืน 100% พร้อมลบสำรองทันที

---

## ประวัติและการจัดเก็บเวอร์ชั่นทั้งหมด

ดูรายละเอียดทั้งหมดได้ที่ [`VERSION_HISTORY.md`](./VERSION_HISTORY.md) และไฟล์ชุดติดตั้งเวอร์ชั่นก่อนหน้าจัดเก็บไว้ใน `public/archives/`:

| เวอร์ชั่น | สรุปการเปลี่ยนแปลงสำคัญ |
|---|---|
| **V3.5** (ล่าสุด) | เพิ่ม `INSTALL_APK_FROM_PC.bat` สำหรับดาวน์โหลดและติดตั้ง APK ผ่านคอมลงมือถือ/Emulator ในคลิกเดียว พร้อมตัวสร้างลิงก์ดาวน์โหลดตรง GitHub Releases |
| **V3.4** | แก้ `build-android-apk.yml` ให้รันอัตโนมัติทุก Push/Branch, แก้ BouncyCastle & AGP 8.5, ปล่อย APK ทั้ง Releases และ Artifacts (เก็บถาวรใน `public/archives/`) |
| **V3.3** | สร้างโปรเจกต์แอพมือถือ Android Kotlin (`android-mobile/`) ลบไวรัสไร้สายผ่าน QR Code Wi-Fi Debug ในวงแลนเดียวกัน (เก็บถาวรใน `public/archives/`) |
| **V3.2** | ป้องกัน True/AIS/dtac/3BB/NT, บังคับถามก่อนลบ, รายงานก่อน/หลัง/ที่ลบ, กู้คืน 100% + ลบสำรองทันที, เมนูทดสอบ 7 ฟังก์ชัน (เก็บถาวรใน `public/archives/`) |
| **V3.1** | USB Debug เท่านั้นบน PC, ป้องกันธนาคาร/MyMo/ธ.ก.ส./TrueMoney/CCTV/Social/Store, Rollback, README ภาษาไทย (เก็บถาวรใน `public/archives/`) |
| **V3.0** | แสดงรุ่นมือถือทันทีเมื่อเสียบสาย USB แม้ยังไม่ปลดล็อกจอ (เก็บถาวรใน `public/archives/`) |
