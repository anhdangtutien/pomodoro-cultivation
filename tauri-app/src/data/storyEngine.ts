import { AptitudeTier, Faction, PlayerProfile, StoryState } from '../types';

export interface AptitudeMeta {
  tier: AptitudeTier;
  nguthuName: string;
  cosuName: string;
  multiplier: number;
  colorClass: string;
  badgeClass: string;
  description: string;
}

export const APTITUDE_TABLE: Record<AptitudeTier, AptitudeMeta> = {
  PhePham: {
    tier: 'PhePham',
    nguthuName: 'Phế Linh Căn (Ngũ Hành Tạp Căn)',
    cosuName: 'Đinh Đẳng Tư Chất (38% Nguyên Hải)',
    multiplier: 0.55,
    colorClass: 'text-slate-400',
    badgeClass: 'bg-slate-800 text-slate-300 border-slate-600',
    description:
      'Linh khí tiêu tán cực nhanh (0.55x Tu Vi). Cần dùng Tẩy Tủy Đan hoặc Cấm Thuật Ma Đạo để nghịch thiên cải mệnh!',
  },
  HaPham: {
    tier: 'HaPham',
    nguthuName: 'Hạ Phẩm Tứ Linh Căn',
    cosuName: 'Bính Đẳng Tư Chất (56% Nguyên Hải)',
    multiplier: 0.85,
    colorClass: 'text-emerald-300',
    badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-700',
    description:
      'Tư chất bình phàm (0.85x Tu Vi). Chỉ có cần cù bế quan hoặc đoạt tạo hóa mới vượt lên kẻ khác.',
  },
  TrungPham: {
    tier: 'TrungPham',
    nguthuName: 'Trung Phẩm Song Linh Căn',
    cosuName: 'Ất Đẳng Tư Chất (76% Nguyên Hải)',
    multiplier: 1.15,
    colorClass: 'text-cyan-300',
    badgeClass: 'bg-cyan-950 text-cyan-300 border-cyan-700',
    description: 'Tư chất khá tốt (1.15x Tu Vi), đủ tư cách trở thành đệ tử nội môn tinh anh.',
  },
  ThuongPham: {
    tier: 'ThuongPham',
    nguthuName: 'Địa Linh Căn Thượng Phẩm',
    cosuName: 'Giáp Đẳng Tư Chất (92% Nguyên Hải)',
    multiplier: 1.5,
    colorClass: 'text-purple-300',
    badgeClass: 'bg-purple-950 text-purple-300 border-purple-700',
    description: 'Thiên tài trăm năm có một (1.50x Tu Vi), linh khí tự động hội tụ mỗi khi bế quan!',
  },
  CucPham: {
    tier: 'CucPham',
    nguthuName: 'Thiên Linh Căn Cực Phẩm (Hỗn Độn)',
    cosuName: 'Thập Tuyệt Thể (100% Nguyên Hải)',
    multiplier: 2.0,
    colorClass: 'text-amber-300',
    badgeClass: 'bg-amber-950 text-amber-300 border-amber-500',
    description: 'Tư chất nghịch thiên (2.0x Tu Vi)! Trời sinh đạo thể, tốc độ đột phá kinh thế hãi tục!',
  },
};

const TIER_ORDER: AptitudeTier[] = ['PhePham', 'HaPham', 'TrungPham', 'ThuongPham', 'CucPham'];

export function getAptitudeMeta(tier?: AptitudeTier): AptitudeMeta {
  return APTITUDE_TABLE[tier || 'HaPham'];
}

export function getAptitudeDisplayName(faction: Faction, tier?: AptitudeTier): string {
  const meta = getAptitudeMeta(tier);
  return faction === 'NguThu' ? meta.nguthuName : meta.cosuName;
}

export function getNextAptitudeTier(tier?: AptitudeTier): AptitudeTier | null {
  const cur = tier || 'HaPham';
  const idx = TIER_ORDER.indexOf(cur);
  if (idx < 0 || idx >= TIER_ORDER.length - 1) return null;
  return TIER_ORDER[idx + 1];
}

/**
 * Random phẩm chất Linh Căn / Tư Chất lúc mới tạo nhân vật
 * 25% Phế Phẩm | 30% Hạ Phẩm | 25% Trung Phẩm | 14% Thượng Phẩm | 6% Cực Phẩm
 */
export function rollInitialAptitude(): AptitudeTier {
  const r = Math.random();
  if (r < 0.25) return 'PhePham';
  if (r < 0.55) return 'HaPham';
  if (r < 0.80) return 'TrungPham';
  if (r < 0.94) return 'ThuongPham';
  return 'CucPham';
}

export interface MaTinhPenaltyInfo {
  level: 0 | 1 | 2;
  badge: string;
  desc: string;
  atkMult: number;
  defMult: number;
  turnDrainPct: number;
  tuViPenaltyPct: number;
}

export function getMaTinhPenalty(maTinh: number): MaTinhPenaltyInfo {
  if (maTinh >= 60) {
    return {
      level: 2,
      badge: '💀 Nhập Ma Cấp 2 (Thiên Đạo Truy Sát)',
      desc: 'Chiến đấu: -25% DEF & mất 7% HP mỗi lượt (+18% ATK Cuồng Ma). Bế Quan: -20% Tu Vi thu được & phạt rời ghế x2!',
      atkMult: 1.18,
      defMult: 0.75,
      turnDrainPct: 0.07,
      tuViPenaltyPct: 0.2,
    };
  }
  if (maTinh >= 30) {
    return {
      level: 1,
      badge: '⚠️ Ma Khí Xâm Thực (Cấp 1)',
      desc: 'Chiến đấu: -15% DEF & mất 4% HP mỗi lượt (+10% ATK Ma Đạo). Bế Quan: -10% Tu Vi thu được.',
      atkMult: 1.1,
      defMult: 0.85,
      turnDrainPct: 0.04,
      tuViPenaltyPct: 0.1,
    };
  }
  return {
    level: 0,
    badge: '✨ Đạo Tâm Thanh Tịnh',
    desc: 'Không chịu hình phạt Ma Tính.',
    atkMult: 1.0,
    defMult: 1.0,
    turnDrainPct: 0,
    tuViPenaltyPct: 0,
  };
}

