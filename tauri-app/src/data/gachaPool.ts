import { CoTrung, Faction, GachaReward, LinhThu, PlayerProfile, Rarity } from '../types';
import {
  rollInitialAptitude,
  getAptitudeDisplayName,
  createInitialStoryState,
} from './storyEngine';

export function createEmptyProfile(username: string, faction: Faction): PlayerProfile {
  const aptitudeTier = rollInitialAptitude();
  return {
    id: crypto.randomUUID(),
    username,
    faction,
    avatar_id: faction === 'NguThu' ? 'thanh-y-tien-tu' : 'hac-y-co-su',
    aptitude_tier: aptitudeTier,
    linh_can: getAptitudeDisplayName(faction, aptitudeTier),
    story: createInitialStoryState(),
    nguthu_realm: { LuyenKhi: 1 },
    cosu_realm: { NhatChuyen: 'SoGiai' },
    tu_vi_exp: 0,
    tu_vi_max: 100,
    active_pets: [],
    active_gus: [],
    pet_storage: [],
    gu_storage: [],
    inventory: {
      linh_thach: 300,
      nguyen_thach: 300,
      food_nguyet_lan: 4,
      food_thanh_truc: 3,
      food_hac_tru: 3,
      food_bach_hoa: 2,
      food_hoang_kim: 1,
      food_lac_phach: 1,
      food_thien_nien_doc: 2,
      truc_co_dan: 0,
      kim_dan_dan: 0,
    },
    total_focus_minutes: 0,
    current_streak_days: 1,
    focus_sessions_completed: 0,
    elo_rating: 1000,
    win_count: 0,
    loss_count: 0,
  };
}

interface PetTemplate {
  name: string;
  species: string;
  element: LinhThu['element'];
  rarity: Rarity;
  avatar: string;
  hp: number;
  atk: number;
  def: number;
  spd: number;
  skill_name: string;
  skill_description: string;
}

