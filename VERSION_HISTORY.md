# ประวัติและการจัดเก็บเวอร์ชั่น (Fixit Shield Pro)

เอกสารนี้ใช้จัดเก็บประวัติการพัฒนาและการเปลี่ยนแปลงทุกเวอร์ชั่นของ **Fixit Shield Pro** ตั้งแต่เวอร์ชั่นแรกจนถึงปัจจุบัน

---

## V3.4 (2026-12-24) — เวอร์ชั่นปัจจุบัน
- **ชุดติดตั้ง PC**: `public/Fixit-Shield-Pro-V3.4-PC-Installer-Pack.zip`
- **ชุดโปรเจกต์แอพมือถือ APK**: `public/Fixit-Shield-Pro-Mobile-V3.4-APK-Source-Pack.zip`
- **GitHub Actions Artifacts & Release**:
  - Android APK: `Fixit-Shield-Pro-Mobile-V3.4-apk` + Release Tag `mobile-v3.4-latest` (`FixitShieldMobile-V3.4.apk`)
  - Windows PC: `Fixit-Shield-Pro-V3.4-install-exe` (`install.exe`)
- **รายการปรับปรุง**:
  - ถอดตัวกรอง `paths:` ใน `.github/workflows/build-android-apk.yml` และเปิด `push: {}` ให้รัน Build APK อัตโนมัติทุกครั้งที่ Push ทุก Branch
  - แก้ปัญหา Gradle duplicate class (`exclude` BouncyCastle เก่าและล็อก `bcprov-jdk18on` + `bcpkix-jdk18on:1.78.1`), เปิด `multiDexEnabled = true`, ถอด `BaseVariantOutputImpl` ที่เสี่ยงพังบน AGP 8.5+
  - ตั้งค่า `ANDROID_HOME` / `sdkmanager` / `local.properties` บน `ubuntu-latest` อัตโนมัติพร้อม `permissions: contents: write`
  - เพิ่มขั้นตอนเผยแพร่ไฟล์ `FixitShieldMobile-V3.4.apk` ลง **GitHub Releases** (`mobile-v3.4-latest`) เพื่อดาวน์โหลดตรงลงมือถือได้ทันที
  - ปรับปรุง `PUSH_TO_GITHUB.bat` ให้สั่ง `gh workflow run build-android-apk.yml` อัตโนมัติหลัง Push หากติดตั้ง GitHub CLI

---

## V3.3 (จัดเก็บถาวร)
- **ไฟล์เก็บถาวร**:
  - `public/archives/Fixit-Shield-Pro-V3.3-PC-Installer-Pack.zip`
  - `public/archives/Fixit-Shield-Pro-Mobile-V3.3-APK-Source-Pack.zip`
- **รายการปรับปรุง**:
  - สร้างโปรเจกต์แอพมือถือ Android Kotlin (`android-mobile/`) ลบไวรัสไร้สายผ่าน Wi-Fi Debug ด้วยการสแกน QR Code มาตรฐาน Android 11+ ในวงแลนเดียวกันแทน PC
  - เพิ่มแท็บ **📱 แอพมือถือ APK (Wi-Fi Debug)** ในเว็บแอพ พร้อมตัวสร้าง QR และตัวตรวจสอบวงแลน `/24`

---

## V3.2 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.2-PC-Installer-Pack.zip` — เพิ่มป้องกัน True/AIS/dtac/3BB/NT, บังคับถามก่อนลบ, แอพติดตั้งล่าสุด, รายงานก่อน/หลัง/ที่ลบ, กู้คืน 100% + ลบสำรองทันที, เมนูทดสอบ 7 ฟังก์ชัน

## V3.1 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.1-PC-Installer-Pack.zip` — USB Debug เท่านั้นบน PC, ป้องกันธนาคาร/MyMo/ธ.ก.ส./TrueMoney/CCTV/Social/Store, ยืนยันก่อนลบ APK, Rollback/Undo, README ภาษาไทย

## V3.0 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.0-PC-Installer-Pack.zip` — แสดงรุ่นมือถือทันทีเมื่อเสียบสาย USB แม้ยังไม่ปลดล็อกจอหรืออยู่โหมดปิดเครื่อง/Boot