export function createInitialStoryState(): StoryState {
  return {
    dao_tam: 10,
    ma_tinh: 0,
    co_duyen: 5,
    destiny_points: 0,
    chapters_completed: 0,
    chronicle: [],
    unlocked_ending: null,
  };
}

export interface StoryChoice {
  id: string;
  label: string;
  alignment: 'chinh' | 'ma' | 'ky';
  hint: string;
  outcomeText: string;
  deltas: {
    destiny: number;
    dao_tam?: number;
    ma_tinh?: number;
    co_duyen?: number;
    exp?: number;
    stones?: number;
  };
}

export interface StoryBoss {
  stageNumber: number;
  bossName: string;
  bossRealm: string;
  unitName: string;
  faction: Faction;
  recommendedCp: number;
  maxHp: number;
  atk: number;
  def: number;
  skillName: string;
  ultimateName: string;
  taunt: string;
}

export interface DialogueLine {
  speaker: 'player' | 'boss';
  name: string;
  text: string;
}

export interface StageStarRules {
  maxTurns2Star: number;
  maxTurns3Star: number;
  minHpPct3Star: number; // e.g. 70, 75, 80
}

export interface StageDropInfo {
  tuViItemName: string;
  tuViExpGain: number;
  petFoodKey: 'linh_thu_dan' | 'chu_qua' | 'huyet_nhuc';
  petFoodName: string;
  petFoodQty: number;
  guFoodKey: 'food_nguyet_lan' | 'food_thanh_truc' | 'food_hac_tru' | 'food_bach_hoa' | 'food_hoang_kim' | 'food_thien_nien_doc';
  guFoodName: string;
  guFoodQty: number;
  stones: number;
}

export interface ProceduralChapter {
  stageName: string;
  title: string;
  narrative: string;
  boss: StoryBoss;
  choices: StoryChoice[];
  preBattleDialogue: DialogueLine[];
  starRules: StageStarRules;
  drops: StageDropInfo;
}

export function getStageStarRules(stageNumber: number): StageStarRules {
  if (stageNumber <= 3) {
    return { maxTurns2Star: 12, maxTurns3Star: 9, minHpPct3Star: 70 };
  }
  if (stageNumber <= 7) {
    return { maxTurns2Star: 10, maxTurns3Star: 8, minHpPct3Star: 75 };
  }
  return { maxTurns2Star: 9, maxTurns3Star: 7, minHpPct3Star: 80 };
}

export function getStageDropInfo(stageNumber: number): StageDropInfo {
  const tuViTable = [
    { name: '🧪 Tụ Khí Đan (Hạ Phẩm)', exp: 55 },
    { name: '🧪 Tụ Linh Đan (Trung Phẩm)', exp: 85 },
    { name: '✨ Địa Linh Đan (Thượng Phẩm)', exp: 125 },
    { name: '🌟 Thiên Nguyên Tiên Đan', exp: 180 },
  ];
  const tuViPick = tuViTable[Math.min(tuViTable.length - 1, Math.floor((stageNumber - 1) / 3))];

  const petFoodTable: Array<{ key: StageDropInfo['petFoodKey']; name: string; qty: number }> = [
    { key: 'linh_thu_dan', name: '💊 Linh Thú Đan', qty: 2 },
    { key: 'chu_qua', name: '🍑 Chu Quả Ngàn Năm', qty: 1 },
    { key: 'huyet_nhuc', name: '🍖 Yêu Vương Huyết Nhục', qty: 1 },
  ];
  const petPick = petFoodTable[(stageNumber - 1) % petFoodTable.length];

  const guFoodTable: Array<{ key: StageDropInfo['guFoodKey']; name: string; qty: number }> = [
    { key: 'food_nguyet_lan', name: '🍃 Nguyệt Lan Diệp', qty: 2 },
    { key: 'food_thanh_truc', name: '🍶 Thanh Trúc Tửu', qty: 2 },
    { key: 'food_hac_tru', name: '🥩 Hắc Trư Nhục', qty: 2 },
    { key: 'food_bach_hoa', name: '🍯 Bách Hoa Mật', qty: 2 },
    { key: 'food_hoang_kim', name: '✨ Hoàng Kim Diệp', qty: 1 },
    { key: 'food_thien_nien_doc', name: '☠️ Thiên Niên Độc Thảo', qty: 1 },
  ];
  const guPick = guFoodTable[(stageNumber - 1) % guFoodTable.length];

  return {
    tuViItemName: tuViPick.name,
    tuViExpGain: tuViPick.exp,
    petFoodKey: petPick.key,
    petFoodName: petPick.name,
    petFoodQty: petPick.qty,
    guFoodKey: guPick.key,
    guFoodName: guPick.name,
    guFoodQty: guPick.qty,
    stones: 35 + stageNumber * 12,
  };
}

function buildPreBattleDialogue(
  playerName: string,
  faction: Faction,
  boss: StoryBoss,
  stageTitle: string
): DialogueLine[] {
  const isNguThu = faction === 'NguThu';
  return [
    {
      speaker: 'boss',
      name: boss.bossName,
      text: boss.taunt,
    },
    {
      speaker: 'player',
      name: playerName,
      text: isNguThu
        ? `Ta đã trải qua trăm phiên bế quan rèn luyện đạo tâm! Hôm nay mượn ải [${stageTitle.split(':')[0]}] này để thử uy lực Linh Thú của ta!`
        : `Nói nhiều vô ích! Trong giới Cổ Sư kẻ mạnh làm vua — hãy nếm thử Sát Chiêu Cổ Trùng của ta đi!`,
    },
    {
      speaker: 'boss',
      name: boss.bossName,
      text: `Hừ, khẩu khí không nhỏ! Tiếp chiêu [${boss.skillName}] của bản tọa!`,
    },
  ];
}