export const PET_POOL: PetTemplate[] = [
  // ==================== 6 SSR — THẦN THÚ CỔ ĐẠI ====================
  {
    name: 'Chu Tước Thánh Điểu',
    species: 'Chu Tước',
    element: 'Hoa',
    rarity: 'SSR',
    avatar: '🦅',
    hp: 195,
    atk: 60,
    def: 26,
    spd: 40,
    skill_name: 'Niết Bàn Phần Thiên',
    skill_description: 'Hỏa diễm thánh khiết thiêu rụi toàn bộ tâm ma',
  },
  {
    name: 'Thái Cổ Thanh Long',
    species: 'Thanh Long',
    element: 'Loi',
    rarity: 'SSR',
    avatar: '🐉',
    hp: 225,
    atk: 54,
    def: 36,
    spd: 34,
    skill_name: 'Cửu Thiên Lôi Kiếp',
    skill_description: 'Triệu hồi thiên lôi trấn áp đối thủ',
  },
  {
    name: 'Cửu Vĩ Thiên Hồ',
    species: 'Thiên Hồ',
    element: 'Phong',
    rarity: 'SSR',
    avatar: '🦊',
    hp: 180,
    atk: 64,
    def: 22,
    spd: 46,
    skill_name: 'Huyễn Mộng Khuynh Thành',
    skill_description: 'Tạo ảo ảnh tăng tỉ lệ bạo kích cực đại',
  },
  {
    name: 'Hỏa Kỳ Lân Thánh Thú',
    species: 'Kỳ Lân',
    element: 'Hoa',
    rarity: 'SSR',
    avatar: '🦄',
    hp: 240,
    atk: 56,
    def: 40,
    spd: 30,
    skill_name: 'Thụy Thú Phần Nguyên',
    skill_description: 'Phóng thích thánh hỏa vừa công phá vừa hộ thể',
  },
  {
    name: 'Kim Sí Đại Bằng Vương',
    species: 'Đại Bằng',
    element: 'Kim',
    rarity: 'SSR',
    avatar: '🦅',
    hp: 185,
    atk: 66,
    def: 24,
    spd: 50,
    skill_name: 'Phá Không Kim Vũ',
    skill_description: 'Tốc độ cực hạn xuyên thủng mọi phòng ngự',
  },
  {
    name: 'Thái Huyền Ứng Long',
    species: 'Ứng Long',
    element: 'Loi',
    rarity: 'SSR',
    avatar: '🐉',
    hp: 215,
    atk: 58,
    def: 34,
    spd: 38,
    skill_name: 'Tử Tiêu Thần Lôi',
    skill_description: 'Gọi sấm tím diệt trừ tà niệm trên chiến trường',
  },

  // ==================== 6 SR — LINH THÚ THƯỢNG PHẨM ====================
  {
    name: 'Băng Tinh Huyền Quy',
    species: 'Huyền Quy',
    element: 'Thuy',
    rarity: 'SR',
    avatar: '🐢',
    hp: 215,
    atk: 30,
    def: 44,
    spd: 14,
    skill_name: 'Huyền Băng Bất Diệt',
    skill_description: 'Tạo giáp băng hấp thụ lượng lớn sát thương',
  },
  {
    name: 'Bạch Hổ U Minh',
    species: 'Bạch Hổ',
    element: 'Kim',
    rarity: 'SR',
    avatar: '🐯',
    hp: 165,
    atk: 48,
    def: 24,
    spd: 36,
    skill_name: 'Canh Kim Sát Trảo',
    skill_description: 'Cào xé xuyên phá giáp phòng ngự đối phương',
  },
  {
    name: 'Lôi Điện Linh Miêu',
    species: 'Linh Miêu',
    element: 'Loi',
    rarity: 'SR',
    avatar: '🐱',
    hp: 140,
    atk: 46,
    def: 18,
    spd: 42,
    skill_name: 'Tật Phong Lôi Ảnh',
    skill_description: 'Ra đòn trước tiên với tốc độ tia chớp',
  },
  {
    name: 'Băng Loan Tiên Điểu',
    species: 'Thanh Loan',
    element: 'Thuy',
    rarity: 'SR',
    avatar: '🕊️',
    hp: 160,
    atk: 42,
    def: 26,
    spd: 35,
    skill_name: 'Hàn Sương Vũ Điệp',
    skill_description: 'Thổi luồng gió tuyết làm chậm kẻ địch',
  },
  {
    name: 'Xích Giao Huyết Long',
    species: 'Xích Giao',
    element: 'Hoa',
    rarity: 'SR',
    avatar: '🐲',
    hp: 185,
    atk: 47,
    def: 28,
    spd: 26,
    skill_name: 'Giao Long Phun Viêm',
    skill_description: 'Cuộn sóng lửa thiêu đốt liên tục',
  },
  {
    name: 'U Minh Thương Lang',
    species: 'Thương Lang',
    element: 'Phong',
    rarity: 'SR',
    avatar: '🐺',
    hp: 155,
    atk: 49,
    def: 20,
    spd: 38,
    skill_name: 'Nguyệt Hạ Lang Hào',
    skill_description: 'Hú vang tăng công kích bạo phát trong 2 hiệp',
  },

  // ==================== 6 R — LINH THÚ KHỞI ĐẦU ====================
  {
    name: 'Tiểu Hỏa Hồ',
    species: 'Hỏa Hồ',
    element: 'Hoa',
    rarity: 'R',
    avatar: '🦊',
    hp: 125,
    atk: 36,
    def: 16,
    spd: 26,
    skill_name: 'Liệt Hỏa Liêu Nguyên',
    skill_description: 'Phun hỏa diễm gây sát thương thiêu đốt',
  },
  {
    name: 'Mộc Linh Lộc',
    species: 'Linh Lộc',
    element: 'Moc',
    rarity: 'R',
    avatar: '🦌',
    hp: 148,
    atk: 28,
    def: 22,
    spd: 25,
    skill_name: 'Sinh Cơ Bồi Dưỡng',
    skill_description: 'Hấp thụ linh khí thảo mộc hồi phục bản thân',
  },
  {
    name: 'Thiết Giáp Sơn Hùng',
    species: 'Sơn Hùng',
    element: 'Tho',
    rarity: 'R',
    avatar: '🐻',
    hp: 170,
    atk: 30,
    def: 30,
    spd: 12,
    skill_name: 'Địa Chấn Liệt Phá',
    skill_description: 'Giậm đất gây chấn động mạnh',
  },
  {
    name: 'Tuyết Hồ Linh Nhi',
    species: 'Tuyết Hồ',
    element: 'Thuy',
    rarity: 'R',
    avatar: '🦊',
    hp: 120,
    atk: 34,
    def: 18,
    spd: 30,
    skill_name: 'Băng Hoa Phi Vũ',
    skill_description: 'Bắn ra các mũi băng tinh chuẩn xác',
  },
  {
    name: 'Hắc Lôi Tiểu Báo',
    species: 'Lôi Báo',
    element: 'Loi',
    rarity: 'R',
    avatar: '🐆',
    hp: 118,
    atk: 38,
    def: 14,
    spd: 34,
    skill_name: 'Lôi Thiểm Tập Kích',
    skill_description: 'Đột kích nhanh như chớp',
  },
  {
    name: 'Bá Hạ Thạch Quy',
    species: 'Thạch Quy',
    element: 'Tho',
    rarity: 'R',
    avatar: '🐢',
    hp: 180,
    atk: 22,
    def: 34,
    spd: 10,
    skill_name: 'Nham Thạch Hộ Thân',
    skill_description: 'Hóa giáp đá giảm sát thương nhận vào',
  },
];

