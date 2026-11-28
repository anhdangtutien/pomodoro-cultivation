const AUTHENTIK_BASE_URL = (
  (import.meta.env.VITE_AUTHENTIK_BASE_URL as string | undefined) || ''
)
  .trim()
  .replace(/\/+$/, '');

const AUTHENTIK_CLIENT_ID = (
  (import.meta.env.VITE_AUTHENTIK_CLIENT_ID as string | undefined) || ''
).trim();

function getRedirectUri(): string {
  // Dùng root URL (/) để Tauri WebView2 (http://tauri.localhost/) luôn load index.html, không bị 404 như /auth/callback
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

async function generateCodeChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return base64UrlEncode(digest);
}

/**
 * Bước 1: Chuyển hướng sang cổng đăng nhập Authentik OAuth2 / OIDC với PKCE (S256)
 */
export async function startAuthentikLogin(): Promise<void> {
  if (!isAuthentikConfigured()) {
    throw new Error(
      'Chưa cấu hình VITE_AUTHENTIK_BASE_URL và VITE_AUTHENTIK_CLIENT_ID trong file tauri-app/.env'
    );
  }

  const verifier = generateRandomString(48);
  const challenge = await generateCodeChallenge(verifier);
  const state = generateRandomString(24);

  localStorage.setItem(PKCE_VERIFIER_KEY, verifier);
  localStorage.setItem(OAUTH_STATE_KEY, state);

  const params = new URLSearchParams({
    client_id: AUTHENTIK_CLIENT_ID,
    redirect_uri: getRedirectUri(),
    response_type: 'code',
    scope: 'openid profile email',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });

  window.location.href = `${AUTHENTIK_BASE_URL}/application/o/authorize/?${params.toString()}`;
}

/**
 * Bước 2: Xử lý OAuth2 callback (?code=...&state=...) -> Đổi lấy Token -> Lấy UserInfo từ Authentik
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

    // Dọn URL sạch sẽ sau khi đọc code
    window.history.replaceState({}, document.title, '/');
    localStorage.removeItem(OAUTH_STATE_KEY);
    localStorage.removeItem(PKCE_VERIFIER_KEY);

    if (!verifier || (expectedState && state !== expectedState)) {
      throw new Error('Phiên xác thực OAuth2 không hợp lệ hoặc đã hết hạn (state mismatch).');
    }

    const tokenRes = await fetch(`${AUTHENTIK_BASE_URL}/application/o/token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: AUTHENTIK_CLIENT_ID,
        redirect_uri: getRedirectUri(),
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
  })();

  try {
    return await inflightCallbackPromise;
  } finally {
    inflightCallbackPromise = null;
  }
}
