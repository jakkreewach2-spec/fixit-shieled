# Fixit Shield Pro V.1.0.1 (Android)

แอปพลิเคชัน Android (Kotlin + Jetpack Compose) สำหรับสแกนไวรัสโฆษณา ตรวจเช็กความปลอดภัยแบบเรียลไทม์ สำรองข้อมูลภายในเครื่องอัตโนมัติ และเชื่อมต่อ **Wi-Fi Debugging แบบไร้สายผ่าน QR Code**

---

## เวอร์ชั่นปัจจุบัน: `V.1.0.1` (`versionCode: 101`)

- เริ่มสายพัฒนาแอป Android เวอร์ชั่น **`V.1.0.1`** อย่างเป็นทางการ
- แอปเวอร์ชั่นก่อนหน้า (เว็บ/PC V3.0 – V3.7) ถูกจัดเก็บถาวรไว้ในโฟลเดอร์ `public/archives/` และรองรับการแยกเก็บไว้ใน **Git Branch `backup/legacy-web-v3.7`**

---

## ฟีเจอร์หลักใน V.1.0.1

- **สแกนอัตโนมัติ 6 ขั้นตอน & แดชบอร์ดความปลอดภัยเรียลไทม์** — ตรวจรายชื่อแอพจริงผ่าน `PackageManager` เทียบกับฐานข้อมูล `assets/malware-db.json` (10,360+ ลายเซ็น) แสดงคะแนนความปลอดภัย ยอดแอพเสี่ยง แอพที่กักกันแล้ว และแอพที่ได้รับการปกป้อง
- **ปล่อยสัญญาณ Wi-Fi Hotspot (`Fixit-Shield-Pro`) & Wi-Fi Debug ไร้สายผ่าน QR Code** — เปิด Local-Only Hotspot จากในแอปพร้อม QR Code สำหรับให้อีกเครื่องสแกนเชื่อมต่อ Wi-Fi ทันที (รองรับปุ่มคัดลอกชื่อ `Fixit-Shield-Pro` ไปตั้งในฮอตสปอตระบบได้หาก Android สุ่มชื่อ), สร้าง QR Code มาตรฐาน `WIFI:T:ADB;S:<service>;P:<password>;;` ด้วย ZXing สำหรับจับคู่ *Wireless Debugging* และค้นหาอุปกรณ์อัตโนมัติด้วย **mDNS (`NsdManager`)**
- **ระบบปกป้องแอพสำคัญ 100%** — ล็อกห้ามลบแอพธนาคาร (MyMo, ธ.ก.ส., TrueMoney, กสิกร, SCB ฯลฯ), ค่ายมือถือ (True, AIS, dtac, 3BB), กล้องวงจรปิด (CCTV), โซเชียล และแอพจากร้านค้าทางการ
- **กู้คืนแอพภายใน 1 ชั่วโมง & ลบสำรองอัตโนมัติ (Auto-Purge)** — แสดงรายการล่าสุดไว้ด้านบนสุด พร้อมตัวนับถอยหลัง `MM:SS` แบบเรียลไทม์ กู้คืนข้อมูล 100% ได้ และลบไฟล์สำรองอัตโนมัติเมื่อครบ 1 ชั่วโมง
- **ฐานข้อมูลภายในเครื่อง & สำรองข้อมูลอัตโนมัติ** — เก็บการตั้งค่า บัญชี/คีย์ไลเซนส์ ตารางอะไหล่เทียบของร้าน ชุดสำรองข้อมูลอัตโนมัติ (`Auto-Backup`) และรายการกู้คืนแบบ Atomic JSON ใน `filesDir`
- **แจ้งเตือนการใช้งาน (`POST_NOTIFICATIONS`)** — แจ้งเตือนเมื่อสแกนพบภัยคุกคาม เชื่อมต่อ Wi-Fi Debug สำเร็จ และล้างข้อมูลสำรองที่ครบกำหนด 1 ชั่วโมง
- **โหมดมืด / โหมดสว่าง** — สลับระหว่างโทน Midnight Sapphire (Dark) และ Crisp White (Day) พร้อมฟอนต์ภาษาไทย `Prompt` และ `JetBrains Mono`
- **ตารางอะไหล่เทียบ (หน้าจอ / แบตเตอรี่)** — ค้นหาตามชื่อรุ่น รหัสโมเดล รหัสแบต และเพิ่มข้อมูลอะไหล่เฉพาะของร้านได้
- **เมนูทดสอบ 7 ระบบ (Safe Sandbox)** และ **ระบบไลเซนส์ / แอดมิน** (Admin PIN ค่าเริ่มต้น: `FIXIT-2026`)

---

## วิธีติดตั้ง APK ลงมือถือโดยไม่ต้องใช้คอมพิวเตอร์