interface GuTemplate {
  name: string;
  chuyen: number;
  role: CoTrung['role'];
  rarity: Rarity;
  avatar: string;
  hp_bonus: number;
  atk_bonus: number;
  def_bonus: number;
  spd_bonus: number;
  skill_name: string;
  skill_description: string;
  favorite_food: CoTrung['favorite_food'];
  food_needed: number;
}

export const GU_POOL: GuTemplate[] = [
  // ==================== 5 SSR — CỔ TRÙNG TRUYỀN KỲ / TIÊN CỔ PHÔI ====================
  {
    name: 'Xuân Thu Thiền (Tàn Ảnh)',
    chuyen: 3,
    role: 'HoTro',
    rarity: 'SSR',
    avatar: '🦗',
    hp_bonus: 125,
    atk_bonus: 56,
    def_bonus: 36,
    spd_bonus: 32,
    skill_name: 'Quang Âm Nghịch Chuyển',
    skill_description: 'Điều khiển dòng chảy thời gian, khuếch đại toàn bộ sát chiêu',
    favorite_food: 'LacPhachThuy',
    food_needed: 4,
  },
  {
    name: 'Toàn Lực Dĩ Phó Cổ',
    chuyen: 3,
    role: 'TanCong',
    rarity: 'SSR',
    avatar: '🪲',
    hp_bonus: 95,
    atk_bonus: 70,
    def_bonus: 25,
    spd_bonus: 22,
    skill_name: 'Thú Hư Ảnh Bạo Phát',
    skill_description: 'Phóng thích hư ảnh mãnh thú gây sát thương bạo kích khổng lồ',
    favorite_food: 'HoangKimDiep',
    food_needed: 4,
  },
  {
    name: 'Băng Phách Tiên Cốt Cổ',
    chuyen: 3,
    role: 'PhongThu',
    rarity: 'SSR',
    avatar: '❄️',
    hp_bonus: 155,
    atk_bonus: 42,
    def_bonus: 60,
    spd_bonus: 18,
    skill_name: 'Bắc Minh Băng Phong',
    skill_description: 'Đóng băng sát thương địch và phản đòn hàn khí',
    favorite_food: 'LacPhachThuy',
    food_needed: 4,
  },
  {
    name: 'Hồng Liên Huyết Lệ Cổ',
    chuyen: 3,
    role: 'DocSat',
    rarity: 'SSR',
    avatar: '🩸',
    hp_bonus: 110,
    atk_bonus: 66,
    def_bonus: 22,
    spd_bonus: 28,
    skill_name: 'Huyết Hải Thôn Phệ',
    skill_description: 'Hút sinh lực đối thủ chuyển hóa thành chân nguyên bản thân',
    favorite_food: 'ThienNienDoc',
    food_needed: 4,
  },
  {
    name: 'Hư Không Mộng Điệp Cổ',
    chuyen: 3,
    role: 'ThanPhap',
    rarity: 'SSR',
    avatar: '🦋',
    hp_bonus: 105,
    atk_bonus: 58,
    def_bonus: 30,
    spd_bonus: 45,
    skill_name: 'Nhập Mộng Diệt Hồn',
    skill_description: 'Xuyên qua phòng ngự đánh thẳng vào thần thức đối thủ',
    favorite_food: 'BachHoaMat',
    food_needed: 4,
  },

  // ==================== 6 SR — CỔ TRÙNG THƯỢNG PHẨM ====================
  {
    name: 'Nguyệt Mang Cổ',
    chuyen: 2,
    role: 'TanCong',
    rarity: 'SR',
    avatar: '🌙',
    hp_bonus: 55,
    atk_bonus: 46,
    def_bonus: 12,
    spd_bonus: 18,
    skill_name: 'Nguyệt Nhận Phá Giáp',
    skill_description: 'Chém ra lưỡi trăng khuyết xuyên thấu phòng ngự',
    favorite_food: 'NguyetLanDiep',
    food_needed: 3,
  },
  {
    name: 'Tửu Trùng (Thượng Phẩm)',
    chuyen: 2,
    role: 'HoTro',
    rarity: 'SR',
    avatar: '🍶',
    hp_bonus: 72,
    atk_bonus: 34,
    def_bonus: 22,
    spd_bonus: 14,
    skill_name: 'Đề Thuần Chân Nguyên',
    skill_description: 'Tinh lọc chân nguyên tăng 30% uy lực công kích',
    favorite_food: 'ThanhTrucTuu',
    food_needed: 3,
  },
  {
    name: 'Bích Độc Xà Cổ',
    chuyen: 2,
    role: 'DocSat',
    rarity: 'SR',
    avatar: '🐍',
    hp_bonus: 60,
    atk_bonus: 44,
    def_bonus: 14,
    spd_bonus: 22,
    skill_name: 'Vạn Độc Thực Tâm',
    skill_description: 'Gây trúng độc rút máu liên tục qua từng hiệp',
    favorite_food: 'ThienNienDoc',
    food_needed: 3,
  },
  {
    name: 'Bạch Cốt Thuẫn Cổ',
    chuyen: 2,
    role: 'PhongThu',
    rarity: 'SR',
    avatar: '🦴',
    hp_bonus: 115,
    atk_bonus: 14,
    def_bonus: 44,
    spd_bonus: 6,
    skill_name: 'Cốt Giáp Bất Phá',
    skill_description: 'Dựng khiên xương trắng chặn đòn bạo kích',
    favorite_food: 'HacTruNhuc',
    food_needed: 3,
  },
  {
    name: 'Ám Ảnh Độn Cổ',
    chuyen: 2,
    role: 'ThanPhap',
    rarity: 'SR',
    avatar: '🌑',
    hp_bonus: 50,
    atk_bonus: 40,
    def_bonus: 15,
    spd_bonus: 34,
    skill_name: 'Ảnh Bộ Ám Sát',
    skill_description: 'Ẩn vào bóng tối tung đòn chí mạng',
    favorite_food: 'NguyetLanDiep',
    food_needed: 3,
  },
  {
    name: 'Thanh Liên Hồi Xuân Cổ',
    chuyen: 2,
    role: 'TriLieu',
    rarity: 'SR',
    avatar: '🪷',
    hp_bonus: 95,
    atk_bonus: 20,
    def_bonus: 26,
    spd_bonus: 16,
    skill_name: 'Thanh Liên Dưỡng Hồn',
    skill_description: 'Hồi phục lượng lớn sinh lực và giải độc',
    favorite_food: 'BachHoaMat',
    food_needed: 3,
  },

  // ==================== 5 R — PHÀM CỔ KHỞI ĐẦU ====================
  {
    name: 'Nguyệt Quang Cổ',
    chuyen: 1,
    role: 'TanCong',
    rarity: 'R',
    avatar: '✨',
    hp_bonus: 35,
    atk_bonus: 28,
    def_bonus: 8,
    spd_bonus: 12,
    skill_name: 'Nguyệt Quang Trảm',
    skill_description: 'Phóng lưỡi đao ánh trăng cơ bản',
    favorite_food: 'NguyetLanDiep',
    food_needed: 3,
  },
  {
    name: 'Thiết Bì Cổ',
    chuyen: 1,
    role: 'PhongThu',
    rarity: 'R',
    avatar: '🛡️',
    hp_bonus: 85,
    atk_bonus: 8,
    def_bonus: 30,
    spd_bonus: 2,
    skill_name: 'Thiết Giáp Thân',
    skill_description: 'Cứng hóa làn da giảm sát thương nhận vào',
    favorite_food: 'HacTruNhuc',
    food_needed: 3,
  },
  {
    name: 'Hoa Ngọc Cổ',
    chuyen: 1,
    role: 'TriLieu',
    rarity: 'R',
    avatar: '🌺',
    hp_bonus: 65,
    atk_bonus: 14,
    def_bonus: 16,
    spd_bonus: 10,
    skill_name: 'Bách Hoa Dưỡng Nguyên',
    skill_description: 'Hồi phục sinh lực nhẹ mỗi lượt',
    favorite_food: 'BachHoaMat',
    food_needed: 3,
  },
  {
    name: 'Tiểu Xà Độc Cổ',
    chuyen: 1,
    role: 'DocSat',
    rarity: 'R',
    avatar: '🐍',
    hp_bonus: 40,
    atk_bonus: 26,
    def_bonus: 6,
    spd_bonus: 14,
    skill_name: 'Độc Nha Kích',
    skill_description: 'Phun nọc độc ăn mòn giáp địch',
    favorite_food: 'ThienNienDoc',
    food_needed: 3,
  },
  {
    name: 'Cường Lực Hắc Trư Cổ',
    chuyen: 1,
    role: 'TanCong',
    rarity: 'R',
    avatar: '🐗',
    hp_bonus: 55,
    atk_bonus: 30,
    def_bonus: 12,
    spd_bonus: 8,
    skill_name: 'Nhất Trư Chi Lực',
    skill_description: 'Gia tăng sức mạnh cơ bắp tung cú đấm uy lực',
    favorite_food: 'HacTruNhuc',
    food_needed: 3,
  },
];

