import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Faction, LeaderboardEntry, PlayerProfile, UserAccount } from '../types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || '';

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
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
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
      username: account.username,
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

/**
 * Tải Bảng Phong Thần thật từ Supabase Cloud
 */
export async function fetchCloudLeaderboard(): Promise<LeaderboardEntry[]> {
  const sb = getSupabase();
  if (!sb) return [];

  const { data, error } = await sb
    .from('player_saves')
    .select(
      'auth_subject, username, faction, realm_name, combat_power, elo_rating, win_count, loss_count, streak_days'
    )
    .order('combat_power', { ascending: false })
    .limit(50);

  if (error || !data) return [];

  return data.map((row: any, idx: number) => ({
    rank: idx + 1,
    player_id: row.auth_subject,
    username: row.username,
    faction: row.faction as Faction,
    realm_name: row.realm_name,
    combat_power: Number(row.combat_power || 0),
    elo_rating: Number(row.elo_rating || 1000),
    win_loss: [Number(row.win_count || 0), Number(row.loss_count || 0)] as [number, number],
    streak_days: Number(row.streak_days || 1),
  }));
}
