# คู่มือเชื่อมต่อฐานข้อมูล Firebase (ทำครั้งเดียว ใช้งานฟรีตลอดชีพ)

ระบบได้เขียนโค้ดรองรับ **Firebase Authentication (ระบบสมาชิก + ลืมรหัสผ่านทางอีเมล)** และ **Cloud Firestore (ฐานข้อมูลเก็บรายชื่อผู้ลงทะเบียนและคำขอโอนย้ายของเสียแบบ Real-time ข้ามเครื่อง)** ไว้ให้ครบ 100% แล้ว

เพียงทำตาม 4 ขั้นตอนด้านล่างนี้เพื่อเอาค่าเชื่อมต่อมาใส่ในไฟล์ `firebase-config.js`:

---

## ขั้นตอนที่ 1: สร้างโปรเจกต์ใน Firebase
1. เปิดเว็บ [Firebase Console](https://console.firebase.google.com/) แล้วล็อกอินด้วยบัญชี Google
2. กดปุ่ม **Create a project** (หรือ Add project)
3. ตั้งชื่อโปรเจกต์ เช่น `agc-waste-transfer` (ปิด Google Analytics ก็ได้เพื่อความรวดเร็ว) แล้วกด **Create project**

---

## ขั้นตอนที่ 2: เปิดระบบสมาชิก (Authentication) & ลืมรหัสผ่าน
1. ในเมนูซ้ายมือ เลือก **Build** ➡️ **Authentication** ➡️ กด **Get started**
2. ไปที่แท็บ **Sign-in method** ➡️ คลิกที่ **Email/Password**
3. เปิดสวิตช์ช่องบนสุด (**Enable**) แล้วกด **Save**
   *(ขั้นตอนนี้จะทำให้ระบบสมัครสมาชิก, ล็อกอิน และส่งอีเมล "ลืมรหัสผ่าน" ทำงานอัตโนมัติทันที)*
4. ไปที่แท็บ **Settings** ➡️ **Authorized domains** ➡️ กด **Add domain** แล้วพิมพ์ชื่อโดเมน GitHub Pages ของคุณ:
   `jennarong418-ui.github.io` แล้วกด **Add**

---

## ขั้นตอนที่ 3: เปิดฐานข้อมูล Cloud Firestore
1. ในเมนูซ้ายมือ เลือก **Build** ➡️ **Firestore Database** ➡️ กด **Create database**
2. เลือก Location เป็น `asia-southeast1 (Singapore)` แล้วกด **Next**
3. เลือก **Start in test mode** แล้วกด **Create**
4. เมื่อสร้างเสร็จ ให้ไปที่แท็บ **Rules** ด้านบน แล้วแก้โค้ดเป็นดังนี้เพื่อให้ทั้งหน้าเว็บผู้ส่งและหน้าผู้อนุมัติอ่าน/เขียนข้อมูลร่วมกันได้ แล้วกด **Publish**:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```

---

## ขั้นตอนที่ 4: คัดลอกค่า Config มาใส่ในไฟล์ `firebase-config.js`
1. คลิกไอคอน **รูปฟันเฟือง ⚙️ (Project Overview > Project settings)** มุมซ้ายบน
2. เลื่อนลงมาด้านล่างสุดที่หัวข้อ **Your apps** ➡️ คลิกไอคอน **`</>` (Web)**
3. ตั้งชื่อแอป เช่น `WMS Web` แล้วกด **Register app**
4. คุณจะเห็นโค้ด `const firebaseConfig = { ... };` ให้คัดลอกค่าข้างในมาใส่ในไฟล์ **`firebase-config.js`** ของโปรเจกต์นี้:
   ```javascript
   const FIREBASE_CONFIG = {
     apiKey: "AIzaSy...",
     authDomain: "agc-waste-transfer.firebaseapp.com",
     projectId: "agc-waste-transfer",
     storageBucket: "agc-waste-transfer.firebasestorage.app",
     messagingSenderId: "1234567890",
     appId: "1:1234567890:web:abcdef123456"
   };
   ```
5. บันทึกไฟล์ `firebase-config.js` แล้วอัปโหลดไฟล์ทั้งหมด (`index.html`, `admin.html`, `auth.js`, `firebase-config.js`, `sw.js`) ขึ้น GitHub!
