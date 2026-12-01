import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { invoke } from '@tauri-apps/api/core';
import { Faction, LeaderboardEntry, PlayerProfile, UserAccount } from '../types';
import { getServerCode } from '../utils/authStorage';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';
const DESKTOP_CALLBACK_URL = 'http://127.0.0.1:42891/callback';

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

let client: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return (
    Boolean(supabaseUrl) &&
    Boolean(supabaseAnonKey) &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')
  );
}

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: true,
        persistSession: true,
      },
    });
  }
  return client;
}

export interface SupabaseAuthUser {
  id: string;
  email?: string;
  displayName: string;
}

function mapSupabaseUser(user: User): SupabaseAuthUser {
  const metaName =
    (user.user_metadata?.username as string | undefined) ||
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined);
  const emailPrefix = user.email ? user.email.split('@')[0] : 'Đạo Hữu';
  return {
    id: user.id,
    email: user.email,
    displayName: (metaName || emailPrefix).trim(),
  };
}

/**
 * Đăng nhập Google / Gmail qua Supabase Auth (chạy Cloud 24/7, không cần Docker)
 */
export async function supabaseSignInWithGoogle(): Promise<SupabaseAuthUser | null> {
  const sb = getSupabase();
  if (!sb) throw new Error('Chưa cấu hình Supabase trong tauri-app/.env');

  if (isTauriRuntime()) {
    const { data, error } = await sb.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: DESKTOP_CALLBACK_URL,
        skipBrowserRedirect: true,
      },
    });
    if (error || !data?.url) {
      throw new Error(error?.message || 'Không thể tạo liên kết đăng nhập Google trên Supabase.');
    }

    const callbackPath = await invoke<string>('authentik_desktop_oauth', { authUrl: data.url });
    const parsed = new URL(`http://127.0.0.1:42891${callbackPath}`);
    const oauthErr = parsed.searchParams.get('error_description') || parsed.searchParams.get('error');
    if (oauthErr) throw new Error(`Supabase Google Auth lỗi: ${oauthErr}`);

    const code = parsed.searchParams.get('code');
    if (!code) {
      throw new Error('Không nhận được mã xác thực từ Google/Supabase.');
    }

    const { data: sessData, error: exErr } = await sb.auth.exchangeCodeForSession(code);
    if (exErr || !sessData?.user) {
      throw new Error(exErr?.message || 'Không thể đổi mã phiên đăng nhập Supabase.');
    }
    return mapSupabaseUser(sessData.user);
  }

  // Web mode
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/` },
  });
  if (error) throw new Error(error.message);
  return null;
}

/**
 * Kiểm tra xem có phiên Supabase Auth đang hoạt động sau redirect Web hay không
 */
export async function getActiveSupabaseAuthUser(): Promise<SupabaseAuthUser | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  return data?.user ? mapSupabaseUser(data.user) : null;
}

/**
 * Đăng nhập Email + Mật khẩu qua Supabase Auth
 */
export async function supabaseSignInWithEmail(
  email: string,
  password: string
): Promise<SupabaseAuthUser> {
  const sb = getSupabase();
  if (!sb) throw new Error('Chưa cấu hình Supabase.');

  const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
  if (error || !data.user) {
    throw new Error(error?.message || 'Email hoặc mật khẩu không đúng.');
  }
  return mapSupabaseUser(data.user);
}

/**
 * Đăng ký tài khoản mới bằng Email + Mật khẩu qua Supabase Auth
 */
export async function supabaseSignUpWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<{ user: SupabaseAuthUser | null; needsEmailConfirm: boolean }> {
  const sb = getSupabase();
  if (!sb) throw new Error('Chưa cấu hình Supabase.');

  const name = (displayName || email.split('@')[0] || 'Đạo Hữu').trim();
  const { data, error } = await sb.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { username: name } },
  });
  if (error) throw new Error(error.message);

  // Supabase trả về identities = [] (rỗng) khi email đã tồn tại từ trước (Google hoặc Email)
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error(
      'Email này đã được đăng ký trước đó! Vui lòng chuyển sang tab Đăng Nhập hoặc dùng nút Đăng Nhập Bằng Google.'
    );
  }

  if (data.user && !data.session) {
    return { user: mapSupabaseUser(data.user), needsEmailConfirm: true };
  }
  return {
    user: data.user ? mapSupabaseUser(data.user) : null,
    needsEmailConfirm: false,
  };
}

/**
 * Gửi email Quên Mật Khẩu tự động 24/7 qua Supabase Auth
 */
export async function supabaseSendPasswordReset(email: string): Promise<void> {
  const sb = getSupabase();
  if (!sb) throw new Error('Chưa cấu hình Supabase.');

  const { error } = await sb.auth.resetPasswordForEmail(email.trim());
  if (error) throw new Error(error.message);
}

export async function supabaseSignOut(): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.auth.signOut().catch(() => {});
}

export function getAuthSubjectKey(account: UserAccount): string {
  return account.authSubject || `local:${account.username.toLowerCase()}`;
}

/**
 * Đồng bộ toàn bộ hồ sơ người chơi lên bảng `player_saves` trên Supabase
 */
export async function syncAccountToSupabase(
  account: UserAccount,
  realmName: string,
  combatPower: number
): Promise<boolean> {
  const sb = getSupabase();
  if (!sb) return false;

  const authSubject = getAuthSubjectKey(account);
  const { error } = await sb.from('player_saves').upsert(
    {
      auth_subject: authSubject,
      username: account.profile.username || account.username,
      faction: account.profile.faction,
      realm_name: realmName,
      combat_power: combatPower,
      elo_rating: account.profile.elo_rating,
      win_count: account.profile.win_count,
      loss_count: account.profile.loss_count,
      streak_days: account.profile.current_streak_days,
      gacha_pity: account.gachaPity,
      onboarding_step: account.onboardingStep,
      profile_json: account.profile,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'auth_subject' }
  );

  if (error) {
    console.warn('Supabase sync error:', error.message);
    return false;
  }
  return true;
}

/**
 * Tải hồ sơ người chơi từ Supabase Cloud theo auth_subject (Authentik sub hoặc local key)
 */
export async function loadAccountFromSupabase(authSubject: string): Promise<UserAccount | null> {
  const sb = getSupabase();
  if (!sb) return null;

  const { data, error } = await sb
    .from('player_saves')
    .select('*')
    .eq('auth_subject', authSubject)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    username: data.username as string,
    password: '',
    authSubject: data.auth_subject as string,
    authProvider: String(data.auth_subject).startsWith('local:') ? 'local' : 'authentik',
    onboardingStep: (data.onboarding_step as UserAccount['onboardingStep']) || 'done',
    gachaPity: Number(data.gacha_pity || 0),
    profile: data.profile_json as PlayerProfile,
  };
}

function extractRowServerCode(authSubject: string, profileJson?: PlayerProfile | null): string {
  const suffix = authSubject.match(/::(S\d+)$/i);
  if (suffix) return suffix[1].toUpperCase();
  if (profileJson?.server_id) return profileJson.server_id.toUpperCase();
  return 'S1';
}

/**
 * Tải Bảng Phong Thần & danh sách người chơi CÙNG SERVER từ Supabase Cloud
 */
export async function fetchCloudLeaderboard(serverName?: string): Promise<LeaderboardEntry[]> {
  const sb = getSupabase();
  if (!sb) return [];

  const { data, error } = await sb
    .from('player_saves')
    .select(
      'auth_subject, username, faction, realm_name, combat_power, elo_rating, win_count, loss_count, streak_days, profile_json'
    )
    .order('combat_power', { ascending: false })
    .limit(100);

  if (error || !data) return [];

  const targetCode = serverName ? getServerCode(serverName) : null;

  const filtered = data.filter((row: any) => {
    if (!targetCode) return true;
    return extractRowServerCode(String(row.auth_subject || ''), row.profile_json) === targetCode;
  });

  return filtered.map((row: any, idx: number) => ({
    rank: idx + 1,
    player_id: row.auth_subject,
    username: row.username,
    faction: row.faction as Faction,
    realm_name: row.realm_name,
    combat_power: Number(row.combat_power || 0),
    elo_rating: Number(row.elo_rating || 1000),
    win_loss: [Number(row.win_count || 0), Number(row.loss_count || 0)] as [number, number],
    streak_days: Number(row.streak_days || 1),
    server_id: extractRowServerCode(String(row.auth_subject || ''), row.profile_json),
    profile_snapshot: row.profile_json as PlayerProfile | undefined,
  }));
}
