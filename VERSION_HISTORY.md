# ประวัติและการจัดเก็บเวอร์ชั่น (Fixit Shield Pro)

เอกสารนี้ใช้จัดเก็บประวัติการพัฒนาและการเปลี่ยนแปลงทุกเวอร์ชั่นของ **Fixit Shield Pro** ตั้งแต่เวอร์ชั่นแรกจนถึงปัจจุบัน

---

## V3.3 (2026-12-24) — เวอร์ชั่นปัจจุบัน
- **ชุดติดตั้ง PC**: `public/Fixit-Shield-Pro-V3.3-PC-Installer-Pack.zip`
- **ชุดโปรเจกต์แอพมือถือ APK**: `public/Fixit-Shield-Pro-Mobile-V3.3-APK-Source-Pack.zip`
- **GitHub Actions Artifacts**:
  - Android APK: `Fixit-Shield-Pro-Mobile-V3.3-apk` (`FixitShieldMobile-V3.3.apk`)
  - Windows PC: `Fixit-Shield-Pro-V3.3-install-exe` (`install.exe`)
- **รายการปรับปรุง**:
  - สร้างโปรเจกต์แอพมือถือ Android Kotlin แท้ (`android-mobile/`) เพื่อใช้ **ลบไวรัสแบบไร้สายผ่าน Wi-Fi Debug แทน PC**
  - รองรับการจับคู่ด้วยกล้อง **สแกน QR Code มาตรฐาน Android 11+** (`WIFI:T:ADB;S:...;P:...;;`) บน **Wi-Fi วงแลนเดียวกัน** ผ่าน `libadb-android` (`ADB-over-TLS + SPAKE2`) และ `NsdManager` (`_adb-tls-pairing._tcp` / `_adb-tls-connect._tcp`)
  - พอร์ตกฎป้องกันห้ามลบ 100% จาก V3.2 ลงแอพมือถือครบถ้วน (True, AIS, dtac, 3BB, NT, ธนาคารทุกธนาคาร รวม MyMo/ธ.ก.ส./TrueMoney, CCTV, Social, Play/OS Stores)
  - ถามยืนยันก่อนลบทุกครั้ง, เน้นลบเฉพาะโฆษณาเด้งบังหน้าจอ & Launcher ปลอม, ตรวจแอพติดตั้งล่าสุด (`firstInstallTime`), รายงานก่อน/หลัง/ที่ลบ และกู้คืน 100% พร้อมลบประวัติทันที
  - เพิ่มแท็บ **📱 แอพมือถือ APK (Wi-Fi Debug)** ในเว็บแอพ พร้อมตัวสร้าง QR มาตรฐาน Android, ตัวตรวจสอบ Same-LAN `/24` และปุ่มดาวน์โหลดชุดโปรเจกต์ APK
  - เพิ่มสคริปต์ **`BUILD_MOBILE_APK.bat`** และ GitHub Actions **`build-android-apk.yml`** สำหรับสร้างไฟล์ `FixitShieldMobile-V3.3.apk` อัตโนมัติ

---

## V3.2 (จัดเก็บถาวร)
- **สถานะไฟล์ชุดติดตั้ง**: `public/archives/Fixit-Shield-Pro-V3.2-PC-Installer-Pack.zip`
- **GitHub Actions Artifact**: `Fixit-Shield-Pro-V3.2-install-exe`
- **รายการปรับปรุง**:
  - เพิ่มเกราะป้องกันเครือข่ายมือถือ **True, AIS, dtac, 3BB, NT** ห้ามลบโดยเด็ดขาด 100%
  - บังคับถามให้ยืนยันก่อนลบทุกครั้ง, เน้นกำจัดโฆษณาเด้งและ Launcher ปลอม
  - เพิ่มตรวจจับแอพที่เพิ่งติดตั้งล่าสุด, รายงานสรุปก่อน/หลัง/รายการที่ลบ, กู้คืนข้อมูล 100% พร้อมลบไฟล์สำรองทันที และเมนูทดสอบ 7 ฟังก์ชันใหม่

---

## V3.1 (จัดเก็บถาวร)
- **สถานะไฟล์ชุดติดตั้ง**: `public/archives/Fixit-Shield-Pro-V3.1-PC-Installer-Pack.zip`
- **รายการปรับปรุง**:
  - USB Debug เท่านั้น (ตัดระบบไร้สายบน PC ออก), ป้องกันธนาคาร/MyMo/ธ.ก.ส./TrueMoney/CCTV/Social/Play & OS Store 100%, หน้าต่างเลือกยืนยัน APK ก่อนลบ, Rollback/Undo, แปล `README.md` เป็นภาษาไทย

---

## V3.0 (จัดเก็บถาวร)
- **สถานะไฟล์ชุดติดตั้ง**: `public/archives/Fixit-Shield-Pro-V3.0-PC-Installer-Pack.zip`
- **รายการปรับปรุง**:
  - แสดงชื่อรุ่นและข้อมูลเครื่องทันทีเมื่อเสียบสาย USB แม้ยังไม่ปลดล็อกหน้าจอหรืออยู่ในโหมดปิดเครื่อง/Boot (`detectPoweredOffBootMode`)

---

## V2.x & V1.x (ประวัติการพัฒนาเริ่มต้น)
- ระบบสแกนและกำจัดไวรัส/โฆษณาเด้ง Android 6 ขั้นตอน, ฐานข้อมูลซิกเนเจอร์ 10,360+, Launcher ปลอม, ตารางอะไหล่เทียบ และชุดติดตั้ง Windows
