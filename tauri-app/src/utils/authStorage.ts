import { UserAccount } from '../types';
import { createEmptyProfile } from '../data/gachaPool';

const ACCOUNTS_KEY = 'dao_tam_quyet_accounts_v2';
const CURRENT_USER_KEY = 'dao_tam_quyet_current_user_v2';
const SELECTED_SERVER_KEY = 'dao_tam_quyet_server_v2';

export const MIN_CHARACTER_NAME_LEN = 3;
export const MAX_CHARACTER_NAME_LEN = 14;

/**
 * Quy định Đạo Hiệu Nhân Vật: 3–14 ký tự, chỉ gồm chữ cái (có dấu tiếng Việt), số, khoảng trắng, _ hoặc -.
 * Không chứa dấu ngoặc, @, ký tự đặc biệt hay tên Google quá dài.
 */
export function validateCharacterName(raw: string): {
  valid: boolean;
  cleaned: string;
  error?: string;
} {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (cleaned.length < MIN_CHARACTER_NAME_LEN) {
    return {
      valid: false,
      cleaned,
      error: `Đạo hiệu phải có ít nhất ${MIN_CHARACTER_NAME_LEN} ký tự!`,
    };
  }
  if (cleaned.length > MAX_CHARACTER_NAME_LEN) {
    return {
      valid: false,
      cleaned,
      error: `Đạo hiệu tối đa ${MAX_CHARACTER_NAME_LEN} ký tự (hiện tại: ${cleaned.length} ký tự)!`,
    };
  }
  if (!/^[\p{L}\p{N} _-]+$/u.test(cleaned)) {
    return {
      valid: false,
      cleaned,
      error: 'Đạo hiệu chỉ được chứa chữ cái, số và khoảng trắng (không dùng ngoặc, @ hay ký tự đặc biệt)!',
    };
  }
  return { valid: true, cleaned };
}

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

export function getServerCode(serverName: string): string {
  const m = serverName.trim().match(/^(S\d+)/i);
  return m ? m[1].toUpperCase() : 'S1';
}

export function stripServerSuffix(subject: string): string {
  return subject.replace(/::S\d+$/i, '');
}

export function buildServerSubject(baseSubject: string, serverName: string): string {
  const clean = stripServerSuffix(baseSubject);
  const code = getServerCode(serverName);
  // S1 giữ nguyên subject cũ để tương thích 100% tài khoản đã chơi từ trước
  return code === 'S1' ? clean : `${clean}::${code}`;
}

export function getLocalAccountStorageKey(username: string, serverName?: string): string {
  const base = username.trim().toLowerCase();
  if (!serverName) return base;
  const code = getServerCode(serverName);
  return code === 'S1' ? base : `${base}::${code}`;
}

export function saveUserAccount(account: UserAccount, serverName?: string) {
  const accounts = loadAllAccounts();
  const code = serverName
    ? getServerCode(serverName)
    : account.profile.server_id || (account.authSubject?.match(/::(S\d+)$/i)?.[1]?.toUpperCase() || 'S1');
  const key = code === 'S1' ? account.username.toLowerCase() : `${account.username.toLowerCase()}::${code}`;
  accounts[key] = {
    ...account,
    profile: {
      ...account.profile,
      server_id: code,
    },
  };
  saveAllAccounts(accounts);
}

export function loadLocalAccountForServer(username: string, serverName: string): UserAccount | null {
  const accounts = loadAllAccounts();
  const key = getLocalAccountStorageKey(username, serverName);
  return accounts[key] || null;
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
  const check = validateCharacterName(username);
  if (!check.valid) {
    return { ok: false, error: check.error || 'Đạo hiệu không hợp lệ!' };
  }
  const trimmed = check.cleaned;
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
