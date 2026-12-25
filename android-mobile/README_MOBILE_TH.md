# Fixit Shield Mobile V3.3 (Android APK — Wi-Fi Debug แทน PC)

แอพมือถือ Android สำหรับช่างซ่อมมือถือ เพื่อ **สแกนและกำจัดไวรัสโฆษณาแบบไร้สายผ่าน Wi-Fi Debug โดยไม่ต้องใช้คอมพิวเตอร์ (PC)**

## วิธีใช้งาน (Wi-Fi วงแลนเดียวกัน)
1. ติดตั้งไฟล์ **`FixitShieldMobile-V3.3.apk`** ลงใน **มือถือช่าง** (ดาวน์โหลดจาก GitHub Actions Artifact `Fixit-Shield-Pro-Mobile-V3.3-apk` หรือ Build จากโฟลเดอร์ `android-mobile/`)
2. เชื่อมต่อ **มือถือช่าง** และ **มือถือลูกค้า** เข้ากับ **Wi-Fi วงแลนเดียวกัน** (IP ชุดเดียวกัน เช่น `192.168.1.x`)
3. บน **มือถือลูกค้า** (Android 11 ขึ้นไป): เปิด **ตัวเลือกนักพัฒนา (Developer Options)** → เปิด **การแก้ไขข้อบกพร่องแบบไร้สาย (Wireless Debugging)** → แตะ **จับคู่อุปกรณ์ด้วยรหัส QR**
4. เปิดแอพ **Fixit Shield Mobile V3.3** บนมือถือช่าง → กด **“สแกน QR จับคู่”** แล้วส่องกล้องไปที่ QR บนหน้าจอมือถือลูกค้า
5. แอพจะตรวจสอบ Wi-Fi วงแลนเดียวกัน, จับคู่ผ่าน `ADB-over-TLS` (`_adb-tls-pairing._tcp`), เชื่อมต่ออัตโนมัติ (`_adb-tls-connect._tcp`) และแสดงชื่อรุ่นมือถือลูกค้าทันที
6. สแกนและเลือกยืนยันก่อนลบเฉพาะ **โฆษณาเด้งบังหน้าจอ / Launcher ปลอม** โดยป้องกัน **True, AIS, dtac, 3BB, NT, ธนาคารทุกธนาคาร (MyMo, ธ.ก.ส., TrueMoney), กล้องวงจรปิด CCTV, โซเชียล และ Play/OS Store** 100%

## การสร้างไฟล์ APK
- **อัตโนมัติผ่าน GitHub Actions (แนะนำ):** รัน `PUSH_TO_GITHUB.bat` แล้วไปที่แท็บ **Actions → Build Android APK (Fixit Shield Mobile V3.3)** เพื่อดาวน์โหลดไฟล์ **`FixitShieldMobile-V3.3.apk`**
- **สร้างเองบนคอมพิวเตอร์:** เปิดโฟลเดอร์ `android-mobile/` ด้วย Android Studio หรือรัน `BUILD_MOBILE_APK.bat` (ต้องมี Java 17 + Android SDK 34 + Gradle 8.7)
