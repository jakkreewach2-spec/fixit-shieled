# Fixit Shield Pro V3.3

โปรแกรมสแกนและกำจัดไวรัสโฆษณา Android แบบครบวงจรสำหรับร้านซ่อมมือถือ ทั้ง **เวอร์ชั่น PC (USB Debug เท่านั้น)** และ **แอพมือถือ Android APK ใหม่ (`FixitShieldMobile-V3.3.apk`) สำหรับลบไวรัสแบบไร้สายผ่าน Wi-Fi Debug ด้วยการสแกน QR Code ในวงแลนเดียวกันโดยไม่ต้องใช้ PC**

---

## จุดเด่นและการเปลี่ยนแปลงสำคัญใน V3.3

1. **แอพมือถือ Android APK เฉพาะทาง (`android-mobile/`) — ลบไวรัสไร้สายแทน PC**
   - ออกแบบมาเพื่อติดตั้งไฟล์ **`FixitShieldMobile-V3.3.apk`** บน **มือถือช่าง** โดยตรง
   - **จับคู่ด้วย QR Code มาตรฐาน Android 11+** (`WIFI:T:ADB;S:<service>;P:<code>;;`) ผ่าน **Wi-Fi วงแลนเดียวกัน** ด้วยโปรโตคอล `ADB-over-TLS + SPAKE2` (`libadb-android`) และค้นหาพอร์ตอัตโนมัติผ่าน mDNS (`_adb-tls-pairing._tcp` / `_adb-tls-connect._tcp`)
   - มีตัวตรวจสอบ Wi-Fi Subnet (`/24` วงแลนเดียวกัน), หน้ากรอก IP/พอร์ต/รหัส 6 หลักสำรองกรณีเราเตอร์บล็อก Multicast, และรองรับการอ่านชื่อรุ่นมือถือลูกค้าทันทีที่เชื่อมต่อ
   - มาพร้อมหน้า **📱 แอพมือถือ APK (Wi-Fi Debug)** ในโปรแกรมหลัก เพื่อสร้างตัวอย่าง QR จับคู่, ตรวจสอบวงแลน Wi-Fi และดาวน์โหลดชุดโปรเจกต์ `Fixit-Shield-Pro-Mobile-V3.3-APK-Source-Pack.zip`
2. **เกราะป้องกันแอพสำคัญครบ 100% ทั้งบน PC และมือถือ APK**
   - **True, AIS, dtac, 3BB, NT**, **ธนาคารทุกธนาคาร (MyMo, ธ.ก.ส., TrueMoney, K PLUS, SCB ฯลฯ)**, **กล้องวงจรปิด (CCTV) ทุกแอพ**, **โซเชียล/แชททุกแอพ**, และ **แอพจาก Google Play / ร้านค้าทางการของ OS**
3. **ถามยืนยันก่อนลบทุกครั้ง + ลบเฉพาะโฆษณาเด้ง & Launcher ปลอม**
   - ไม่ลบเงียบอัตโนมัติ ติ๊กเลือกไว้ล่วงหน้าเฉพาะแอพโฆษณาเด้งบังหน้าจอและ Launcher ปลอม พร้อมตัวตรวจจับแอพที่เพิ่งติดตั้งล่าสุด (`firstInstallTime`)
4. **รายงานก่อน / หลัง / รายการที่ลบ + กู้คืน 100% และลบไฟล์สำรองทันที**
   - ลบแบบย้อนกลับได้ (`pm uninstall -k --user 0`) กู้คืนข้อมูลลูกค้าครบ 100% แล้วลบไฟล์สำรองและประวัติออกจากเครื่องช่าง/คอมพิวเตอร์ทันที
5. **สร้างไฟล์ `.APK` และ `install.exe` อัตโนมัติผ่าน GitHub Actions**
   - **Android APK:** `.github/workflows/build-android-apk.yml` → Artifact **`Fixit-Shield-Pro-Mobile-V3.3-apk`** (`FixitShieldMobile-V3.3.apk`)
   - **Windows PC:** `.github/workflows/build-windows-installer.yml` → Artifact **`Fixit-Shield-Pro-V3.3-install-exe`** (`install.exe`)

