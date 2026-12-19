// auth.js - Firebase Authentication, Firestore Sync & Local Fallback Management
const USERS_STORAGE_KEY = 'wms_users_database_v1';
const CURRENT_USER_KEY = 'wms_current_session_v1';
const REQUESTS_STORAGE_KEY = 'waste_transfer_requests_data_v1';

// Default system accounts (used in Local Fallback Mode before Firebase is configured)
const DEFAULT_USERS = [
  {
    username: 'admin',
    password: '123',
    name: 'เจนณรงค์ หนูมา (Admin)',
    code: 'TP01095',
    dept: 'EHS',
    role: 'admin',
    userType: 'พนักงาน',
    email: 'jennarong.noom@agc.com',
    phone: '081-111-2222'
  },
  {
    username: 'manager1',
    password: '123',
    name: 'สุกิจ ใจยินดี',
    code: 'TP00099',
    dept: 'RPD1',
    role: 'manager',
    userType: 'พนักงาน',
    email: 'sukit.jaiy@agc.com',
    phone: '082-222-3333'
  },
  {
    username: 'ehs1',
    password: '123',
    name: 'เจ้าหน้าที่ EHS (EHS Officer)',
    code: 'TP01001',
    dept: 'EHS',
    role: 'ehs',
    userType: 'พนักงาน',
    email: 'jennarong.noom@agc.com',
    phone: '083-333-4444'
  },
  {
    username: 'emp1',
    password: '123',
    name: 'สมชาย รักงาน',
    code: 'TP01049',
    dept: 'RPD1',
    role: 'requester',
    userType: 'พนักงาน',
    email: 'somchai.r@agc.com',
    phone: '084-444-5555'
  },
  {
    username: 'vendor1',
    password: '123',
    name: 'นายสุวิทย์ มั่นคง',
    code: 'CL00308',
    dept: 'บริษัท คลีนโปร คอนแทรคเตอร์ จำกัด',
    role: 'requester',
    userType: 'บริษัทคู่ค้า',
    email: 'suwit@cleanpro.co.th',
    phone: '089-999-8888'
  }
];

// ============================================================================
// 👤 บัญชีผู้อนุมัติ (Approver Accounts) - ล็อกอินแล้วเข้าหน้าอนุมัติ admin.html ทันที
// ============================================================================
const APPROVER_ACCOUNTS = [
  { username: 'jennarong.noom', password: 'Adm@1095', name: 'เจนณรงค์ หนูมา (Admin)', role: 'admin', dept: 'EHS', email: 'jennarong.noom@agc.com' },
  { username: 'kanrattha.anup', password: 'Ehs@2401', name: 'กัญจน์รัชฐาน์ อนุพันธ์', role: 'manager', dept: 'EHS', email: 'kanrattha.anup@agc.com' },
  { username: 'ehs.officer', password: 'Ehs@2402', name: 'EHS Officer', role: 'ehs', dept: 'EHS', email: 'ehs@agc.com' },
  { username: 'sophon.pokk', password: 'Ehs@2403', name: 'โสภณ โภคทรัพย์', role: 'ehs', dept: 'EHS', email: 'sophon.pokk@agc.com' },
  { username: 'sukit.jaiy', password: 'Mgr@1101', name: 'สุกิจ ใจยินดี', role: 'manager', dept: 'RPD1', email: 'sukit.jaiy@agc.com' },
  { username: 'prayad.klai', password: 'Mgr@1102', name: 'ประหยัด ไกลกล', role: 'manager', dept: 'RPD1', email: 'prayad.klai@agc.com' },
  { username: 'pramote.amph', password: 'Mgr@1201', name: 'ปราโมทย์ อำพนธ์', role: 'manager', dept: 'RPD2', email: 'pramote.amph@agc.com' },
  { username: 'teerapat.sakda', password: 'Mgr@1202', name: 'ธีรพัฒน์ ศักดา', role: 'manager', dept: 'RPD2', email: 'teerapat.sakda@agc.com' },
  { username: 'sorawit.yooy', password: 'Mgr@1301', name: 'สรวิชญ์ อยู่เย็น', role: 'manager', dept: 'RPD2 (MTP3)', email: 'sorawit.yooy@agc.com' },
  { username: 'pithan.krai', password: 'Mgr@1401', name: 'พิทาน ไกรลพ', role: 'manager', dept: 'MNTR', email: 'pithan.krai@agc.com' },
  { username: 'chakkrit.kong', password: 'Mgr@1402', name: 'จักรกฤษณ์ คงศาศวัต', role: 'manager', dept: 'MNTR', email: 'chakkrit.kong@agc.com' },
  { username: 'channarong.yoot', password: 'Mgr@1403', name: 'ชาญณรงค์ ยุทธวารี', role: 'manager', dept: 'MNTR', email: 'channarong.yoot@agc.com' },
  { username: 'naruephol.yamk', password: 'Mgr@1404', name: 'นฤพล แย้มโกสุม', role: 'manager', dept: 'MNTR', email: 'naruephol.yamk@agc.com' },
  { username: 'tuanjai.sean', password: 'Mgr@1501', name: 'เตือนใจ เสียงประเสริฐ', role: 'manager', dept: 'HRA', email: 'tuanjai.sean@agc.com' },
  { username: 'rat.rojj', password: 'Mgr@1601', name: 'รัตน์ โรจนาปิยาวงศ์', role: 'manager', dept: 'QC', email: 'rat.rojj@agc.com' },
  { username: 'chutiphon.pold', password: 'Mgr@1701', name: 'ชุติพนธ์ พลเดช', role: 'manager', dept: 'PMO2', email: 'chutiphon.pold@agc.com' },
  { username: 'nattaporn.bori', password: 'Mgr@1801', name: 'ณัฐพร บริสุทธิ์เพ็ชร์', role: 'manager', dept: 'CC', email: 'nattaporn.bori@agc.com' },
  { username: 'sakulroj.pran', password: 'Mgr@1901', name: 'สกุลโรจน์ ปราณีตพลกรัง', role: 'manager', dept: 'LOG', email: 'sakulroj.pran@agc.com' }
];

