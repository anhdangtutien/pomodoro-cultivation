import { invoke } from '@tauri-apps/api/core';

const AUTHENTIK_BASE_URL = (
  (import.meta.env.VITE_AUTHENTIK_BASE_URL as string | undefined) || ''
)
  .trim()
  .replace(/\/+$/, '');

const AUTHENTIK_CLIENT_ID = (
  (import.meta.env.VITE_AUTHENTIK_CLIENT_ID as string | undefined) || ''
).trim();

const DESKTOP_REDIRECT_URI = 'http://127.0.0.1:42891/callback';

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

function getWebRedirectUri(): string {
  return `${window.location.origin}/`;
}

const PKCE_VERIFIER_KEY = 'authentik_pkce_verifier';
const OAUTH_STATE_KEY = 'authentik_oauth_state';
let inflightCallbackPromise: Promise<AuthentikUserInfo | null> | null = null;

export interface AuthentikUserInfo {
  sub: string;
  preferred_username?: string;
  name?: string;
  email?: string;
}

export function isAuthentikConfigured(): boolean {
  return (
    Boolean(AUTHENTIK_BASE_URL) &&
    Boolean(AUTHENTIK_CLIENT_ID) &&
    !AUTHENTIK_BASE_URL.includes('yourdomain.com') &&
    !AUTHENTIK_CLIENT_ID.includes('YOUR_AUTHENTIK_CLIENT_ID')
  );
}

function base64UrlEncode(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function generateRandomString(length = 48): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

// SHA-256 thuần JS (RFC 6234) để luôn tạo được PKCE S256 trên WebView2 HTTP khi crypto.subtle không khả dụng
function sha256Bytes(message: string): Uint8Array {
  const bytes = new TextEncoder().encode(message);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 8; i++) outView.setUint32(i * 4, H[i], false);
  return out;
}

async function buildPkceChallenge(
  verifier: string
): Promise<{ challenge: string; method: 'S256' }> {
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof crypto.subtle.digest === 'function') {
    const data = new TextEncoder().encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return { challenge: base64UrlEncode(digest), method: 'S256' };
  }
  return { challenge: base64UrlEncode(sha256Bytes(verifier)), method: 'S256' };
}

async function exchangeCodeForUser(
  code: string,
  verifier: string,
  redirectUri: string
): Promise<AuthentikUserInfo> {
  const tokenRes = await fetch(`${AUTHENTIK_BASE_URL}/application/o/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: AUTHENTIK_CLIENT_ID,
      redirect_uri: redirectUri,
      code,
      code_verifier: verifier,
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    throw new Error(`Không thể đổi mã Authentik Token (${tokenRes.status}): ${errText}`);
  }

  const tokenData = await tokenRes.json();
  const accessToken = tokenData.access_token as string;

  const userRes = await fetch(`${AUTHENTIK_BASE_URL}/application/o/userinfo/`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!userRes.ok) {
    throw new Error(`Không thể tải thông tin người dùng Authentik (${userRes.status})`);
  }

  return (await userRes.json()) as AuthentikUserInfo;
}

/**
 * Bước 1: Mở cổng đăng nhập Authentik OAuth2 / OIDC (+ Google SSO + Quên Mật Khẩu)
 * - Trên bản Desktop (.exe): Mở trình duyệt hệ thống (Chrome/Edge) & lắng nghe loopback 127.0.0.1:42891
 * - Trên trình duyệt web: Chuyển hướng trực tiếp
 */
export async function startAuthentikLogin(): Promise<AuthentikUserInfo | null> {
  if (!isAuthentikConfigured()) {
    throw new Error(
      'Chưa cấu hình VITE_AUTHENTIK_BASE_URL và VITE_AUTHENTIK_CLIENT_ID trong file tauri-app/.env'
    );
  }

  const verifier = generateRandomString(48);
  const { challenge, method } = await buildPkceChallenge(verifier);
  const state = generateRandomString(24);
  const redirectUri = isTauriRuntime() ? DESKTOP_REDIRECT_URI : getWebRedirectUri();

  const params = new URLSearchParams({
    client_id: AUTHENTIK_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid profile email',
    state,
    code_challenge: challenge,
    code_challenge_method: method,
  });

  const authUrl = `${AUTHENTIK_BASE_URL}/application/o/authorize/?${params.toString()}`;

  if (isTauriRuntime()) {
    const callbackPath = await invoke<string>('authentik_desktop_oauth', { authUrl });
    const parsed = new URL(`http://127.0.0.1:42891${callbackPath}`);
    const err = parsed.searchParams.get('error');
    if (err) {
      throw new Error(`Authentik trả về lỗi: ${err}`);
    }
    const code = parsed.searchParams.get('code');
    const returnedState = parsed.searchParams.get('state');
    if (!code || returnedState !== state) {
      throw new Error('Phiên xác thực OAuth2 không hợp lệ (state mismatch).');
    }
    return await exchangeCodeForUser(code, verifier, DESKTOP_REDIRECT_URI);
  }

  localStorage.setItem(PKCE_VERIFIER_KEY, verifier);
  localStorage.setItem(OAUTH_STATE_KEY, state);
  window.location.href = authUrl;
  return null;
}

/**
 * Bước 2 (Web mode): Xử lý OAuth2 callback (?code=...&state=...) trên trình duyệt
 */
export async function handleAuthentikCallbackIfPresent(): Promise<AuthentikUserInfo | null> {
  if (inflightCallbackPromise) {
    return inflightCallbackPromise;
  }

  const url = new URL(window.location.href);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (error) {
    window.history.replaceState({}, document.title, '/');
    throw new Error(`Authentik trả về lỗi: ${error}`);
  }

  if (!code) return null;

  inflightCallbackPromise = (async () => {
    const expectedState = localStorage.getItem(OAUTH_STATE_KEY);
    const verifier = localStorage.getItem(PKCE_VERIFIER_KEY);

    window.history.replaceState({}, document.title, '/');
    localStorage.removeItem(OAUTH_STATE_KEY);
    localStorage.removeItem(PKCE_VERIFIER_KEY);

    if (!verifier || (expectedState && state !== expectedState)) {
      throw new Error('Phiên xác thực OAuth2 không hợp lệ hoặc đã hết hạn (state mismatch).');
    }

    return await exchangeCodeForUser(code, verifier, getWebRedirectUri());
  })();

  try {
    return await inflightCallbackPromise;
  } finally {
    inflightCallbackPromise = null;
  }
}