function instantiatePet(t: PetTemplate): LinhThu {
  return {
    id: crypto.randomUUID(),
    name: t.name,
    species: t.species,
    element: t.element,
    tier: 'AuThu',
    rarity: t.rarity,
    level: 1,
    exp: 0,
    max_exp: 100,
    hp: t.hp,
    max_hp: t.hp,
    atk: t.atk,
    def: t.def,
    spd: t.spd,
    skill_name: t.skill_name,
    skill_description: t.skill_description,
  };
}

function instantiateGu(t: GuTemplate): CoTrung {
  return {
    id: crypto.randomUUID(),
    name: t.name,
    chuyen: t.chuyen,
    role: t.role,
    rarity: t.rarity,
    hp_bonus: t.hp_bonus,
    atk_bonus: t.atk_bonus,
    def_bonus: t.def_bonus,
    spd_bonus: t.spd_bonus,
    skill_name: t.skill_name,
    skill_description: t.skill_description,
    favorite_food: t.favorite_food,
    current_food_eaten: 0,
    food_needed_for_evolution: t.food_needed,
    is_dormant: false,
  };
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildCompanionReward(faction: Faction, rarity: Rarity): GachaReward {
  if (faction === 'NguThu') {
    const candidates = PET_POOL.filter((p) => p.rarity === rarity);
    const tpl = pickRandom(candidates.length > 0 ? candidates : PET_POOL);
    const pet = instantiatePet(tpl);
    return {
      id: crypto.randomUUID(),
      rarity: tpl.rarity,
      kind: 'pet',
      name: tpl.name,
      subtitle: `Linh Thú Hệ ${tpl.element} • Công ${tpl.atk} / HP ${tpl.hp}`,
      avatar: tpl.avatar,
      pet,
    };
  } else {
    const candidates = GU_POOL.filter((g) => g.rarity === rarity);
    const tpl = pickRandom(candidates.length > 0 ? candidates : GU_POOL);
    const gu = instantiateGu(tpl);
    return {
      id: crypto.randomUUID(),
      rarity: tpl.rarity,
      kind: 'gu',
      name: tpl.name,
      subtitle: `Chuyển ${tpl.chuyen} • ${tpl.skill_name}`,
      avatar: tpl.avatar,
      gu,
    };
  }
}

export function rollStarterCompanion(faction: Faction): GachaReward {
  const r = Math.random();
  const rarity: Rarity = r < 0.3 ? 'SSR' : r < 0.8 ? 'SR' : 'R';
  return buildCompanionReward(faction, rarity);
}

export function rollBanner(
  faction: Faction,
  count: number,
  currentPity: number
): { rewards: GachaReward[]; newPity: number } {
  const rewards: GachaReward[] = [];
  let pity = currentPity;
  let hasSrOrHigher = false;

  for (let i = 0; i < count; i++) {
    pity += 1;
    let rarity: Rarity;

    if (pity >= 30) {
      rarity = 'SSR';
      pity = 0;
    } else if (count === 10 && i === 9 && !hasSrOrHigher) {
      rarity = Math.random() < 0.15 ? 'SSR' : 'SR';
      if (rarity === 'SSR') pity = 0;
    } else {
      const roll = Math.random();
      if (roll < 0.06) {
        rarity = 'SSR';
        pity = 0;
      } else if (roll < 0.30) {
        rarity = 'SR';
      } else {
        rarity = 'R';
      }
    }

    if (rarity === 'SR' || rarity === 'SSR') {
      hasSrOrHigher = true;
    }

    if (rarity === 'R' && Math.random() < 0.45) {
      const resourceOptions: Array<Omit<GachaReward, 'id'>> = [
        {
          rarity: 'R',
          kind: 'resource',
          name: 'Túi Nguyệt Lan Diệp x3',
          subtitle: 'Thức ăn yêu thích của Nguyệt Quang Cổ',
          avatar: '🍃',
          resourceBonus: { foodKey: 'food_nguyet_lan', foodAmount: 3 },
        },
        {
          rarity: 'R',
          kind: 'resource',
          name: 'Bình Thanh Trúc Tửu x3',
          subtitle: 'Thức ăn yêu thích của Tửu Trùng',
          avatar: '🍶',
          resourceBonus: { foodKey: 'food_thanh_truc', foodAmount: 3 },
        },
        {
          rarity: 'R',
          kind: 'resource',
          name: 'Hắc Trư Nhục Thượng Hạng x3',
          subtitle: 'Thức ăn yêu thích của Thiết Bì Cổ',
          avatar: '🥩',
          resourceBonus: { foodKey: 'food_hac_tru', foodAmount: 3 },
        },
        {
          rarity: 'R',
          kind: 'resource',
          name: 'Túi Linh Thạch Hạ Phẩm',
          subtitle: 'Hoàn trả +60 Linh Thạch & Nguyên Thạch',
          avatar: '💎',
          resourceBonus: { linh_thach: 60, nguyen_thach: 60 },
        },
      ];
      const res = pickRandom(resourceOptions);
      rewards.push({ id: crypto.randomUUID(), ...res });
    } else {
      rewards.push(buildCompanionReward(faction, rarity));
    }
  }

  return { rewards, newPity: pity };
}

export function rollGuaranteedSSR(faction: Faction): GachaReward {
  return buildCompanionReward(faction, 'SSR');
}
