export type Faction = 'NguThu' | 'CoSu';

export type ElementType = 'Kim' | 'Moc' | 'Thuy' | 'Hoa' | 'Tho' | 'Loi' | 'Phong' | 'Doc';

export type PetTier = 'AuThu' | 'ThieuNien' | 'TruongThanh' | 'HoaHinh';

export type GuRole = 'TanCong' | 'PhongThu' | 'ThanPhap' | 'TriLieu' | 'DocSat' | 'HoTro';

export type Rarity = 'R' | 'SR' | 'SSR' | 'UR' | 'LR';

export type AptitudeTier = 'PhePham' | 'HaPham' | 'TrungPham' | 'ThuongPham' | 'CucPham' | 'ThienDao';

export type StoryPath = 'chinh' | 'ma' | 'ky';

export interface StoryLogEntry {
  id: string;
  chapter: number;
  title: string;
  choiceText: string;
  outcome: string;
  alignment: StoryPath;
}

export interface StoryState {
  dao_tam: number;
  ma_tinh: number;
  co_duyen: number;
  destiny_points: number; // 0 -> 100 Hội Tụ Điểm dẫn đến Đại Kết Cục
  chapters_completed: number;
  locked_path?: StoryPath | null;                      // Nhánh đã chọn hoặc nhánh chủ đạo
  path_history?: Record<number, StoryPath>;            // Lịch sử nhánh đã chọn tại từng ải (1 -> 10)
  completed_paths?: StoryPath[];                       // Các nhánh đã từng phá đảo qua các kiếp
  chronicle: StoryLogEntry[];
  unlocked_ending?: string | null;
  stage_stars?: Record<number, number>;              // stageNum -> 1 | 2 | 3 sao cao nhất đạt được
  stage_star_rewards_claimed?: Record<string, boolean>; // `${stageNum}-1`, `${stageNum}-2`, `${stageNum}-3`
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
  lore?: string;
  evolution_stage?: 0 | 1 | 2; // 0: Nguyên Bản, 1: Bậc 2 Giác Tỉnh, 2: Bậc 3 Thần Hóa
  quality_plus?: number;       // 0..3: "", "+", "++", "+++" (Hợp nhất bản sao tăng phẩm chất!)
  is_special_reincarnated?: boolean;
  special_class_label?: string;
  reincarnated_origin?: Faction;
}

