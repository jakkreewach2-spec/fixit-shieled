# Fixit Shield Pro V3.4

โปรแกรมสแกนและกำจัดไวรัสโฆษณา Android แบบครบวงจรสำหรับร้านซ่อมมือถือ ทั้ง **เวอร์ชั่น PC (USB Debug เท่านั้น)** และ **แอพมือถือ Android APK (`FixitShieldMobile-V3.4.apk`) สำหรับลบไวรัสแบบไร้สายผ่าน Wi-Fi Debug ด้วยการสแกน QR Code ในวงแลนเดียวกันโดยไม่ต้องใช้ PC**

---

## จุดเด่นและการแก้ไขสำคัญใน V3.4 (แก้ปัญหา Build APK อัตโนมัติบน GitHub)

1. **แก้ปัญหา `build-android-apk.yml` ไม่ทำงานอัตโนมัติ**
   - ถอดตัวกรอง `paths:` ออกแล้ว เปลี่ยนเป็น `push: {}` เพื่อให้ GitHub Actions **รันสร้างไฟล์ `.APK` อัตโนมัติทุกครั้งที่ Push ไม่ว่าจะอยู่ Branch ไหน**
   - ปล่อยให้ดาวน์โหลด `FixitShieldMobile-V3.4.apk` ได้ทันที **2 ช่องทาง**:
     1. หน้า **Releases → `mobile-v3.4-latest`** (กดโหลดลงมือถือได้โดยตรง)
     2. แท็บ **Actions → Build Android APK (Fixit Shield Mobile V3.4) → Artifacts** (`Fixit-Shield-Pro-Mobile-V3.4-apk`)
2. **แก้ปัญหา Gradle Build ล้มเหลว**
   - แยกและล็อกเวอร์ชั่น `bcprov-jdk18on` + `bcpkix-jdk18on:1.78.1` พร้อม `exclude` BouncyCastle ที่ชนกันกับ `libadb-android:3.1.1`
   - ถอด `BaseVariantOutputImpl` ที่เสี่ยงพังใน AGP 8.5+ ออก และคัดลอกไฟล์ `.apk` อัตโนมัติในขั้นตอน Workflow
   - ตรวจสอบและตั้งค่า `ANDROID_HOME` + `sdkmanager` บน `ubuntu-latest` อัตโนมัติพร้อม `permissions: contents: write`
3. **อัปเกรด `PUSH_TO_GITHUB.bat` ให้สั่งรัน `build-android-apk` อัตโนมัติ**
   - หลัง Push สำเร็จ สคริปต์จะเรียก `gh workflow run build-android-apk.yml` ให้อัตโนมัติ (ถ้าติดตั้ง GitHub CLI) และแจ้งช่องทางดาวน์โหลด `.APK` ทันที
4. **คงความปลอดภัยและการป้องกันครบ 100% ทั้ง PC และมือถือ APK**
   - ล็อกห้ามลบเด็ดขาด: **True, AIS, dtac, 3BB, NT, ธนาคารทุกธนาคาร (MyMo, ธ.ก.ส., TrueMoney ฯลฯ), กล้องวงจรปิด CCTV, โซเชียล และแอพจาก Play/OS Store**
   - ถามยืนยันก่อนลบทุกครั้ง • เน้นลบเฉพาะโฆษณาเด้งบังหน้าจอ & Launcher ปลอม • ตรวจแอพติดตั้งล่าสุด • รายงานก่อน/หลัง/ที่ลบ • กู้คืน 100% และลบสำรองทันที

---

## ประวัติและการจัดเก็บเวอร์ชั่นทั้งหมด

ดูรายละเอียดทั้งหมดได้ที่ [`VERSION_HISTORY.md`](./VERSION_HISTORY.md) และไฟล์ชุดติดตั้งเวอร์ชั่นก่อนหน้าจัดเก็บไว้ใน `public/archives/`:

| เวอร์ชั่น | สรุปการเปลี่ยนแปลงสำคัญ |
|---|---|
| **V3.4** (ล่าสุด) | แก้บั๊ก GitHub Actions `build-android-apk.yml` ให้รันอัตโนมัติทุก Push/Branch, แก้ BouncyCastle & AGP 8.5 conflict, ปล่อยไฟล์ `FixitShieldMobile-V3.4.apk` ทั้ง Releases และ Artifacts |
| **V3.3** | สร้างโปรเจกต์แอพมือถือ Android Kotlin (`android-mobile/`) ลบไวรัสไร้สายผ่าน QR Code Wi-Fi Debug ในวงแลนเดียวกัน (เก็บถาวรใน `public/archives/`) |
| **V3.2** | ป้องกัน True/AIS/dtac/3BB/NT, บังคับถามก่อนลบ, รายงานก่อน/หลัง/ที่ลบ, กู้คืน 100% + ลบสำรองทันที, เมนูทดสอบ 7 ฟังก์ชัน (เก็บถาวรใน `public/archives/`) |
| **V3.1** | USB Debug เท่านั้น, ป้องกันธนาคาร/MyMo/ธ.ก.ส./TrueMoney/CCTV/Social/Store, Rollback, README ภาษาไทย (เก็บถาวรใน `public/archives/`) |
| **V3.0** | แสดงรุ่นมือถือทันทีเมื่อเสียบสาย USB แม้ยังไม่ปลดล็อกจอ (เก็บถาวรใน `public/archives/`) |
