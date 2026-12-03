// auth.js - User Authentication & Session Management
const USERS_STORAGE_KEY = 'wms_users_database_v1';
const CURRENT_USER_KEY = 'wms_current_session_v1';

// Default system accounts
const DEFAULT_USERS = [
  {
    username: 'admin',
    password: '123',
    name: 'เจนณรงค์ หนูมา (Admin)',
    code: 'TP01095',
    dept: 'EHS',
    role: 'admin', // admin, manager, ehs, requester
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
  return data ? JSON.parse(data) : null;
}

function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

function registerUser(userData) {
  const users = getUsers();
  const cleanUsername = userData.username.trim().toLowerCase();
  
  if (users.some(u => u.username.toLowerCase() === cleanUsername)) {
    return { success: false, message: 'ชื่อผู้ใช้งาน (Username) นี้มีอยู่ในระบบแล้ว' };
  }

  const newUser = {
    username: cleanUsername,
    password: userData.password,
    name: userData.name.trim(),
    code: userData.code.trim(),
    dept: userData.dept.trim(),
    role: userData.role || (userData.userType === 'บริษัทคู่ค้า' ? 'requester' : 'requester'),
    userType: userData.userType || 'พนักงาน',
    email: userData.email ? userData.email.trim() : '',
    phone: userData.phone ? userData.phone.trim() : ''
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUser(newUser);
  return { success: true, user: newUser };
}

function loginUser(username, password) {
  const users = getUsers();
  const cleanInput = username.trim().toLowerCase();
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

function logoutUser() {
  setCurrentUser(null);
  window.location.reload();
}