function isApproverRole(role) {
  return role === 'admin' || role === 'manager' || role === 'ehs';
}

function findApproverAccount(identifier, password) {
  const clean = (identifier || '').trim().toLowerCase();
  const acc = APPROVER_ACCOUNTS.find(a =>
    (a.username.toLowerCase() === clean || a.email.toLowerCase() === clean) && a.password === password
  );
  if (!acc) return null;
  return { ...acc, password: undefined, code: '-', userType: 'พนักงาน', phone: '' };
}

function isCloudActive() {
  return typeof window.isFirebaseEnabled === 'function' && window.isFirebaseEnabled() && window.fbAuth && window.fbDb;
}

function getUsers() {
  const data = localStorage.getItem(USERS_STORAGE_KEY);
  if (!data) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS;
  }
  return JSON.parse(data);
}

function saveUsers(users) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  const data = localStorage.getItem(CURRENT_USER_KEY);
  if (!data) return null;
  const user = JSON.parse(data);
  // Sync latest role/dept from APPROVER_ACCOUNTS if user is an approver
  if (user && user.username) {
    const latest = APPROVER_ACCOUNTS.find(a => a.username.toLowerCase() === user.username.toLowerCase());
    if (latest && (user.role !== latest.role || user.dept !== latest.dept || user.name !== latest.name)) {
      user.role = latest.role;
      user.dept = latest.dept;
      user.name = latest.name;
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    }
  }
  return user;
}

function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

function translateFirebaseError(err) {
  const code = err && err.code ? err.code : '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'อีเมลนี้ถูกใช้ลงทะเบียนในระบบแล้ว กรุณาเข้าสู่ระบบหรือกดลืมรหัสผ่าน';
    case 'auth/invalid-email':
      return 'รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง';
    case 'auth/weak-password':
      return 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'ชื่อผู้ใช้ / อีเมล หรือรหัสผ่านไม่ถูกต้อง';
    case 'auth/too-many-requests':
      return 'ทำรายการผิดพลาดเกินจำนวนครั้ง กรุณารอสักครู่แล้วลองใหม่อีกครั้ง';
    default:
      return err && err.message ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ';
  }
}

// Helper: Resolve Email from Username / Employee Code / Email in Firestore
async function resolveUserEmailFromFirestore(identifier) {
  const clean = (identifier || '').trim().toLowerCase();
  if (!clean) return null;
  if (clean.includes('@')) return clean;

  const usersRef = window.fbDb.collection('users');

  // Search by usernameLower
  let snap = await usersRef.where('usernameLower', '==', clean).limit(1).get();
  if (!snap.empty) {
    return snap.docs[0].data().email;
  }

  // Search by codeLower (Employee ID / Vendor Code)
  snap = await usersRef.where('codeLower', '==', clean).limit(1).get();
  if (!snap.empty) {
    return snap.docs[0].data().email;
  }

  return null;
}