export interface CoTrung {
  id: string;
  name: string;
  chuyen: number;
  sub_stage?: number;          // 0: Sơ Giai, 1: Trung Giai, 2: Cao Giai, 3: Đỉnh Phong, 4: Đại Viên Mãn
  role: GuRole;
  rarity?: Rarity;
  quality_plus?: number;       // 0..3: "", "+", "++", "+++" (Hợp nhất bản sao tăng phẩm chất!)
  hp_bonus: number;
  atk_bonus: number;
  def_bonus: number;
  spd_bonus: number;
  skill_name: string;
  skill_description: string;
  lore?: string;
  favorite_food: GuFavoriteFood;
  current_food_eaten: number;
  food_needed_for_evolution: number;
  exp?: number;                // Kinh nghiệm hiện tại của Cổ Trùng (đổi từ đếm thức ăn -> EXP!)
  max_exp?: number;            // Kinh nghiệm cần để lên Tiểu Giai / Chuyển kế tiếp
  is_dormant: boolean;
  evolution_stage?: 0 | 1 | 2; // 0: Nguyên Bản, 1: Bậc 2 Cổ Vương, 2: Bậc 3 Tiên Cổ
  level_schema_version?: number; // 3 = Chuẩn hóa 5 tiểu giai + Hệ thống EXP Cổ Trùng
  is_special_reincarnated?: boolean;
  special_class_label?: string;
  reincarnated_origin?: Faction;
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
  aptitude_progress?: number; // Tiến độ điểm Tẩy Tủy tích lũy cho bậc tư chất hiện tại (F->D: 1, D->C: 10, C->B: 100, B->A: 1000, A->S: 1000)
  story?: StoryState;
  nguthu_realm: any;
  cosu_realm: any;
  tu_vi_exp: number;
  tu_vi_max: number;
  active_pets: LinhThu[];
  active_gus: CoTrung[];
  assist_pet?: LinhThu | null;
  assist_gu?: CoTrung | null;
  pet_storage?: LinhThu[];
  gu_storage?: CoTrung[];
  inventory: Inventory;
  total_focus_minutes: number;
  current_streak_days: number;
  focus_sessions_completed: number;
  elo_rating: number;
  win_count: number;
  loss_count: number;
  avatar_frame?: 'jade' | 'gold' | 'violet' | 'celestial';
  daily_focus_log?: Record<string, number>;
  daily_quests_date?: string;
  daily_quests_claimed?: string[];
  daily_sessions_today?: number;
  daily_wins_today?: number;
  world_boss_damage?: number;
  world_boss_claimed_milestones?: number[];
  free_gacha_tickets?: number;
  newbie_checkin_days?: number;        // 0..7 (1 lần duy nhất khi lập tài khoản)
  newbie_checkin_last_date?: string;   // YYYY-MM-DD
  monthly_checkin_month?: string;      // YYYY-MM
  monthly_checkin_days?: number;       // 0..28
  monthly_checkin_last_date?: string;  // YYYY-MM-DD
  breakthrough_items?: Record<string, number>;
  server_id?: string;                  // e.g. 'S1', 'S2', 'S3'
  friends?: string[];                  // Danh sách player_id / username đạo hữu cùng server
  pet_food_bag?: {
    linh_thu_dan: number;   // 💊 Sơ Cấp: Linh Thú Đan (+65 EXP)
    chu_qua: number;        // 🍑 Trung Cấp: Chu Quả Ngàn Năm (+140 EXP)
    huyet_nhuc: number;     // 🍖 Cao Cấp: Yêu Vương Huyết Nhục (+280 EXP)
  };
  gu_food_tier_bag?: Partial<Record<GuFavoriteFood, { trung: number; cao: number }>>; // Thức ăn Cổ Trùng cấp Trung & Cao (Sơ Cấp dùng inventory.food_*)
  stamina?: number;                    // Thể lực hiện tại
  stamina_updated_at?: number;         // Timestamp (ms) lần cập nhật hồi thể lực gần nhất
  unlocked_collection?: string[];      // Danh sách tên gốc Linh Thú / Cổ Trùng đã từng sở hữu (đồ giám vĩnh viễn)
  collection_rewards_claimed?: Record<string, boolean>; // Quà mở khóa lần đầu từng con
  collection_milestones_claimed?: Record<number, boolean>; // Quà mốc sưu tầm (5 / 12 / 20 / 29)
  squad_presets?: Record<number, string[]>; // Lưu sẵn 3 bộ đội hình (1: Chính, 2: Phụ 2, 3: Phụ 3) theo danh sách ID
  active_squad_preset?: 1 | 2 | 3;     // Bộ đội hình đang kích hoạt
  auto_battle_date?: string;           // YYYY-MM-DD ngày tính lượt AI Tự Đánh
  auto_battle_charges?: number;        // Số lượt AI Tự Đánh còn lại trong ngày (mặc định 5/ngày, +2 mỗi phiên 25p)
  reincarnation_count?: number;        // Số lần Nghịch Chuyển Thời Không quay lại từ đầu
  last_reincarnation_companion?: string; // Tên linh thú / cổ trùng mang theo khi nghịch chuyển gần nhất
  dao_y_points?: number;               // Đạo Ý tích lũy từ Kỳ Đạo (dùng tăng tỷ lệ Độ Kiếp & danh hiệu)
  total_dao_y_earned?: number;         // Tổng Đạo Ý từng ngộ được (mở khóa danh hiệu Kỳ Đạo)
  chess_wins?: number;                 // Số ván thắng AI (Cờ Thường + Cờ Tu Tiên)
  chess_puzzles_solved?: number;       // Số Trân Lung Tàn Cục đã phá giải
  chess_date?: string;                 // YYYY-MM-DD ngày tính Kỳ Duyên Lệnh
  chess_charges?: number;              // Số Kỳ Duyên Lệnh còn lại trong ngày (mặc định 3/ngày, +2 mỗi phiên 25p)
  ur_pity?: number;                    // Bảo hiểm UR riêng (0..120)
  arena_rival_wins?: Record<string, number>;      // Số lần thắng từng đối thủ Lôi Đài (chỉ tăng ELO của đối thủ vừa thắng)
  arena_rival_cooldowns?: Record<string, number>; // Timestamp (ms) hết thời gian chờ 5p theo từng đối thủ Lôi Đài
  chess_opponent_cooldowns?: Record<string, number>; // Timestamp (ms) hết thời gian chờ 5p theo từng kỳ thủ AI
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
  server_id?: string;
  profile_snapshot?: PlayerProfile;
}
