export type Faction = 'NguThu' | 'CoSu';

export type ElementType = 'Kim' | 'Moc' | 'Thuy' | 'Hoa' | 'Tho' | 'Loi' | 'Phong' | 'Doc';

export type PetTier = 'AuThu' | 'ThieuNien' | 'TruongThanh' | 'HoaHinh';

export type GuRole = 'TanCong' | 'PhongThu' | 'ThanPhap' | 'TriLieu' | 'DocSat' | 'HoTro';

export type Rarity = 'R' | 'SR' | 'SSR';

export type AptitudeTier = 'PhePham' | 'HaPham' | 'TrungPham' | 'ThuongPham' | 'CucPham';

export interface StoryLogEntry {
  id: string;
  chapter: number;
  title: string;
  choiceText: string;
  outcome: string;
  alignment: 'chinh' | 'ma' | 'ky';
}

export interface StoryState {
  dao_tam: number;
  ma_tinh: number;
  co_duyen: number;
  destiny_points: number; // 0 -> 100 Hội Tụ Điểm dẫn đến Đại Kết Cục
  chapters_completed: number;
  chronicle: StoryLogEntry[];
  unlocked_ending?: string | null;
}

export type GuFavoriteFood =
  | 'NguyetLanDiep'
  | 'ThanhTrucTuu'
  | 'HacTruNhuc'
  | 'BachHoaMat'
  | 'HoangKimDiep'
  | 'LacPhachThuy'
  | 'ThienNienDoc';

export interface LinhThu {
  id: string;
  name: string;
  species: string;
  element: ElementType;
  tier: PetTier;
  rarity?: Rarity;
  level: number;
  exp: number;
  max_exp: number;
  hp: number;
  max_hp: number;
  atk: number;
  def: number;
  spd: number;
  skill_name: string;
  skill_description: string;
}

export interface CoTrung {
  id: string;
  name: string;
  chuyen: number;
  role: GuRole;
  rarity?: Rarity;
  hp_bonus: number;
  atk_bonus: number;
  def_bonus: number;
  spd_bonus: number;
  skill_name: string;
  skill_description: string;
  favorite_food: GuFavoriteFood;
  current_food_eaten: number;
  food_needed_for_evolution: number;
  is_dormant: boolean;
}

export interface Inventory {
  linh_thach: number;
  nguyen_thach: number;
  food_nguyet_lan: number;
  food_thanh_truc: number;
  food_hac_tru: number;
  food_bach_hoa: number;
  food_hoang_kim: number;
  food_lac_phach: number;
  food_thien_nien_doc: number;
  truc_co_dan: number;
  kim_dan_dan: number;
}

export interface PlayerProfile {
  id: string;
  username: string;
  faction: Faction;
  avatar_id?: string;
  linh_can?: string;
  aptitude_tier?: AptitudeTier;
  story?: StoryState;
  nguthu_realm: any;
  cosu_realm: any;
  tu_vi_exp: number;
  tu_vi_max: number;
  active_pets: LinhThu[];
  active_gus: CoTrung[];
  pet_storage?: LinhThu[];
  gu_storage?: CoTrung[];
  inventory: Inventory;
  total_focus_minutes: number;
  current_streak_days: number;
  focus_sessions_completed: number;
  elo_rating: number;
  win_count: number;
  loss_count: number;
}

export interface GachaReward {
  id: string;
  rarity: Rarity;
  kind: 'pet' | 'gu' | 'resource';
  name: string;
  subtitle: string;
  avatar: string;
  pet?: LinhThu;
  gu?: CoTrung;
  resourceBonus?: {
    linh_thach?: number;
    nguyen_thach?: number;
    foodKey?: keyof Inventory;
    foodAmount?: number;
  };
}

export interface UserAccount {
  username: string;
  password: string; // Stored locally for offline accounts; empty for OAuth2 Authentik accounts
  authSubject?: string; // Authentik OIDC 'sub' or local key
  authProvider?: 'local' | 'authentik';
  onboardingStep: 'role' | 'starter_gacha' | 'done';
  profile: PlayerProfile;
  gachaPity: number;
}

export type AiFocusStatus = 'NhapDinh' | 'TamThanBatDinh' | 'TamMaXamNhap' | 'LyKhaiViTri';

export interface CombatLogEntry {
  round: number;
  attacker_name: string;
  defender_name: string;
  action_name: string;
  damage: number;
  is_crit: boolean;
  description: string;
  defender_hp_remaining: number;
}

export interface CombatResult {
  winner_id: string;
  winner_name: string;
  total_rounds: number;
  logs: CombatLogEntry[];
  p1_combat_power: number;
  p2_combat_power: number;
  elo_change: number;
}

export interface LeaderboardEntry {
  rank: number;
  player_id: string;
  username: string;
  faction: Faction;
  realm_name: string;
  combat_power: number;
  elo_rating: number;
  win_loss: [number, number];
  streak_days: number;
}
