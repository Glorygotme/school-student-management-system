// -------------------------------------------------------------------------
// 14. OFFLINE ADMINISTRATOR AUTHENTICATION
//     Works both over http://localhost AND direct file:// in VS Code!
// -------------------------------------------------------------------------
const LOCKOUT_MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000;

function getAdminAccounts() {
  try {
    return JSON.parse(localStorage.getItem('school_admin_accounts_v2') || '[]');
  } catch {
    return [];
  }
}

function saveAdminAccounts(accounts) {
  localStorage.setItem('school_admin_accounts_v2', JSON.stringify(accounts));
}

// Works in secure contexts (localhost/https) AND non-secure local file:// paths
async function hashPassword(password) {
  const salted = `${password}::stjude_offline_2026`;
  if (window.crypto && window.crypto.subtle) {
    try {
      const encoder = new TextEncoder();
      const buf = await window.crypto.subtle.digest('SHA-256', encoder.encode(salted));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    } catch (e) {}
  }
  // Deterministic 64-bit fallback hash for file:// local opening
  let h1 = 0xdeadbeef ^ salted.length;
  let h2 = 0x41c6ce57 ^ salted.length;
  for (let i = 0; i < salted.length; i++) {
    const ch = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

async function ensureDefaultAdminAccount() {
  const accounts = getAdminAccounts();
  if (accounts.length === 0) {
    const defaultHash = await hashPassword('Admin@123');
    saveAdminAccounts([{
      fullName: 'Head Administrator',
      username: 'admin',
      passwordHash: defaultHash
    }]);
  }
}

function getLoginActivityLogs() {
  try {
    return JSON.parse(localStorage.getItem('school_admin_login_logs_v2') || '[]');
  } catch {
    return [];
  }
}

function recordLoginActivity(username, success) {
  const logs = getLoginActivityLogs();
  const now = new Date().toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
  logs.unshift({ username, success, time: now });
  localStorage.setItem('school_admin_login_logs_v2', JSON.stringify(logs.slice(0, 15)));
}

function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  btn.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
}

function showAuthError(msg) {
  const box = document.getElementById('auth-error-box');
  box.textContent = msg;
  box.classList.remove('hidden');
}

function openAuthScreen() {
  const screen = document.getElementById('login-screen');
  document.getElementById('auth-error-box').classList.add('hidden');
  screen.classList.remove('hidden');
  hydrateIcons();
}

async function handleLogin(e) {
  e.preventDefault();

  const lockUntil = parseInt(localStorage.getItem('school_auth_lock_until') || '0', 10);
  if (Date.now() < lockUntil) {
    const secs = Math.ceil((lockUntil - Date.now()) / 1000);
    showAuthError(`Too many failed attempts. Try again in ${secs}s.`);
    return;
  }

  const usernameInput = document.getElementById('login-user').value.trim().toLowerCase();
  const password = document.getElementById('login-pass').value;
  const remember = document.getElementById('login-remember').checked;

  const accounts = getAdminAccounts();
  const matched = accounts.find(a => a.username === usernameInput);
  const enteredHash = await hashPassword(password);

  if (!matched || enteredHash !== matched.passwordHash) {
    const attempts = parseInt(localStorage.getItem('school_auth_failed_attempts') || '0', 10) + 1;
    localStorage.setItem('school_auth_failed_attempts', String(attempts));
    recordLoginActivity(usernameInput || 'unknown', false);

    if (attempts >= LOCKOUT_MAX_ATTEMPTS) {
      localStorage.setItem('school_auth_lock_until', String(Date.now() + LOCKOUT_DURATION_MS));
      localStorage.setItem('school_auth_failed_attempts', '0');
      showAuthError('Too many failed attempts. Login locked for 60 seconds.');
    } else {
      showAuthError(`Invalid username or password (${LOCKOUT_MAX_ATTEMPTS - attempts} attempt(s) left).`);
    }
    return;
  }

  localStorage.removeItem('school_auth_failed_attempts');
  localStorage.removeItem('school_auth_lock_until');
  recordLoginActivity(matched.username, true);

  appState.currentAdmin = matched;
  appState.adminName = matched.fullName || matched.username;
  localStorage.setItem('school_admin_v2', appState.adminName);
  sessionStorage.setItem('school_active_admin_username', matched.username);
  if (remember) {
    localStorage.setItem('school_remembered_admin_username', matched.username);
  } else {
    localStorage.removeItem('school_remembered_admin_username');
  }

  document.getElementById('login-pass').value = '';
  document.getElementById('auth-error-box').classList.add('hidden');
  document.getElementById('login-screen').classList.add('hidden');

  updateSidebarUI();
  renderCurrentView();
  showToast(`Signed in as ${appState.adminName}.`, 'success');
}

function handleLogout() {
  appState.currentAdmin = null;
  sessionStorage.removeItem('school_active_admin_username');
  localStorage.removeItem('school_remembered_admin_username');
  openAuthScreen();
}

async function handleChangeAdminPassword(e) {
  e.preventDefault();
  if (!appState.currentAdmin) return;
  const oldPass = document.getElementById('set-old-pass').value;
  const newPass = document.getElementById('set-new-pass').value;
  const confirmPass = document.getElementById('set-confirm-pass').value;

  if (newPass !== confirmPass) {
    showToast('New passwords do not match.', 'error');
    return;
  }
  const oldHash = await hashPassword(oldPass);
  if (oldHash !== appState.currentAdmin.passwordHash) {
    showToast('Current password is incorrect.', 'error');
    return;
  }

  const newHash = await hashPassword(newPass);
  const accounts = getAdminAccounts();
  const idx = accounts.findIndex(a => a.username === appState.currentAdmin.username);
  if (idx !== -1) {
    accounts[idx].passwordHash = newHash;
    saveAdminAccounts(accounts);
    appState.currentAdmin = accounts[idx];
  }
  e.target.reset();
  showToast('Password updated successfully.', 'success');
}

function saveSystemSettings(e) {
  e.preventDefault();
  appState.schoolName = document.getElementById('set-school-name').value.trim();
  appState.academicYear = document.getElementById('set-academic-year').value.trim();
  appState.adminName = document.getElementById('set-admin-name').value.trim();
  const newUsername = document.getElementById('set-admin-username').value.trim().toLowerCase();

  localStorage.setItem('school_name_v2', appState.schoolName);
  localStorage.setItem('school_term_v2', appState.academicYear);
  localStorage.setItem('school_admin_v2', appState.adminName);

  if (appState.currentAdmin) {
    const accounts = getAdminAccounts();
    const idx = accounts.findIndex(a => a.username === appState.currentAdmin.username);
    if (idx !== -1) {
      accounts[idx].fullName = appState.adminName;
      if (newUsername && newUsername.length >= 3) {
        accounts[idx].username = newUsername;
        sessionStorage.setItem('school_active_admin_username', newUsername);
        if (localStorage.getItem('school_remembered_admin_username')) {
          localStorage.setItem('school_remembered_admin_username', newUsername);
        }
      }
      saveAdminAccounts(accounts);
      appState.currentAdmin = accounts[idx];
    }
  }

  updateSidebarUI();
  showToast('Settings saved.', 'success');
}

