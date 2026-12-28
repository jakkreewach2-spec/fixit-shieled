# ประวัติและการจัดเก็บเวอร์ชั่น (Fixit Shield Pro)

เอกสารนี้ใช้จัดเก็บประวัติการพัฒนาและการเปลี่ยนแปลงทุกเวอร์ชั่นของ **Fixit Shield Pro** ตั้งแต่เวอร์ชั่นแรกจนถึงปัจจุบัน

---

## V3.8 (2026-12-27) — เวอร์ชั่นปัจจุบัน
- **ชุดติดตั้ง PC**: `public/Fixit-Shield-Pro-V3.8-PC-Installer-Pack.zip`
- **GitHub Actions Artifact**: `Fixit-Shield-Pro-V3.8-install-exe` (`install.exe`)
- **รายการปรับปรุง**:
  - **สแกนละเอียดทุกขั้นตอน → แสดงจำนวนไวรัสชัดเจนก่อน → กำจัดอัตโนมัติทันทีไม่ต้องรอกดยืนยัน**:
    - อัปเดต `scanAndDestroyMalware()` และ `scanAllPackages()` (`electron/adbEngine.js`) ให้ส่งจำนวนไวรัสที่พบ (`phase: "found"`) ก่อนเริ่มลบ และตั้งค่า `autoRemove = true` เฉพาะไวรัส/โฆษณาเด้ง/Launcher ปลอมนอกสโตร์ที่ยืนยันแล้ว
    - อัปเดตขั้นตอนที่ 4/6–5/6 และปุ่มจับโฆษณาเด้งสด (`src/fixitEngine.ts`) ให้แสดงจำนวนไวรัสที่พบบนแบนเนอร์/การ์ด/ป๊อปอัป/KPI ประมาณ 1.1 วินาที แล้วกำจัดทันทีอัตโนมัติโดยไม่ต้องรอหน้าต่างยืนยัน
  - **คงเกราะป้องกันแอพสำคัญของลูกค้า 100%**: ไม่แตะต้องแอพธนาคาร (MyMo, ธ.ก.ส., TrueMoney ฯลฯ), กล้องวงจรปิด CCTV, True/AIS/dtac/3BB/NT, โซเชียล, Google Play Store / ร้านค้าทางการของ OS (รวม Launcher ที่ลูกค้าโหลดเอง), และแอพ APK ปกติของลูกค้า
  - **คงการเก็บข้อมูลสำรองไม่เกิน 1 ชั่วโมง**: ลบด้วย `-k --user 0` / `disable-user` เพื่อรักษาข้อมูลลูกค้า 100% และลบสำรองอัตโนมัติเมื่อครบ 1 ชม.

---

## V3.7 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.7-PC-Installer-Pack.zip`
- เก็บข้อมูลสำรองไม่เกิน 1 ชั่วโมง, แสดงรายการล่าสุดพร้อมนับถอยหลัง, กู้คืน 100%, เสริมเกราะป้องกัน Play Store Launcher

## V3.6 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.6-PC-Installer-Pack.zip`
- ถอดฟังก์ชันลบไวรัสแบบไร้สาย Wi-Fi และแอพมือถือ APK ออกทั้งหมด (PC USB Debug Only), ตัดคำสั่งลบแบบล้างข้อมูลออกทั้งหมด

## V3.5 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.5-PC-Installer-Pack.zip`
- `public/archives/Fixit-Shield-Pro-Mobile-V3.5-APK-Source-Pack.zip`

## V3.4 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.4-PC-Installer-Pack.zip`
- `public/archives/Fixit-Shield-Pro-Mobile-V3.4-APK-Source-Pack.zip`

## V3.3 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.3-PC-Installer-Pack.zip`
- `public/archives/Fixit-Shield-Pro-Mobile-V3.3-APK-Source-Pack.zip`

## V3.2 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.2-PC-Installer-Pack.zip`

## V3.1 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.1-PC-Installer-Pack.zip`

## V3.0 (จัดเก็บถาวร)
- `public/archives/Fixit-Shield-Pro-V3.0-PC-Installer-Pack.zip`
