// ============================================================================
// 🔧 ตั้งค่าการเชื่อมต่อ Firebase (Firebase Configuration)
// ============================================================================
// วิธีนำค่ามาใส่:
// 1. ไปที่ https://console.firebase.google.com/ -> สร้างโปรเจกต์ใหม่ (ฟรี)
// 2. ไปที่ Project Settings (รูปฟันเฟือง) -> เลื่อนลงมาที่ Your apps -> เลือกไอคอน </> (Web)
// 3. คัดลอกค่าในตัวแปร firebaseConfig มาวางแทนที่ช่องว่างด้านล่างนี้
// 4. เปิดใช้งานเมนู Authentication -> Sign-in method -> เปิด "Email/Password"
// 5. เปิดใช้งานเมนู Firestore Database -> Create database -> ตั้งค่า Rules ให้เป็น allow read, write: if true; (หรือ if request.auth != null;)
// ============================================================================

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDh1yDysqYkJdc2XzCpN5yupA6B1jy94vk",
  authDomain: "waste-transfer.firebaseapp.com",
  projectId: "waste-transfer",
  storageBucket: "waste-transfer.firebasestorage.app",
  messagingSenderId: "25755965239",
  appId: "1:25755965239:web:ee18bd2058af1bfc86ecb2",
  measurementId: "G-ETSM0528P0"
};

window.fbApp = null;
window.fbAuth = null;
window.fbDb = null;

window.isFirebaseEnabled = function () {
  return Boolean(
    typeof firebase !== 'undefined' &&
    FIREBASE_CONFIG &&
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.apiKey.trim() !== '' &&
    FIREBASE_CONFIG.projectId &&
    FIREBASE_CONFIG.projectId.trim() !== ''
  );
};

if (window.isFirebaseEnabled()) {
  try {
    window.fbApp = firebase.apps.length ? firebase.app() : firebase.initializeApp(FIREBASE_CONFIG);
    window.fbAuth = firebase.auth();
    window.fbDb = firebase.firestore();
    // ป้องกัน Firewall/Proxy องค์กรบล็อก WebChannel ซึ่งทำให้โหลดค้าง 10-20 วินาที
    window.fbDb.settings({
      experimentalAutoDetectLongPolling: true,
      merge: true
    });
    console.log('✅ เชื่อมต่อ Firebase Cloud สำเร็จ:', FIREBASE_CONFIG.projectId);
  } catch (err) {
    console.error('❌ ตั้งค่า Firebase ไม่สำเร็จ:', err);
  }
} else {
  console.info('ℹ️ ยังไม่ได้ตั้งค่า FIREBASE_CONFIG ในไฟล์ firebase-config.js (ทำงานในโหมด Local ชั่วคราว)');
}