// --- REGISTER USER (Firebase Auth + Firestore OR Local Fallback) ---
async function registerUserAsync(userData) {
  const cleanUsername = (userData.username || '').trim().toLowerCase();
  const cleanCode = (userData.code || '').trim();
  const cleanEmail = (userData.email || '').trim().toLowerCase();
  const password = userData.password || '';

  if (isCloudActive()) {
    if (password.length < 6) {
      return { success: false, message: 'รหัสผ่านสำหรับระบบ Firebase ต้องมีอย่างน้อย 6 ตัวอักษร' };
    }
    try {
      // Check duplicate username in Firestore
      const existingSnap = await window.fbDb.collection('users')
        .where('usernameLower', '==', cleanUsername)
        .limit(1)
        .get();
      if (!existingSnap.empty) {
        return { success: false, message: 'ชื่อผู้ใช้งาน (Username) นี้ถูกใช้งานแล้ว กรุณาตั้งชื่ออื่น' };
      }

      // Create user in Firebase Authentication
      const cred = await window.fbAuth.createUserWithEmailAndPassword(cleanEmail, password);
      const uid = cred.user.uid;

      const assignedRole = userData.role || 'requester';

      const profile = {
        uid: uid,
        username: cleanUsername,
        usernameLower: cleanUsername,
        name: (userData.name || '').trim(),
        code: cleanCode,
        codeLower: cleanCode.toLowerCase(),
        dept: (userData.dept || '').trim(),
        role: assignedRole,
        userType: userData.userType || 'พนักงาน',
        email: cleanEmail,
        emailLower: cleanEmail,
        phone: (userData.phone || '').trim(),
        createdAt: new Date().toISOString()
      };

      // Save user profile to Cloud Firestore 'users' collection
      await window.fbDb.collection('users').doc(uid).set(profile);
      setCurrentUser(profile);
      return { success: true, user: profile };
    } catch (err) {
      console.error('Firebase Register Error:', err);
      return { success: false, message: translateFirebaseError(err) };
    }
  }

  // Local Fallback Mode
  const users = getUsers();
  if (users.some(u => u.username.toLowerCase() === cleanUsername)) {
    return { success: false, message: 'ชื่อผู้ใช้งาน (Username) นี้มีอยู่ในระบบแล้ว' };
  }
  if (cleanEmail && users.some(u => (u.email || '').toLowerCase() === cleanEmail)) {
    return { success: false, message: 'อีเมลนี้มีอยู่ในระบบแล้ว' };
  }

  const newUser = {
    username: cleanUsername,
    password: password,
    name: (userData.name || '').trim(),
    code: cleanCode,
    dept: (userData.dept || '').trim(),
    role: userData.role || 'requester',
    userType: userData.userType || 'พนักงาน',
    email: cleanEmail,
    phone: (userData.phone || '').trim()
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUser(newUser);
  return { success: true, user: newUser };
}

// --- LOGIN USER (Firebase Auth + Firestore OR Local Fallback) ---
async function loginUserAsync(identifier, password) {
  // Approver accounts first (works in both Firebase and Local mode)
  const approver = findApproverAccount(identifier, password);
  if (approver) {
    setCurrentUser(approver);
    return { success: true, user: approver };
  }

  if (isCloudActive()) {
    try {
      const resolvedEmail = await resolveUserEmailFromFirestore(identifier);
      if (!resolvedEmail) {
        return { success: false, message: 'ไม่พบบัญชีผู้ใช้งานนี้ในระบบ กรุณาลงทะเบียนใหม่หรือใช้อีเมลที่สมัครไว้' };
      }

      const cred = await window.fbAuth.signInWithEmailAndPassword(resolvedEmail, password);
      const uid = cred.user.uid;

      const docSnap = await window.fbDb.collection('users').doc(uid).get();
      let profile;
      if (docSnap.exists) {
        profile = docSnap.data();
      } else {
        // Fallback profile if user was added manually in Firebase Console
        profile = {
          uid: uid,
          username: resolvedEmail.split('@')[0],
          name: cred.user.displayName || resolvedEmail.split('@')[0],
          code: '-',
          dept: 'Others',
          role: resolvedEmail === 'jennarong.noom@agc.com' ? 'admin' : 'requester',
          userType: 'พนักงาน',
          email: resolvedEmail,
          phone: ''
        };
        await window.fbDb.collection('users').doc(uid).set(profile, { merge: true });
      }

      setCurrentUser(profile);
      return { success: true, user: profile };
    } catch (err) {
      console.error('Firebase Login Error:', err);
      return { success: false, message: translateFirebaseError(err) };
    }
  }

  // Local Fallback Mode
  const users = getUsers();
  const cleanInput = (identifier || '').trim().toLowerCase();
  const found = users.find(u =>
    (
      (u.username && u.username.toLowerCase() === cleanInput) ||
      (u.code && u.code.toLowerCase() === cleanInput) ||
      (u.email && u.email.toLowerCase() === cleanInput)
    ) && u.password === password
  );
  if (found) {
    setCurrentUser(found);
    return { success: true, user: found };
  }
  return { success: false, message: 'ชื่อผู้ใช้ / รหัสพนักงาน หรือรหัสผ่านไม่ถูกต้อง' };
}

// --- FORGOT / RESET PASSWORD ---
// In Firebase Mode: Sends official Password Reset link to user's email
// In Local Mode: Verifies identifier + email and sets newPassword
async function resetPasswordAsync(identifier, verifyEmailForLocal = '', newLocalPassword = '') {
  if (isCloudActive()) {
    try {
      const resolvedEmail = await resolveUserEmailFromFirestore(identifier);
      if (!resolvedEmail) {
        return { success: false, message: 'ไม่พบชื่อผู้ใช้ รหัสพนักงาน หรืออีเมลนี้ในระบบ' };
      }
      await window.fbAuth.sendPasswordResetEmail(resolvedEmail);
      return {
        success: true,
        email: resolvedEmail,
        message: `ส่งลิงก์ตั้งรหัสผ่านใหม่ไปยังอีเมล ${resolvedEmail} เรียบร้อยแล้ว กรุณาตรวจสอบกล่องข้อความ (รวมถึงโฟลเดอร์ Junk/Spam)`
      };
    } catch (err) {
      console.error('Firebase Password Reset Error:', err);
      return { success: false, message: translateFirebaseError(err) };
    }
  }

  // Local Fallback Mode: Reset password directly after verifying username/code & email
  const users = getUsers();
  const cleanId = (identifier || '').trim().toLowerCase();
  const cleanVerifyEmail = (verifyEmailForLocal || '').trim().toLowerCase();

  const idx = users.findIndex(u =>
    (
      (u.username && u.username.toLowerCase() === cleanId) ||
      (u.code && u.code.toLowerCase() === cleanId) ||
      (u.email && u.email.toLowerCase() === cleanId)
    ) &&
    (!cleanVerifyEmail || (u.email && u.email.toLowerCase() === cleanVerifyEmail))
  );

  if (idx === -1) {
    return { success: false, message: 'ไม่พบข้อมูลบัญชีที่ตรงกับชื่อผู้ใช้และอีเมลที่ระบุ' };
  }

  if (!newLocalPassword || newLocalPassword.trim().length < 3) {
    return { success: false, message: 'กรุณาระบุรหัสผ่านใหม่ที่ต้องการตั้ง' };
  }

  users[idx].password = newLocalPassword;
  saveUsers(users);
  return {
    success: true,
    message: `ตั้งรหัสผ่านใหม่สำหรับบัญชี "${users[idx].username}" เรียบร้อยแล้ว สามารถใช้รหัสผ่านใหม่เข้าสู่ระบบได้ทันที`
  };
}

async function logoutUser() {
  if (isCloudActive() && window.fbAuth) {
    try {
      await window.fbAuth.signOut();
    } catch (e) {
      console.warn('Firebase signOut error:', e);
    }
  }
  setCurrentUser(null);
  window.location.href = 'index.html';
}

// ============================================================================
// ☁️ CLOUD FIRESTORE REAL-TIME SYNC FOR WASTE TRANSFER REQUESTS
// ============================================================================
let _unsubscribeRequestsSnapshot = null;

function startCloudRequestsSync(onUpdatedCallback) {
  if (!isCloudActive()) return;
  if (_unsubscribeRequestsSnapshot) return; // Already listening

  _unsubscribeRequestsSnapshot = window.fbDb.collection('requests')
    .onSnapshot((snapshot) => {
      const cloudItems = [];
      snapshot.forEach(doc => {
        const d = doc.data();
        if (d && d.id) cloudItems.push(d);
      });

      if (cloudItems.length > 0) {
        // Sort newest first
        cloudItems.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(cloudItems));
        if (typeof onUpdatedCallback === 'function') {
          onUpdatedCallback(cloudItems);
        }
      }
    }, (err) => {
      console.error('Firestore requests sync error:', err);
    });
}

async function saveSingleRequestToCloud(reqItem) {
  if (!isCloudActive() || !reqItem || !reqItem.id) return;
  try {
    await window.fbDb.collection('requests').doc(reqItem.id).set(reqItem, { merge: true });
  } catch (err) {
    console.error('Failed to save request to Firestore:', reqItem.id, err);
  }
}

async function fetchSingleRequestFromCloud(reqId, timeoutMs = 2500) {
  if (!isCloudActive() || !reqId) return null;
  try {
    const fetchPromise = window.fbDb.collection('requests').doc(reqId).get();
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Firestore fetch timeout')), timeoutMs)
    );
    const doc = await Promise.race([fetchPromise, timeoutPromise]);
    if (doc && doc.exists) {
      return doc.data();
    }
  } catch (err) {
    console.warn('Fast fallback from Firestore single fetch:', reqId, err.message || err);
  }
  return null;
}