1. **ดาวน์โหลดไฟล์ APK ลงมือถือโดยตรง** จากเมนู Export/Download APK ใน AI Studio, โฟลเดอร์ `releases/Fixit-Shield-Pro-V1.0.1.apk`, หรือจากหน้า **GitHub Releases** (บิลด์อัตโนมัติผ่าน `.github/workflows/build-android-apk.yml`)
2. แตะเปิดไฟล์ `Fixit-Shield-Pro-V1.0.1.apk` ในแอพ **ไฟล์ (Files)** หรือการแจ้งเตือนดาวน์โหลด
3. หาก Android แจ้งเตือน ให้กด **การตั้งค่า → อนุญาตจากแหล่งนี้ (Install unknown apps)**
4. กด **ติดตั้ง (Install)** และเปิดใช้งาน **Fixit Shield Pro V.1.0.1** ได้ทันที

---

## วิธีสร้างไฟล์ APK (อัตโนมัติบน GitHub หรือผ่านสคริปต์)

- **ไม่ต้องใช้คอม**: Push โค้ดขึ้น GitHub (`main` หรือ tag `v*`) แล้วรอ GitHub Actions (`.github/workflows/build-android-apk.yml`) สร้างไฟล์ **`Fixit-Shield-Pro-V1.0.1.apk`** ให้ดาวน์โหลดบนมือถือได้ทันทีจากแท็บ **Actions / Releases**
- **ผ่านสคริปต์**:

```bash
chmod +x scripts/build-apk.sh scripts/wifi-debug-pair.sh scripts/setup-git-backup-branch.sh

# สร้าง Debug APK (ติดตั้งทดสอบทันที)
./scripts/build-apk.sh debug

# สร้าง Release APK
./scripts/build-apk.sh release
```

ตำแหน่งไฟล์ APK หลังบิลด์:
- Debug: `app/build/outputs/apk/debug/app-debug.apk`
- Release: `app/build/outputs/apk/release/app-release.apk`

---

## วิธีเชื่อมต่อ Wi-Fi Debug ผ่าน QR Code และติดตั้งลงเครื่องจริง

1. เปิดแอป **Fixit Shield Pro** → แท็บ **Wi-Fi QR** เพื่อสร้าง QR Code คู่รหัสใหม่
2. เชื่อมต่อมือถือและคอมพิวเตอร์เข้า **Wi-Fi วงเดียวกัน**
3. บนมือถือไปที่ **การตั้งค่า → สำหรับนักพัฒนา → การแก้ไขข้อบกพร่องแบบไร้สาย (Wireless Debugging)**
4. เลือก **จับคู่อุปกรณ์ด้วยรหัส QR** แล้วสแกนภาพบนหน้าจอแอป (หรือกรอกรหัส 6 หลัก)
5. รันสคริปต์ฝั่งคอมพิวเตอร์เพื่อจับคู่ เชื่อมต่อ และติดตั้ง APK:

```bash
./scripts/wifi-debug-pair.sh <PAIR_IP:PORT> <6_DIGIT_CODE> <CONNECT_IP:PORT>
```

ตัวอย่าง:
```bash
./scripts/wifi-debug-pair.sh 192.168.1.42:37895 482910 192.168.1.42:41234
```

หรือติดตั้งผ่านสาย USB โดยตรง:
```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

---

## การจัดการ Branch Backup เวอร์ชั่นก่อนหน้า & Push ขึ้น GitHub

เพื่อให้เวอร์ชั่นเดิม (PC/Web V3.0–V3.7) ถูกเก็บแยกไว้อย่างปลอดภัยก่อน Push เวอร์ชั่น Android `V.1.0.1` ขึ้น `main`:

```bash
# สร้าง branch สำรอง backup/legacy-web-v3.7 จากโค้ดเดิม และเตรียมแท็ก v1.0.1
./scripts/setup-git-backup-branch.sh https://github.com/jakkreewach2-spec/fixit-shieled.git backup/legacy-web-v3.7

# จากนั้น Push ขึ้น GitHub
git push -u origin main
git push origin v1.0.1
```

| Branch / Tag | คำอธิบาย |
|---|---|
| `main` | แอป Android (Kotlin + Jetpack Compose) เวอร์ชั่นล่าสุด `V.1.0.1` |
| `backup/legacy-web-v3.7` | สำรองโค้ดเวอร์ชั่นก่อนหน้า (PC/Web V3.7 และชุดก่อนหน้า) |
| `v1.0.1` | แท็ก Release แรกของแอป Android Fixit Shield Pro |

---

## หมายเหตุด้านสิทธิ์และความปลอดภัย

- บน Android ปกติที่ไม่ใช่ root การลบ/กู้คืนแอพจากเครื่องอื่นแบบไร้สายต้องส่งคำสั่ง `adb` จากคอมพิวเตอร์หรือสคริปต์ที่จับคู่ Wi-Fi Debug แล้ว แอปทำหน้าที่สแกน ตรวจสอบ กักกัน สำรองข้อมูลภายในเครื่อง และสร้าง QR / ค้นหา mDNS สำหรับเชื่อมต่อ
- ข้อมูลไลเซนส์จัดเก็บในฐานข้อมูลภายในเครื่อง (`LocalDatabase.kt`) พร้อมคีย์ตัวอย่างสำหรับทดสอบ
