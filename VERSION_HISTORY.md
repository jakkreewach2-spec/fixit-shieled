# ประวัติและการจัดเก็บเวอร์ชั่น (Fixit Shield Pro)

เอกสารนี้ใช้จัดเก็บประวัติการพัฒนาและการเปลี่ยนแปลงทุกเวอร์ชั่นของ **Fixit Shield Pro** ตั้งแต่เวอร์ชั่นแรกจนถึงปัจจุบัน

---

## V3.6 (2026-12-25) — เวอร์ชั่นปัจจุบัน
- **ชุดติดตั้ง PC**: `public/Fixit-Shield-Pro-V3.6-PC-Installer-Pack.zip`
- **GitHub Actions Artifact**: `Fixit-Shield-Pro-V3.6-install-exe` (`install.exe`)
- **รายการปรับปรุง**:
  - ถอดฟังก์ชันการลบไวรัสแบบไร้สาย Wi-Fi และแอพมือถือ APK ออกทั้งหมด (`android-mobile/`, `build-android-apk.yml`, `BUILD_MOBILE_APK.bat`, `INSTALL_APK_FROM_PC.bat`, แท็บ `#tab-mobileapk`, และ dependency `qrcode`) กลับมาทำงานแบบ **PC USB Debug Only**
  - **เสริมเกราะรักษาข้อมูลลูกค้า 100%**: ตัดคำสั่งลบแบบไม่ใส่ `-k` (`pm uninstall --user 0` และ `pm uninstall`) ออกจากทั้ง `electron/adbEngine.js` และ `src/fixitEngine.ts` (WebADB) คงไว้เฉพาะ `pm uninstall -k --user 0`, `cmd package uninstall -k --user 0` และ `pm disable-user --user 0`
  - **ขยายรายชื่อแอปสำคัญของลูกค้าที่ห้ามลบเด็ดขาด**: เพิ่ม Grab, Bolt, Waze, WeTV, หมอพร้อม/แอปภาครัฐ (`th.go.`), Zoom, Agoda, Booking, Traveloka, Airbnb, Trip, AirAsia, ไปรษณีย์ไทย, Kerry, J&T, Flash, Dropbox, Apple, SF/Major, Temu, eBay, Alibaba ฯลฯ ทั้งฝั่ง Electron และ Web Client
  - ปรับปรุง `PUSH_TO_GITHUB.bat`, `INSTALL_FixitShieledPro.bat`, `START_NOW.bat` ให้เป็น V3.6 (pure ASCII + CRLF) และถอดคำสั่งอ้างอิง `build-android-apk.yml` ออกทั้งหมด

---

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
