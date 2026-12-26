# ประวัติและการจัดเก็บเวอร์ชั่น (Fixit Shield Pro)

เอกสารนี้ใช้จัดเก็บประวัติการพัฒนาและการเปลี่ยนแปลงทุกเวอร์ชั่นของ **Fixit Shield Pro** ตั้งแต่เวอร์ชั่นแรกจนถึงปัจจุบัน

---

## V.1.0.1 (Android) — เวอร์ชั่นปัจจุบัน
- **แพลตฟอร์ม**: Android Native (Kotlin + Jetpack Compose, `versionCode = 101`, `versionName = "1.0.1"`)
- **Branch แนะนำ**: `main` (สำรองเวอร์ชั่นเดิมไว้ที่ `backup/legacy-web-v3.7`)
- **รายการปรับปรุง**:
  - เริ่มสายพัฒนาแอป Android `V.1.0.1` อย่างเป็นทางการ พร้อมไอคอนแบบ Adaptive และฟอนต์ `Prompt` / `JetBrains Mono`
  - ระบบสแกนอัตโนมัติ 6 ขั้นตอน ตรวจรายชื่อแอพจริงผ่าน `PackageManager` เทียบกับ `assets/malware-db.json` (10,360+ ลายเซ็น)
  - รองรับ Wi-Fi Debugging ไร้สายผ่าน QR Code (`WIFI:T:ADB;S:...;P:...;;`) และค้นหาเครื่องอัตโนมัติด้วย mDNS (`NsdManager`)
  - ฐานข้อมูลภายในเครื่องแบบ Atomic JSON พร้อมระบบสำรองข้อมูลอัตโนมัติ กู้คืนได้ใน 1 ชั่วโมง (`Auto-Purge`) และแจ้งเตือนระบบ (`POST_NOTIFICATIONS`)
  - เพิ่ม `README.md` ภาษาไทย, `scripts/build-apk.sh`, `scripts/wifi-debug-pair.sh`, และ `scripts/setup-git-backup-branch.sh`

---

## V3.7 (2026-12-25) — เวอร์ชั่น PC/Web ก่อนหน้า (จัดเก็บถาวร)
- **ชุดติดตั้ง PC**: `public/Fixit-Shield-Pro-V3.7-PC-Installer-Pack.zip`
- **GitHub Actions Artifact**: `Fixit-Shield-Pro-V3.7-install-exe` (`install.exe`)
- **รายการปรับปรุง**:
  - **จำกัดการเก็บข้อมูลสำรองไม่เกิน 1 ชั่วโมง (`BACKUP_RETENTION_MS = 60 * 60 * 1000`)**: บันทึกเวลา `createdAtMs` / `expiresAtMs` ลงทั้ง `.meta.json` คู่ไฟล์สำรอง `.apk` บน PC (`electron/adbEngine.js`) และรายการประวัติในโปรแกรม (`src/fixitEngine.ts`)
  - **ลบอัตโนมัติทันทีเมื่อครบ 1 ชั่วโมง**: เพิ่ม `purgeExpiredBackups()` ฝั่ง Electron (ทำงานตอนเปิดโปรแกรม, ทุก 60 วินาที, และก่อนสำรอง/กู้คืนทุกครั้ง) พร้อม `purgeExpiredRemovedHistory()` ฝั่งหน้าเว็บ (ทำงานตอนเปิด, ทุก 30 วินาที, และทุก 1 วินาทีขณะเปิดหน้าต่างกู้คืน)
  - **กู้คืนแอพแสดงรายการล่าสุดก่อน + นับถอยหลังเรียลไทม์**: เรียงจากรายการที่ลบไปล่าสุดอยู่ด้านบนสุด พร้อมป้าย **`ล่าสุด`** และเวลานับถอยหลัง `⏳ เหลือ MM:SS` กู้ข้อมูลลูกค้ากลับมาได้ครบ 100% (`-k --user 0`) และลบสำรองทันทีหลังกู้สำเร็จ
  - **อัปเดตเมนูทดสอบที่ 7**: ตรวจสอบครบทั้งการลบอัตโนมัติเมื่อครบ 1 ชั่วโมง, การเรียงล่าสุดก่อน, การกู้คืน 100% และการลบสำรองหลังกู้

---

## V3.6 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.6-PC-Installer-Pack.zip`
- ถอดฟังก์ชันลบไวรัสแบบไร้สาย Wi-Fi และแอพมือถือ APK ออกทั้งหมด (PC USB Debug Only), ตัดคำสั่งลบแบบล้างข้อมูลออกทั้งหมด, ขยายรายชื่อป้องกันแอปลูกค้า

## V3.5 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.5-PC-Installer-Pack.zip`
- `public/archives/Fixit-Shield-Pro-Mobile-V3.5-APK-Source-Pack.zip`
- เพิ่ม `INSTALL_APK_FROM_PC.bat` และตัวสร้างลิงก์ดาวน์โหลดตรงจาก GitHub Releases (`mobile-v3.5-latest`)

## V3.4 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.4-PC-Installer-Pack.zip`
- `public/archives/Fixit-Shield-Pro-Mobile-V3.4-APK-Source-Pack.zip`
- แก้ `build-android-apk.yml`, Gradle BouncyCastle conflict, ปล่อยไฟล์ APK ทั้ง Releases และ Artifacts

## V3.3 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.3-PC-Installer-Pack.zip`
- `public/archives/Fixit-Shield-Pro-Mobile-V3.3-APK-Source-Pack.zip`
- สร้างโปรเจกต์แอพมือถือ Android Kotlin (`android-mobile/`) ลบไวรัสไร้สายผ่าน QR Code Wi-Fi Debug ในวงแลนเดียวกัน

## V3.2 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.2-PC-Installer-Pack.zip` — เพิ่มป้องกัน True/AIS/dtac/3BB/NT, บังคับถามก่อนลบ, รายงานก่อน/หลัง/ที่ลบ, กู้คืน 100% + ลบสำรองทันที, เมนูทดสอบ 7 ฟังก์ชัน

## V3.1 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.1-PC-Installer-Pack.zip` — USB Debug เท่านั้นบน PC, ป้องกันธนาคาร/MyMo/ธ.ก.ส./TrueMoney/CCTV/Social/Store, Rollback/Undo, README ภาษาไทย

## V3.0 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.0-PC-Installer-Pack.zip` — แสดงรุ่นมือถือทันทีเมื่อเสียบสาย USB แม้ยังไม่ปลดล็อกจอ