function buildEscalatingBoss(stageNumber: number, playerFaction: Faction): StoryBoss {
  const enemyFaction: Faction = stageNumber % 2 === 0 ? 'CoSu' : 'NguThu';
  const extra = Math.max(0, stageNumber - 10);

  const stageBossTable: Array<Omit<StoryBoss, 'stageNumber'>> = [
    {
      bossName: 'Ngoại Môn Ác Bá • Vương Hổ',
      bossRealm: 'Luyện Khí Sơ Kỳ / Nhất Chuyển',
      unitName: enemyFaction === 'NguThu' ? 'Thiết Giáp Sơn Hùng' : 'Thiết Bì Cổ',
      faction: enemyFaction,
      recommendedCp: 1050,
      maxHp: 280,
      atk: 42,
      def: 14,
      skillName: 'Nham Thạch Trọng Kích',
      ultimateName: 'Bạo Hùng Phá Sơn',
      taunt: 'Kẻ tư chất phàm phu như ngươi cũng đòi tranh tài nguyên với ta sao?',
    },
    {
      bossName: 'Tàn Niệm Tâm Ma Hộ Động',
      bossRealm: 'Luyện Khí Hậu Kỳ / Nhị Chuyển',
      unitName: enemyFaction === 'NguThu' ? 'U Minh Thương Lang' : 'Bích Độc Xà Cổ',
      faction: enemyFaction,
      recommendedCp: 1380,
      maxHp: 420,
      atk: 60,
      def: 20,
      skillName: 'Tâm Ma Huyễn Ảnh',
      ultimateName: 'Vạn Độc Thực Tâm',
      taunt: 'Bỏ học đi... mở điện thoại lướt ngắn một chút thôi mà...',
    },
    {
      bossName: 'Hắc Phong Đạo Tặc Thủ Lĩnh',
      bossRealm: 'Trúc Cơ Sơ Kỳ / Nhị Chuyển Đỉnh Phong',
      unitName: enemyFaction === 'NguThu' ? 'Tiểu Hỏa Hồ' : 'Ám Ảnh Độn Cổ',
      faction: enemyFaction,
      recommendedCp: 1750,
      maxHp: 560,
      atk: 78,
      def: 28,
      skillName: 'Hắc Phong Ám Kích',
      ultimateName: 'SÁT CHIÊU: Phong Hỏa Liên Hoàn',
      taunt: 'Đi qua Hắc Phong Cốc này đều phải để lại Linh Thạch!',
    },
    {
      bossName: 'Hắc Sát Trưởng Lão (Phục Kích)',
      bossRealm: 'Trúc Cơ Trung Kỳ / Tam Chuyển',
      unitName: enemyFaction === 'NguThu' ? 'Xích Giao Huyết Long' : 'Bạch Cốt Thuẫn Cổ',
      faction: enemyFaction,
      recommendedCp: 2150,
      maxHp: 720,
      atk: 94,
      def: 36,
      skillName: 'Hắc Sát Phá Giáp',
      ultimateName: 'SÁT CHIÊU: Cốt Hải Đao Sơn',
      taunt: 'Muốn giữ bảo vật Đấu Giá Hội? Bước qua xác lão phu trước đã!',
    },
    {
      bossName: 'Tam Vương Hỏa Linh Hộ Vệ',
      bossRealm: 'Trúc Cơ Đỉnh Phong / Tam Chuyển Đỉnh Phong',
      unitName: enemyFaction === 'NguThu' ? 'Chu Tước Thánh Điểu' : 'Hồng Liên Huyết Lệ Cổ',
      faction: enemyFaction,
      recommendedCp: 2600,
      maxHp: 890,
      atk: 112,
      def: 44,
      skillName: 'Tam Vương Phần Thiên',
      ultimateName: 'BIỂN LỬA TAM VƯƠNG',
      taunt: 'Truyền thừa Tam Vương chỉ dành cho kẻ có ý chí sắt đá!',
    },
    {
      bossName: 'Bạch Cốt Ma Quân (Tàn Hồn)',
      bossRealm: 'Kim Đan Sơ Kỳ / Tứ Chuyển',
      unitName: enemyFaction === 'NguThu' ? 'Băng Tinh Huyền Quy' : 'Băng Phách Tiên Cốt Cổ',
      faction: enemyFaction,
      recommendedCp: 3100,
      maxHp: 1080,
      atk: 130,
      def: 54,
      skillName: 'Hàn Cốt Trói Buộc',
      ultimateName: 'MA ĐẠO: Bạch Cốt Băng Phong',
      taunt: 'Kẻ xâm nhập Bạch Cốt Sơn Động sẽ hóa thành xương khô vĩnh viễn!',
    },
    {
      bossName: 'Nghĩa Thiên Sơn Minh Chủ',
      bossRealm: 'Kim Đan Hậu Kỳ / Tứ Chuyển Đỉnh Phong',
      unitName: enemyFaction === 'NguThu' ? 'Bạch Hổ U Minh' : 'Toàn Lực Dĩ Phó Cổ',
      faction: enemyFaction,
      recommendedCp: 3650,
      maxHp: 1280,
      atk: 148,
      def: 62,
      skillName: 'Bá Quyền Chấn Sơn',
      ultimateName: 'NGHĨA THIÊN PHÁ QUÂN',
      taunt: 'Chính Ma bất lưỡng lập! Hôm nay phân định sinh tử tại Nghĩa Thiên Sơn!',
    },
    {
      bossName: 'Chân Dương Lâu Khí Linh',
      bossRealm: 'Nguyên Anh Sơ Kỳ / Ngũ Chuyển',
      unitName: enemyFaction === 'NguThu' ? 'Kim Sí Đại Bằng' : 'Nguyệt Mang Cổ',
      faction: enemyFaction,
      recommendedCp: 4250,
      maxHp: 1520,
      atk: 168,
      def: 72,
      skillName: 'Chân Dương Kim Quang',
      ultimateName: 'BÁT THẬP BÁT GIÁC TRẤN ÁP',
      taunt: 'Muốn đoạt truyền thừa Cự Dương Tiên Tôn? Tiếp chiêu của Khí Linh!',
    },
    {
      bossName: 'Vạn Kiếm Trũng • Cổ Kiếm Tiên',
      bossRealm: 'Nguyên Anh Hậu Kỳ / Lục Chuyển Cổ Tiên',
      unitName: enemyFaction === 'NguThu' ? 'Thái Cổ Thanh Long' : 'Thanh Liên Kiếm Cổ',
      faction: enemyFaction,
      recommendedCp: 4950,
      maxHp: 1800,
      atk: 192,
      def: 84,
      skillName: 'Vạn Kiếm Quy Tông',
      ultimateName: 'TIÊN CHIÊU: Cửu Thiên Kiếm Vũ',
      taunt: 'Kiếm ý của ngươi có đủ sắc để chém đứt tạp niệm trần gian không?',
    },
    {
      bossName: 'Huyết Ma Tử (Cửu U Ma Điện)',
      bossRealm: 'Hóa Thần / Thất Chuyển Cổ Tiên',
      unitName: enemyFaction === 'NguThu' ? 'Xích Giao Huyết Long' : 'Hồng Liên Huyết Lệ Cổ',
      faction: enemyFaction,
      recommendedCp: 5750,
      maxHp: 2150,
      atk: 218,
      def: 96,
      skillName: 'Huyết Hải Thôn Phệ',
      ultimateName: 'MA ĐẠO: Cửu U Huyết Kiếp',
      taunt: 'Tu vi nông cạn mà dám tiến vào Cửu U Ma Điện? Để lại nguyên thần đi!',
    },
  ];

  if (stageNumber >= 1 && stageNumber <= stageBossTable.length) {
    return { stageNumber, ...stageBossTable[stageNumber - 1] };
  }

  return {
    stageNumber,
    bossName: stageNumber === 11 ? 'Túc Mệnh Thiên Đình • Thủ Vệ Tôn Giả' : 'Vấn Tâm Thiên Kiếp • Tâm Ma Chí Tôn',
    bossRealm: stageNumber === 11 ? 'Đại Thừa / Bát Chuyển Cổ Tiên' : 'Độ Kiếp / Cửu Chuyển Cổ Tôn',
    unitName: playerFaction === 'NguThu' ? 'Thái Cổ Thanh Long' : 'Xuân Thu Thiền',
    faction: enemyFaction,
    recommendedCp: 6600 + extra * 950,
    maxHp: 2550 + extra * 420,
    atk: 248 + extra * 38,
    def: 112 + extra * 18,
    skillName: 'Tử Tiêu Túc Mệnh Lôi',
    ultimateName: 'THIÊN ĐẠO: Vạn Kiếp Vấn Tâm',
    taunt: 'Vượt qua được kiếp nạn tối hậu này, Đại Kết Cục mới chân chính mở ra!',
  };
}

