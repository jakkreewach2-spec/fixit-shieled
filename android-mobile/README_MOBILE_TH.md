# Fixit Shield Mobile V3.4 (Android APK — Wi-Fi Debug แทน PC)

แอพมือถือ Android สำหรับช่างซ่อมมือถือ เพื่อ **สแกนและกำจัดไวรัสโฆษณาแบบไร้สายผ่าน Wi-Fi Debug โดยไม่ต้องใช้คอมพิวเตอร์ (PC)**

## วิธีดาวน์โหลดไฟล์ `.APK` อัตโนมัติจาก GitHub (แก้ปัญหา Build ไม่รันแล้วใน V3.4)
- **รันอัตโนมัติทุกครั้งที่ Push:** ไฟล์ `.github/workflows/build-android-apk.yml` ถอดตัวกรอง `paths:` ออกแล้ว และรองรับทุก Branch (`push: {}`)
- **แก้ปัญหา Gradle/BouncyCastle ชนกันแล้ว:** แยกและล็อกเวอร์ชั่น `bcprov-jdk18on` + `bcpkix-jdk18on:1.78.1` กับ `libadb-android:3.1.1` และใช้ `ANDROID_HOME` จาก `ubuntu-latest` โดยตรง
- **ดาวน์โหลดได้ 2 ช่องทางทันทีหลังรันเสร็จ:**
  1. แท็บ **Releases → Fixit Shield Mobile V3.4 (APK Download)** → กดดาวน์โหลด **`FixitShieldMobile-V3.4.apk`** ลงมือถือได้เลย
  2. แท็บ **Actions → Build Android APK (Fixit Shield Mobile V3.4) → Artifacts** → **`Fixit-Shield-Pro-Mobile-V3.4-apk`**

## วิธีใช้งาน (Wi-Fi วงแลนเดียวกัน)
1. ติดตั้ง **`FixitShieldMobile-V3.4.apk`** ลงใน **มือถือช่าง**
2. ต่อ **มือถือช่าง** และ **มือถือลูกค้า** เข้ากับ **Wi-Fi วงแลนเดียวกัน**
3. บน **มือถือลูกค้า** (Android 11+): เปิด **ตัวเลือกนักพัฒนา → การแก้ไขข้อบกพร่องแบบไร้สาย → จับคู่อุปกรณ์ด้วยรหัส QR**
4. เปิดแอพ **Fixit Shield Mobile V3.4** → กด **“สแกน QR จับคู่”** ส่องที่หน้าจอมือถือลูกค้า
5. สแกนและเลือกยืนยันก่อนลบเฉพาะ **โฆษณาเด้งบังหน้าจอ / Launcher ปลอม** โดยล็อกป้องกัน **True, AIS, dtac, 3BB, NT, ธนาคารทุกธนาคาร (MyMo, ธ.ก.ส., TrueMoney), กล้องวงจรปิด CCTV, โซเชียล และ Play/OS Store** 100%
