import { UserAccount } from '../types';
import { createEmptyProfile } from '../data/gachaPool';

const ACCOUNTS_KEY = 'dao_tam_quyet_accounts_v2';
const CURRENT_USER_KEY = 'dao_tam_quyet_current_user_v2';
const SELECTED_SERVER_KEY = 'dao_tam_quyet_server_v2';

// Xóa sạch dữ liệu cũ v1 để tạo lại tài khoản từ đầu
export function clearLegacyStorageOnce() {
  try {
    if (localStorage.getItem('dao_tam_quyet_accounts_v1')) {
      localStorage.removeItem('dao_tam_quyet_accounts_v1');
    }
    if (localStorage.getItem('dao_tam_quyet_current_user_v1')) {
      localStorage.removeItem('dao_tam_quyet_current_user_v1');
    }
  } catch {
    // ignore
  }
}

export function loadAllAccounts(): Record<string, UserAccount> {
  clearLegacyStorageOnce();
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function saveAllAccounts(accounts: Record<string, UserAccount>) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function saveUserAccount(account: UserAccount) {
  const accounts = loadAllAccounts();
  accounts[account.username.toLowerCase()] = account;
  saveAllAccounts(accounts);
}

export function getActiveSessionUsername(): string | null {
  clearLegacyStorageOnce();
  return localStorage.getItem(CURRENT_USER_KEY);
}

export function setActiveSessionUsername(username: string | null) {
  if (username) {
    localStorage.setItem(CURRENT_USER_KEY, username.toLowerCase());
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function getSelectedServer(): string {
  return localStorage.getItem(SELECTED_SERVER_KEY) || 'S1 - Thanh Vân Giới';
}

export function setSelectedServer(serverName: string) {
  localStorage.setItem(SELECTED_SERVER_KEY, serverName);
}

export function registerAccount(
  username: string,
  password: string
): { ok: true; account: UserAccount } | { ok: false; error: string } {
  const trimmed = username.trim();
  if (trimmed.length < 3) {
    return { ok: false, error: 'Đạo hiệu phải có ít nhất 3 ký tự!' };
  }
  if (password.length < 4) {
    return { ok: false, error: 'Mật khẩu phải có ít nhất 4 ký tự!' };
  }

  const accounts = loadAllAccounts();
  const key = trimmed.toLowerCase();
  if (accounts[key]) {
    return { ok: false, error: 'Đạo hiệu này đã tồn tại!' };
  }

  const newAccount: UserAccount = {
    username: trimmed,
    password,
    authSubject: `local:${key}`,
    authProvider: 'local',
    onboardingStep: 'role',
    profile: createEmptyProfile(trimmed, 'NguThu'),
    gachaPity: 0,
  };

  accounts[key] = newAccount;
  saveAllAccounts(accounts);
  setActiveSessionUsername(trimmed);
  return { ok: true, account: newAccount };
}

export function loginAccount(
  username: string,
  password: string
): { ok: true; account: UserAccount } | { ok: false; error: string } {
  const trimmed = username.trim();
  const accounts = loadAllAccounts();
  const acc = accounts[trimmed.toLowerCase()];
  if (!acc) {
    return { ok: false, error: 'Không tìm thấy đạo hiệu này! Hãy đăng ký mới.' };
  }
  if (acc.password !== password) {
    return { ok: false, error: 'Mật khẩu không chính xác!' };
  }
  setActiveSessionUsername(acc.username);
  return { ok: true, account: acc };
}