export function generateNextChapter(profile: PlayerProfile, overrideStageNumber?: number): ProceduralChapter {
  const story = profile.story || createInitialStoryState();
  const tier = profile.aptitude_tier || 'HaPham';
  const isNguThu = profile.faction === 'NguThu';
  const name = profile.username;
  const ch = overrideStageNumber ?? story.chapters_completed + 1;
  const boss = buildEscalatingBoss(ch, profile.faction);

  const chapterTemplates: Array<() => Omit<ProceduralChapter, 'preBattleDialogue' | 'starRules' | 'drops'>> = [
    // Chương 1
    () => ({
      stageName: `Chương ${ch} • Khởi Nguyên Đạo Đồ`,
      title: `Chương ${ch}: Khinh Khi Của Đồng Môn & Ngã Rẽ Cải Mệnh`,
      boss,
      narrative: isNguThu
        ? `Trong ngoại môn đại hội, trưởng lão thấy ${name} mang ${getAptitudeDisplayName('NguThu', tier)} liền cắt giảm phân nửa linh thạch hàng tháng. Đêm khuya tĩnh mịch, ngươi cảm ứng được sau núi có luồng linh khí cổ xưa ẩn giấu dưới khe đá...`
        : `Giữa gia tộc Cổ Nguyệt, tộc nhân cười nhạo ${name} chỉ có ${getAptitudeDisplayName('CoSu', tier)}, cả đời khó chạm tới Tam Chuyển. Đêm mưa tầm tã, ngươi bắt gặp một thương nhân lạc đường giữ bình Huyết Tinh cùng bản tàn phương luyện Cổ...`,
      choices: [
        { id: 'chinh', label: '🧘 Nhẫn Nhịn Khổ Tu • Tìm Linh Tuyền Tẩy Tủy', alignment: 'chinh', hint: '+12 Đạo Tâm • +9% Thiên Mệnh • +45 Tu Vi', outcomeText: `${name} giữ vững đạo tâm, đêm ngày bế quan khổ tu mượn linh tuyền tẩy rửa kinh mạch, căn cơ vững như bàn thạch!`, deltas: { destiny: 9, dao_tam: 12, co_duyen: 5, exp: 45, stones: 35 } },
        { id: 'ma', label: '🩸 Bất Chấp Thủ Đoạn • Cưỡng Đoạt Cơ Duyên', alignment: 'ma', hint: '+16 Ma Tính • +9% Thiên Mệnh • +85 Thạch', outcomeText: `"Thiên đạo bất nhân, lấy vạn vật làm chó rơm!" — ${name} ra tay dứt khoát đoạt lấy toàn bộ tài nguyên, lợi ích đặt lên trên hết!`, deltas: { destiny: 9, ma_tinh: 16, exp: 55, stones: 85 } },
        { id: 'ky', label: '🦊 Án Binh Bất Động • Ngư Ông Đắc Lợi', alignment: 'ky', hint: '+12 Cơ Duyên • +9% Thiên Mệnh • +55 Thạch', outcomeText: `${name} lặng lẽ quan sát chờ đối thủ sơ hở rồi thu vét trọn vẹn cơ duyên mà không kết thù oán.`, deltas: { destiny: 9, co_duyen: 12, dao_tam: 4, ma_tinh: 4, exp: 40, stones: 55 } },
      ],
    }),
    // Chương 2
    () => ({
      stageName: `Chương ${ch} • Sơn Động Tàn Tích`,
      title: `Chương ${ch}: Bí Tịch Tàn Khuyết & Tàn Niệm Tâm Ma`,
      boss,
      narrative: `Sau chuỗi phiên bế quan tập trung, thần thức của ${name} phát hiện một tòa cổ động phủ ẩn sau màn sương. Trên thạch đài đặt một cuộn ngọc giản phát sáng, nhưng xung quanh bao phủ bởi tàn niệm Tâm Ma chuyên mê hoặc kẻ thiếu định lực.`,
      choices: [
        { id: 'chinh', label: '✨ Vận Thanh Tâm Quyết Hóa Giải Tâm Ma', alignment: 'chinh', hint: '+14 Đạo Tâm • +9% Thiên Mệnh • +55 Tu Vi', outcomeText: `${name} ngồi xếp bằng vận chuyển thanh tâm quyết, hóa giải hoàn toàn tàn niệm và kế thừa truyền thừa quang minh chính đại.`, deltas: { destiny: 9, dao_tam: 14, co_duyen: 6, exp: 55, stones: 45 } },
        { id: 'ma', label: '🔥 Luyện Hóa Tàn Niệm Làm Dưỡng Liệu Tu Vi', alignment: 'ma', hint: '+18 Ma Tính • +9% Thiên Mệnh • +80 Tu Vi', outcomeText: `${name} cười lạnh, trực tiếp dùng bí thuật thôn phệ tàn niệm Tâm Ma thành tu vi bản thân, sát khí tăng vọt!`, deltas: { destiny: 9, ma_tinh: 18, exp: 80, stones: 55 } },
      ],
    }),
    // Chương 3
    () => ({
      stageName: `Chương ${ch} • Hắc Phong Cốc`,
      title: `Chương ${ch}: Thương Đoàn Gặp Nạn Giữa Hắc Phong Cốc`,
      boss,
      narrative: `Trên đường rời núi lịch luyện, ${name} bắt gặp một thương đoàn đang bị sơn tặc Hắc Phong Cốc vây hãm. Trong xe hàng bị vỡ lộ ra ánh sáng của một viên bảo đan cổ xưa đang tỏa linh khí nồng đậm.`,
      choices: [
        { id: 'chinh', label: '🛡️ Xuất Thủ Giải Vây • Kết Thiện Duyên Thương Hội', alignment: 'chinh', hint: '+14 Đạo Tâm • +9% Thiên Mệnh • +70 Thạch', outcomeText: `Thương hội cảm kích ơn cứu mạng, tặng ${name} lệnh bài giảm giá và hậu lễ Linh/Nguyên Thạch.`, deltas: { destiny: 9, dao_tam: 14, co_duyen: 8, exp: 55, stones: 70 } },
        { id: 'ma', label: '🗡️ Đục Nước Béo Cò • Quét Sạch Cả Hai Bên', alignment: 'ma', hint: '+18 Ma Tính • +9% Thiên Mệnh • +115 Thạch', outcomeText: `${name} chờ sơn tặc và hộ vệ lưỡng bại câu thương rồi ra tay thu gom toàn bộ xe hàng bảo vật trong đêm!`, deltas: { destiny: 9, ma_tinh: 18, exp: 65, stones: 115 } },
        { id: 'ky', label: '🔮 Lén Đánh Tráo Bảo Vật Bằng Ảo Trận', alignment: 'ky', hint: '+15 Cơ Duyên • +9% Thiên Mệnh • +80 Thạch', outcomeText: `${name} bày trận sương mù khéo léo đánh tráo bảo vật mà không tốn một giọt máu.`, deltas: { destiny: 9, co_duyen: 15, exp: 60, stones: 80 } },
      ],
    }),
    // Chương 4
    () => ({
      stageName: `Chương ${ch} • Vạn Bảo Phường Thị`,
      title: `Chương ${ch}: Đấu Giá Hội Vạn Bảo & Mưu Đồ Trưởng Lão`,
      boss,
      narrative: `Tại đấu giá hội lớn nhất vùng, một mảnh vỡ Thiên Mệnh xuất hiện khiến các đại thế lực Chính – Ma tranh giành điên cuồng. ${name} phát hiện Hắc Sát Trưởng Lão đang âm thầm bày sát cục phục kích ngoài cổng thành.`,
      choices: [
        { id: 'chinh', label: '⚔️ Báo Tin Phá Mai Phục • Liên Minh Chính Đạo', alignment: 'chinh', hint: '+15 Đạo Tâm • +9% Thiên Mệnh • +75 Thạch', outcomeText: `${name} phá vỡ sát cục của Hắc Sát Trưởng Lão, được quần hùng chính đạo kính trọng.`, deltas: { destiny: 9, dao_tam: 15, co_duyen: 8, exp: 65, stones: 75 } },
        { id: 'ma', label: '🩸 Tương Kế Tựu Kế • Đánh Úp Đoạt Bảo', alignment: 'ma', hint: '+20 Ma Tính • +9% Thiên Mệnh • +125 Thạch', outcomeText: `${name} tung tin giả dẫn các trưởng lão chém giết nhau rồi ung dung đoạt lấy mảnh Thiên Mệnh!`, deltas: { destiny: 9, ma_tinh: 20, exp: 75, stones: 125 } },
      ],
    }),
    // Chương 5
    () => ({
      stageName: `Chương ${ch} • Tam Vương Truyền Thừa`,
      title: `Chương ${ch}: Cửa Tử Giữa Biển Lửa Tam Vương`,
      boss,
      narrative: `Ba cột ánh sáng đỏ rực chọc thẳng lên mây — Tam Vương Truyền Thừa trăm năm mới mở một lần! Dung nham cuồn cuộn dưới chân, hàng trăm tu sĩ và cổ sư tranh nhau lao vào ba cánh cửa Sinh – Tử – Hỏa.`,
      choices: [
        { id: 'chinh', label: '🔥 Rèn Luyện Đạo Tâm Giữa Biển Lửa', alignment: 'chinh', hint: '+16 Đạo Tâm • +9% Thiên Mệnh • +85 Tu Vi', outcomeText: `${name} lấy hỏa diễm Tam Vương tôi luyện tâm chí, vượt qua thử thách với phong thái bất khuất!`, deltas: { destiny: 9, dao_tam: 16, exp: 85, stones: 70 } },
        { id: 'ma', label: '💀 Phá Hủy Trận Nhãn • Độc Chiếm Truyền Thừa', alignment: 'ma', hint: '+20 Ma Tính • +9% Thiên Mệnh • +130 Thạch', outcomeText: `${name} nhẫn tâm phá hủy lối thoát của đối thủ, một mình nuốt trọn tinh hoa Tam Vương Truyền Thừa!`, deltas: { destiny: 9, ma_tinh: 20, exp: 90, stones: 130 } },
        { id: 'ky', label: '🧭 Giải Cổ Văn Tìm Cánh Cửa Thứ Tư Ẩn Giấu', alignment: 'ky', hint: '+18 Cơ Duyên • +9% Thiên Mệnh • +95 Thạch', outcomeText: `${name} đọc hiểu cổ văn trên vách đá, mở ra mật thất thứ tư chứa kỳ trân dị bảo chưa ai từng chạm tới!`, deltas: { destiny: 9, co_duyen: 18, exp: 75, stones: 95 } },
      ],
    }),
    // Chương 6
    () => ({
      stageName: `Chương ${ch} • Bạch Cốt Sơn Động`,
      title: `Chương ${ch}: Huyền Băng Bạch Cốt & Mật Thất Cổ Xưa`,
      boss,
      narrative: `Sâu dưới lòng đất Bạch Cốt Sơn, hàn khí thấu xương bao trùm một tế đàn băng ngọc. Tàn hồn của Bạch Cốt Ma Quân tỉnh giấc, cất tiếng dụ dỗ ${name} ký kết huyết khế để đổi lấy sức mạnh tức thì.`,
      choices: [
        { id: 'chinh', label: '❄️ Khước Từ Huyết Khế • Trảm Diệt Tàn Hồn', alignment: 'chinh', hint: '+16 Đạo Tâm • +9% Thiên Mệnh • +90 Tu Vi', outcomeText: `${name} vung đòn phá tan tàn hồn ma quân, thu lấy tinh hoa băng ngọc thuần khiết nhất.`, deltas: { destiny: 9, dao_tam: 16, exp: 90, stones: 80 } },
        { id: 'ma', label: '🩸 Phản Phệ Huyết Khế • Cướp Lấy Ký Ức Ma Quân', alignment: 'ma', hint: '+22 Ma Tính • +9% Thiên Mệnh • +110 Tu Vi', outcomeText: `${name} giả vờ đồng ý rồi đảo ngược khế ước, cướp sạch bí pháp luyện cổ/đan của Bạch Cốt Ma Quân!`, deltas: { destiny: 9, ma_tinh: 22, exp: 110, stones: 95 } },
      ],
    }),
    // Chương 7
    () => ({
      stageName: `Chương ${ch} • Nghĩa Thiên Sơn`,
      title: `Chương ${ch}: Huyết Chiến Nghĩa Thiên Sơn`,
      boss,
      narrative: `Chính đạo và Ma đạo tập kết hàng vạn cao thủ dưới chân Nghĩa Thiên Sơn để tranh đoạt Tiên Cổ Ốc mới xuất thế. Khói lửa ngút trời, một bước đi sai là vạn kiếp bất phục.`,
      choices: [
        { id: 'chinh', label: '⚔️ Tiên Phong Chính Đạo • Định Càn Khôn', alignment: 'chinh', hint: '+18 Đạo Tâm • +9% Thiên Mệnh • +100 Tu Vi', outcomeText: `${name} lập đại công trên đỉnh Nghĩa Thiên Sơn, uy danh vang dội khắp Ngũ Vực!`, deltas: { destiny: 9, dao_tam: 18, co_duyen: 8, exp: 100, stones: 95 } },
        { id: 'ma', label: '🔥 Thiêu Rụi Chiến Trường • Đoạt Tiên Cổ Ốc', alignment: 'ma', hint: '+22 Ma Tính • +9% Thiên Mệnh • +145 Thạch', outcomeText: `${name} mượn sát trận đốt cháy cả hai phe, ngang nhiên đoạt lấy lõi Tiên Cổ Ốc rồi phi thân biến mất!`, deltas: { destiny: 9, ma_tinh: 22, exp: 105, stones: 145 } },
      ],
    }),
    // Chương 8
    () => ({
      stageName: `Chương ${ch} • Chân Dương Lâu`,
      title: `Chương ${ch}: Bát Thập Bát Giác Chân Dương Lâu`,
      boss,
      narrative: `Tòa bảo tháp hoàng kim 88 tầng sừng sững giữa thảo nguyên Bắc Nguyên. Mỗi tầng đều phong ấn vô số bí bảo thượng cổ, nhưng Khí Linh tháp cổ đang kiểm tra tư cách của tất cả kẻ xông tháp.`,
      choices: [
        { id: 'chinh', label: '🌟 Chính Diện Xông Tháp • Phá Ải Đường Hoàng', alignment: 'chinh', hint: '+18 Đạo Tâm • +9% Thiên Mệnh • +110 Tu Vi', outcomeText: `${name} đường đường chính chính vượt qua thử thách Khí Linh, nhận được sự tán thưởng của cổ nhân.`, deltas: { destiny: 9, dao_tam: 18, exp: 110, stones: 100 } },
        { id: 'ky', label: '🔮 Mượn Kẽ Hở Trận Pháp Vơ Vét Kho Tàng', alignment: 'ky', hint: '+20 Cơ Duyên • +9% Thiên Mệnh • +150 Thạch', outcomeText: `${name} phát hiện mắt trận bị rạn nứt, lặng lẽ vét sạch hàng loạt bảo vật thượng cổ trước khi tháp đóng lại!`, deltas: { destiny: 9, co_duyen: 20, ma_tinh: 8, exp: 95, stones: 150 } },
      ],
    }),
    // Chương 9
    () => ({
      stageName: `Chương ${ch} • Vạn Kiếm Trũng`,
      title: `Chương ${ch}: Kiếm Ý Ngàn Năm Trong Vạn Kiếm Trũng`,
      boss,
      narrative: `Hàng vạn thanh cổ kiếm cắm sâu vào vách núi gào thét trong sấm sét. Tàn hồn một vị Kiếm Tiên Thượng Cổ nhìn thấu đạo tâm của ${name}, đặt ra bài khảo nghiệm tối hậu về sự kiên định.`,
      choices: [
        { id: 'chinh', label: '⚡ Tiếp Nhận Kiếm Ý • Giữ Vững Bản Tâm', alignment: 'chinh', hint: '+18 Đạo Tâm • +9% Thiên Mệnh • +120 Tu Vi', outcomeText: `Vạn kiếm cùng vang lên bái phục! ${name} lĩnh ngộ một tia Kiếm Đạo chân ý, chiến lực tăng mạnh.`, deltas: { destiny: 9, dao_tam: 18, co_duyen: 10, exp: 120, stones: 110 } },
        { id: 'ma', label: '🗡️ Bẻ Gãy Cổ Kiếm • Lấy Sát Ý Áp Chế Kiếm Hồn', alignment: 'ma', hint: '+22 Ma Tính • +9% Thiên Mệnh • +130 Tu Vi', outcomeText: `"Kiếm chỉ là công cụ, ta mới là chủ nhân!" — ${name} dùng ma uy áp chế cả Vạn Kiếm Trũng!`, deltas: { destiny: 9, ma_tinh: 22, exp: 130, stones: 120 } },
      ],
    }),
    // Chương 10
    () => ({
      stageName: `Chương ${ch} • Cửu U Ma Điện`,
      title: `Chương ${ch}: Quyết Chiến Huyết Ma Tử Tại Cửu U Ma Điện`,
      boss,
      narrative: `Giữa lòng Cửu U Ma Điện ngập tràn ma khí, Huyết Ma Tử đang hoàn thành đại trận tế luyện cả một vùng linh mạch. ${name} là người duy nhất đủ sức ngăn cản — hoặc cướp lấy thành quả của hắn.`,
      choices: [
        { id: 'chinh', label: '✨ Phá Hủy Ma Trận • Cứu Rỗi Linh Mạch Ngũ Vực', alignment: 'chinh', hint: '+20 Đạo Tâm • +10% Thiên Mệnh • +135 Tu Vi', outcomeText: `Công đức vô lượng giáng xuống! Linh mạch Ngũ Vực hồi sinh, ban cho ${name} khí vận ngập trời.`, deltas: { destiny: 10, dao_tam: 20, co_duyen: 12, exp: 135, stones: 120 } },
        { id: 'ma', label: '🩸 Trảm Huyết Ma Tử • Tiếp Quản Ma Trận', alignment: 'ma', hint: '+25 Ma Tính • +10% Thiên Mệnh • +170 Thạch', outcomeText: `${name} hạ gục Huyết Ma Tử ngay trước khi đại trận hoàn tất và hấp thu toàn bộ tinh hoa linh mạch cho riêng mình!`, deltas: { destiny: 10, ma_tinh: 25, exp: 140, stones: 170 } },
      ],
    }),
    // Chương 11
    () => ({
      stageName: `Chương ${ch} • Túc Mệnh Thiên Đình`,
      title: `Chương ${ch}: Đại Chiến Thiên Đình & Xiềng Xích Túc Mệnh`,
      boss,
      narrative: `Cánh cổng Cửu Thiên mở ra! Trên đỉnh Thiên Đình, Túc Mệnh Cổ / Thiên Đạo Bi đang viết sẵn số phận của vạn linh. ${name} đứng trước lựa chọn định đoạt toàn bộ kỷ nguyên tu hành.`,
      choices: [
        { id: 'chinh', label: '👑 Thuận Theo Thiên Mệnh • Bảo Vệ Trật Tự Cửu Thiên', alignment: 'chinh', hint: '+22 Đạo Tâm • +10% Thiên Mệnh • +150 Tu Vi', outcomeText: `Thiên Đình chứng giám đạo tâm thuần khiết của ${name}, ban tặng Kim Quang Hộ Thể tiến gần Đại Kết Cục!`, deltas: { destiny: 10, dao_tam: 22, co_duyen: 10, exp: 150, stones: 140 } },
        { id: 'ma', label: '⚡ Phá Hủy Túc Mệnh • Tự Do Tuyệt Đối Vạn Cổ!', alignment: 'ma', hint: '+26 Ma Tính • +10% Thiên Mệnh • +160 Tu Vi', outcomeText: `"Trên đời không có số mệnh cố định — chỉ có kẻ dám nghịch thiên!" — ${name} chém vỡ xiềng xích Túc Mệnh chấn động vạn giới!`, deltas: { destiny: 10, ma_tinh: 26, co_duyen: 10, exp: 160, stones: 160 } },
      ],
    }),
    // Chương 12+
    () => ({
      stageName: `Chương ${ch} • Thiên Kiếp Hội Tụ`,
      title: `Chương ${ch}: Cửa Ải Tâm Ma & Cửu Thiên Lôi Kiếp Vấn Đạo`,
      boss,
      narrative: `Mây đen vần vũ phủ kín đỉnh Động Phủ! Mọi nhân quả mà ${name} gieo trồng suốt hành trình tu đạo đều hội tụ thành một đạo **Vấn Tâm Thiên Kiếp** tối hậu. Trước mắt hiện ra ảo ảnh vinh hoa phàm tục và tiếng thì thầm mời gọi bỏ cuộc...`,
      choices: [
        { id: 'chinh', label: '⚡ Giữ Vững Đạo Tâm • Chính Diện Độ Kiếp', alignment: 'chinh', hint: '+22 Đạo Tâm • +12% Thiên Mệnh • +160 Tu Vi', outcomeText: `"Đạo tâm như thiết, vạn kiếp bất ma!" — ${name} ngẩng đầu đón lôi kiếp, gột rửa hoàn toàn tạp niệm!`, deltas: { destiny: 12, dao_tam: 22, co_duyen: 10, exp: 160, stones: 150 } },
        { id: 'ma', label: '🩸 Nghịch Thiên Phá Kiếp • Lấy Lôi Kiếp Luyện Thân', alignment: 'ma', hint: '+26 Ma Tính • +12% Thiên Mệnh • +170 Tu Vi', outcomeText: `"Thiên đạo muốn diệt ta? Vậy ta liền luyện hóa cả thiên kiếp này!" — ${name} nuốt chửng thiên lôi, khí thế chấn động cửu tiêu!`, deltas: { destiny: 12, ma_tinh: 26, co_duyen: 10, exp: 170, stones: 165 } },
      ],
    }),
  ];

  const idx = (ch - 1) % chapterTemplates.length;
  const base = chapterTemplates[idx]();
  return {
    ...base,
    preBattleDialogue: buildPreBattleDialogue(name, profile.faction, boss, base.title),
    starRules: getStageStarRules(ch),
    drops: getStageDropInfo(ch),
  };
}