---

## วิธีใช้งานแอพมือถือแทน PC (Wi-Fi วงแลนเดียวกัน)

1. อัปโหลดโค้ดขึ้น GitHub ด้วย **`PUSH_TO_GITHUB.bat`** แล้วดาวน์โหลด **`FixitShieldMobile-V3.3.apk`** จากแท็บ **Actions → Build Android APK** (หรือเปิดโฟลเดอร์ `android-mobile/` ใน Android Studio / รัน **`BUILD_MOBILE_APK.bat`**)
2. ติดตั้ง `FixitShieldMobile-V3.3.apk` ลงบน **มือถือช่าง**
3. เชื่อมต่อ **มือถือช่าง** และ **มือถือลูกค้า** เข้ากับ **Wi-Fi วงแลนเดียวกัน**
4. บนมือถือลูกค้า (Android 11+): เปิด **ตัวเลือกนักพัฒนา → การแก้ไขข้อบกพร่องแบบไร้สาย → จับคู่อุปกรณ์ด้วยรหัส QR**
5. เปิดแอพ **Fixit Shield Mobile V3.3** → กด **“สแกน QR จับคู่”** สแกนหน้าจอมือถือลูกค้า → สแกนไวรัส → ยืนยันลบเฉพาะรายการที่เป็นปัญหา

---

## วิธีติดตั้งเวอร์ชั่น PC (USB Debug)

1. ดาวน์โหลดชุดติดตั้ง **`Fixit-Shield-Pro-V3.3-PC-Installer-Pack.zip`** และแตกไฟล์
2. ดับเบิลคลิก **`INSTALL_FixitShieledPro.bat`** เพื่อติดตั้ง หรือ **`START_NOW.bat`** เพื่อเปิดใช้งานด่วน

---

## ประวัติและการจัดเก็บเวอร์ชั่นทั้งหมด

ดูรายละเอียดทั้งหมดได้ที่ [`VERSION_HISTORY.md`](./VERSION_HISTORY.md) และไฟล์ชุดติดตั้งเวอร์ชั่นก่อนหน้าจัดเก็บไว้ใน `public/archives/`:

| เวอร์ชั่น | สรุปการเปลี่ยนแปลงสำคัญ |
|---|---|
| **V3.3** (ล่าสุด) | เพิ่มแอพมือถือ **Android APK (`android-mobile/`)** สำหรับลบไวรัสไร้สายผ่าน Wi-Fi Debug ด้วยการสแกน QR Code ในวงแลนเดียวกันแทน PC, GitHub Actions Build APK อัตโนมัติ, แท็บ QR Hub & Same-LAN Checker ในเว็บแอพ |
| **V3.2** | ป้องกัน True/AIS/dtac/3BB/NT, บังคับถามก่อนลบ, เน้นโฆษณาเด้ง/Launcher ปลอม, ตรวจแอพติดตั้งล่าสุด, รายงานก่อน/หลัง/ที่ลบ, กู้คืน 100% + ลบสำรองทันที, เมนูทดสอบ 7 ฟังก์ชัน (เก็บถาวรใน `public/archives/Fixit-Shield-Pro-V3.2-PC-Installer-Pack.zip`) |
| **V3.1** | USB Debug เท่านั้น, ป้องกันธนาคาร/MyMo/ธ.ก.ส./TrueMoney/CCTV/Social/Store, ยืนยันก่อนลบ, Rollback, README ภาษาไทย (เก็บถาวรใน `public/archives/Fixit-Shield-Pro-V3.1-PC-Installer-Pack.zip`) |
| **V3.0** | แสดงรุ่นมือถือทันทีเมื่อเสียบสาย USB แม้ยังไม่ปลดล็อกจอ (เก็บถาวรใน `public/archives/Fixit-Shield-Pro-V3.0-PC-Installer-Pack.zip`) |
