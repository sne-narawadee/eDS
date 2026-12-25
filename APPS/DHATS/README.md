# DHATS บน Android / iOS

## ขั้นแรก (ทำทั้งสองวิธี)
คัดลอกไฟล์ HTML เดิมไปไว้ที่ `www/index.html` แล้ววาง 4 บรรทัดนี้ก่อน `</head>`

    <link rel="manifest" href="manifest.webmanifest">
    <link rel="apple-touch-icon" href="icon-180.png">
    <script src="jsQR.js"></script>
    <script src="mobile.js"></script>

## วิธีที่ 1: PWA (เร็วที่สุด ไม่ต้องขึ้นสโตร์)
1. อัปโหลดไฟล์ทั้งหมดใน `www/` ไปยังโฮสต์ที่เป็น https (เช่น GitHub Pages, Netlify)
2. Android (Chrome): เปิดลิงก์ > เมนู ⋮ > "ติดตั้งแอป" หรือ "เพิ่มลงในหน้าจอหลัก"
3. iPhone (Safari): เปิดลิงก์ > ปุ่มแชร์ > "เพิ่มไปยังหน้าจอโฮม"

เมื่อแก้ไฟล์ ให้เปลี่ยน `dhats-v1` ใน sw.js เป็นเลขใหม่

## วิธีที่ 2: แอปจริง (APK / IPA) ด้วย Capacitor
ต้องมี Node.js 20+, Android Studio และสำหรับ iOS ต้องใช้ Mac + Xcode
แก้ `appId` ใน capacitor.config.json เป็นของหน่วยงานก่อน

    npm install
    npx cap add android
    npx cap add ios

Android: เพิ่มใน android/app/src/main/AndroidManifest.xml (ใน <manifest>)

    <uses-permission android:name="android.permission.CAMERA" />

iOS: เพิ่มใน ios/App/App/Info.plist

    <key>NSCameraUsageDescription</key>
    <string>ใช้กล้องถ่ายหลักฐานการรับ-ส่งเอกสารและสแกน QR</string>

จากนั้น

    npx cap sync
    npx cap open android   # Build > Build APK
    npx cap open ios       # เลือก Team แล้วกด Run

การขึ้น Play Store / App Store ต้องมีบัญชีนักพัฒนา (มีค่าธรรมเนียม)

APPS/DHATS/
├── index.html
├── manifest.webmanifest
├── sw.js
├── mobile.js
├── jsQR.js
├── icon-180.png
├── icon-192.png
└── icon-512.png