# ประวัติและการจัดเก็บเวอร์ชั่น (Fixit Shield Pro)

เอกสารนี้ใช้จัดเก็บประวัติการพัฒนาและการเปลี่ยนแปลงทุกเวอร์ชั่นของ **Fixit Shield Pro** ตั้งแต่เวอร์ชั่นแรกจนถึงปัจจุบัน

---

## V3.5 (2026-12-24) — เวอร์ชั่นปัจจุบัน
- **ชุดติดตั้ง PC**: `public/Fixit-Shield-Pro-V3.5-PC-Installer-Pack.zip`
- **ชุดโปรเจกต์แอพมือถือ APK**: `public/Fixit-Shield-Pro-Mobile-V3.5-APK-Source-Pack.zip`
- **สคริปต์ดาวน์โหลด & ติดตั้ง APK บนคอม**: `public/INSTALL_APK_FROM_PC.bat`
- **GitHub Actions Artifacts & Release**:
  - Android APK: `Fixit-Shield-Pro-Mobile-V3.5-apk` + Release Tag `mobile-v3.5-latest` (`FixitShieldMobile-V3.5.apk`)
  - Windows PC: `Fixit-Shield-Pro-V3.5-install-exe` (`install.exe`)
- **รายการปรับปรุง**:
  - เพิ่มสคริปต์ **`INSTALL_APK_FROM_PC.bat`** (ดาวน์โหลดได้ใน 1 คลิก) สำหรับค้นหา/ดาวน์โหลด `FixitShieldMobile-V3.5.apk` จาก GitHub Releases และติดตั้งลงมือถือที่เสียบสาย USB หรือ Android Emulator บนคอม (BlueStacks/LDPlayer/Nox) ด้วย `adb install -r -d` อัตโนมัติ (ดาวน์โหลด Google Platform-Tools ให้อัตโนมัติหากคอมยังไม่มี)
  - เพิ่มตัวสร้างลิงก์ดาวน์โหลดตรงจาก GitHub Releases (`mobile-v3.5-latest`) ในแท็บ **📱 แอพมือถือ APK (Wi-Fi Debug)**

---

## V3.4 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.4-PC-Installer-Pack.zip`
- `public/archives/Fixit-Shield-Pro-Mobile-V3.4-APK-Source-Pack.zip`
- ถอดตัวกรอง `paths:` ใน `build-android-apk.yml`, แก้ Gradle BouncyCastle conflict, ถอด `BaseVariantOutputImpl`, ปล่อยไฟล์ APK ทั้ง Releases และ Artifacts, ปรับ `PUSH_TO_GITHUB.bat` เรียก `gh workflow run` อัตโนมัติ

## V3.3 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.3-PC-Installer-Pack.zip`
- `public/archives/Fixit-Shield-Pro-Mobile-V3.3-APK-Source-Pack.zip`
- สร้างโปรเจกต์แอพมือถือ Android Kotlin (`android-mobile/`) ลบไวรัสไร้สายผ่าน Wi-Fi Debug ด้วย QR Code ในวงแลนเดียวกันแทน PC

## V3.2 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.2-PC-Installer-Pack.zip` — เพิ่มป้องกัน True/AIS/dtac/3BB/NT, บังคับถามก่อนลบ, รายงานก่อน/หลัง/ที่ลบ, กู้คืน 100% + ลบสำรองทันที, เมนูทดสอบ 7 ฟังก์ชัน

## V3.1 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.1-PC-Installer-Pack.zip` — USB Debug เท่านั้นบน PC, ป้องกันธนาคาร/MyMo/ธ.ก.ส./TrueMoney/CCTV/Social/Store, Rollback/Undo, README ภาษาไทย

## V3.0 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.0-PC-Installer-Pack.zip` — แสดงรุ่นมือถือทันทีเมื่อเสียบสาย USB แม้ยังไม่ปลดล็อกจอ