export interface FinalEndingMeta {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  colorClass: string;
  description: string;
}

/**
 * Tất cả các nhánh & điểm nhân quả hội tụ tại mốc 100 Điểm Thiên Mệnh để mở ra Đại Kết Cục!
 */
export function resolveFinalEnding(profile: PlayerProfile): FinalEndingMeta {
  const story = profile.story || createInitialStoryState();
  const { dao_tam, ma_tinh, co_duyen } = story;

  if (ma_tinh >= dao_tam + 15) {
    return {
      id: 'vinh-sinh-ma-ton',
      title: 'VĨNH SINH MA TÔN • LUYỆN THIÊN ĐẠI ĐẠO',
      subtitle: 'Kết Cục Ma Đạo Tuyệt Đỉnh (Phong Cách Cổ Chân Nhân)',
      badge: '🩸 MA ĐẠO CHÍ TÔN',
      colorClass: 'from-rose-600 via-purple-600 to-amber-500',
      description: `${profile.username} không từ thủ đoạn, đạp qua ngàn vạn cản trở của tư chất và thế tục, luyện hóa cả nhân quả thiên địa. Cuối cùng ngươi vượt thoát sinh tử, bước lên đỉnh cao Vĩnh Sinh Ma Tôn khiến vạn giới kinh hãi!`,
    };
  }

  if (dao_tam >= ma_tinh + 15) {
    return {
      id: 'vo-thuong-dao-ton',
      title: 'VÔ THƯỢNG ĐẠO TÔN • BẠCH NHẬT PHI THĂNG',
      subtitle: 'Kết Cục Chính Đạo Viên Mãn',
      badge: '🌟 CHÍNH ĐẠO PHI THĂNG',
      colorClass: 'from-amber-400 via-yellow-300 to-cyan-400',
      description: `Bằng ý chí kiên định qua trăm ngàn phiên bế quan chống lại Tâm Ma, ${profile.username} đã phá vỡ mọi giới hạn của bản thân. Tiên môn rộng mở, rồng phượng đón chào, ngươi chính thức bạch nhật phi thăng trở thành Vô Thượng Đạo Tôn!`,
    };
  }

  if (co_duyen >= 45) {
    return {
      id: 'thai-co-than-hoang',
      title:
        profile.faction === 'NguThu'
          ? 'THÁI CỔ THẦN HOÀNG • VẠN THÚ CHI CHỦ'
          : 'CỬU CHUYỂN CỔ TÔN • VẠN CỔ CHI VƯƠNG',
      subtitle: 'Kết Cục Cơ Duyên Nghịch Thiên',
      badge: '🐉 CHÍ TÔN CƠ DUYÊN',
      colorClass: 'from-cyan-400 via-emerald-400 to-amber-300',
      description: `Cơ duyên ngập trời hội tụ trên thân ${profile.username}. Dẫn dắt đội hình Thần Thú / Tiên Cổ vô song, ngươi thống lĩnh ngũ vực, mở ra một kỷ nguyên huy hoàng mới của giới tu hành!`,
    };
  }

  return {
    id: 'hon-don-dao-to',
    title: 'HỖN ĐỘN ĐẠO TỔ • SIÊU THOÁT THIÊN ĐẠO',
    subtitle: 'Kết Cục Ẩn: Chính Ma Hợp Nhất',
    badge: '☯️ HỖN ĐỘN ĐẠO TỔ',
    colorClass: 'from-purple-400 via-cyan-300 to-amber-400',
    description: `Không câu nệ Chính hay Ma, ${profile.username} dung hợp cả hai cực Đạo Tâm và Ma Tính thành một thể Hỗn Độn viên mãn, siêu thoát hoàn toàn khỏi quy luật thiên đạo!`,
  };
}
