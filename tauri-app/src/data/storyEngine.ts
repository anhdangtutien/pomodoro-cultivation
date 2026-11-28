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

export interface ProceduralChapter {
  stageName: string;
  title: string;
  narrative: string;
  boss: StoryBoss;
  choices: StoryChoice[];
}

function buildEscalatingBoss(stageNumber: number, playerFaction: Faction): StoryBoss {
  const enemyFaction: Faction = stageNumber % 2 === 0 ? 'CoSu' : 'NguThu';
  const extra = Math.max(0, stageNumber - 5);

  if (stageNumber === 1) {
    return {
      stageNumber: 1,
      bossName: 'Ngoại Môn Ác Bá • Vương Hổ',
      bossRealm: 'Luyện Khí Tầng 3 / Nhất Chuyển',
      unitName: enemyFaction === 'NguThu' ? 'Thiết Giáp Sơn Hùng' : 'Cường Lực Hắc Trư Cổ',
      faction: enemyFaction,
      recommendedCp: 1050,
      maxHp: 280,
      atk: 42,
      def: 14,
      skillName: 'Nham Thạch Trọng Kích',
      ultimateName: 'Bạo Hùng Phá Sơn',
      taunt: 'Kẻ tư chất phàm phu như ngươi cũng đòi tranh tài nguyên với ta sao?',
    };
  }
  if (stageNumber === 2) {
    return {
      stageNumber: 2,
      bossName: 'Tàn Niệm Tâm Ma Hộ Động',
      bossRealm: 'Luyện Khí Tầng 7 / Nhị Chuyển',
      unitName: enemyFaction === 'NguThu' ? 'U Minh Thương Lang' : 'Bích Độc Xà Cổ',
      faction: enemyFaction,
      recommendedCp: 1450,
      maxHp: 440,
      atk: 64,
      def: 22,
      skillName: 'Tâm Ma Huyễn Ảnh',
      ultimateName: 'Vạn Độc Thực Tâm',
      taunt: 'Bỏ học đi... mở điện thoại lướt ngắn một chút thôi mà...',
    };
  }
  if (stageNumber === 3) {
    return {
      stageNumber: 3,
      bossName: 'Hắc Sát Trưởng Lão (Phục Kích)',
      bossRealm: 'Trúc Cơ Sơ Kỳ / Tam Chuyển',
      unitName: enemyFaction === 'NguThu' ? 'Xích Giao Huyết Long' : 'Bạch Cốt Thuẫn Cổ',
      faction: enemyFaction,
      recommendedCp: 2050,
      maxHp: 660,
      atk: 90,
      def: 34,
      skillName: 'Hắc Sát Phá Giáp',
      ultimateName: 'SÁT CHIÊU: Cốt Hải Đao Sơn',
      taunt: 'Muốn bước qua ải này? Hãy để lại toàn bộ linh thạch và bảo vật!',
    };
  }
  if (stageNumber === 4) {
    return {
      stageNumber: 4,
      bossName: 'Huyết Ma Tử (Ngũ Vực Cự Phách)',
      bossRealm: 'Trúc Cơ Hậu Kỳ / Tứ Chuyển',
      unitName: enemyFaction === 'NguThu' ? 'Kim Sí Đại Bằng Vương' : 'Hồng Liên Huyết Lệ Cổ',
      faction: enemyFaction,
      recommendedCp: 2800,
      maxHp: 940,
      atk: 122,
      def: 48,
      skillName: 'Huyết Hải Thôn Phệ',
      ultimateName: 'MA ĐẠO: Huyết Lệ Diệt Thế',
      taunt: 'Tu vi nông cạn mà dám tranh Thiên Mệnh? Quay về bế quan thêm trăm năm đi!',
    };
  }

  return {
    stageNumber,
    bossName: 'Vấn Tâm Thiên Kiếp • Tâm Ma Vương',
    bossRealm: 'Kim Đan / Ngũ Chuyển Đỉnh Phong',
    unitName: playerFaction === 'NguThu' ? 'Thái Huyền Ứng Long' : 'Xuân Thu Thiền (Tàn Ảnh)',
    faction: enemyFaction,
    recommendedCp: 3600 + extra * 700,
    maxHp: 1300 + extra * 320,
    atk: 160 + extra * 35,
    def: 65 + extra * 15,
    skillName: 'Tử Tiêu Lôi Kiếp',
    ultimateName: 'THIÊN ĐẠO: Vạn Kiếp Vấn Tâm',
    taunt: 'Vượt qua được bản thân ngươi trong kiếp nạn này, Đại Kết Cục mới mở ra!',
  };
}

export function generateNextChapter(profile: PlayerProfile): ProceduralChapter {
  const story = profile.story || createInitialStoryState();
  const tier = profile.aptitude_tier || 'HaPham';
  const isNguThu = profile.faction === 'NguThu';
  const name = profile.username;
  const dp = story.destiny_points;
  const ch = story.chapters_completed + 1;
  const boss = buildEscalatingBoss(ch, profile.faction);

  // Nhánh đặc biệt nếu Linh Căn / Tư Chất đang là Phế Phẩm hoặc Hạ Phẩm
  if ((tier === 'PhePham' || tier === 'HaPham') && ch % 2 === 1 && dp < 75) {
    return {
      stageName: `Ải ${ch} • Nghịch Cảnh Tư Chất`,
      title: `Chương ${ch}: Khinh Khi Của Đồng Môn & Ngã Rẽ Cải Mệnh`,
      boss,
      narrative: isNguThu
        ? `Trong ngoại môn đại hội, trưởng lão nhìn thấy ${name} chỉ mang ${getAptitudeDisplayName(
            'NguThu',
            tier
          )} liền lắc đầu cắt giảm nửa phần linh thạch hàng tháng. Đêm khuya tĩnh mịch, ngươi phát hiện sau núi có một luồng khí tức cổ xưa ẩn giấu dưới khe đá...`
        : `Giữa gia tộc Cổ Nguyệt, tộc nhân cười nhạo ${name} chỉ có ${getAptitudeDisplayName(
            'CoSu',
            tier
          )}, cả đời khó chạm tới Tam Chuyển. Đêm mưa tầm tã, ngươi bắt gặp một thương nhân lạc đường đang giữ một bình Huyết Tinh cổ quái cùng bản tàn phương luyện Cổ...`,
      choices: [
        {
          id: 'chinh',
          label: '🧘 Nhẫn Nhịn Khổ Tu • Tìm Linh Tuyền Tẩy Tủy',
          alignment: 'chinh',
          hint: '+15 Đạo Tâm • +16 Điểm Hội Tụ • +40 Tu Vi',
          outcomeText: `${name} giữ vững đạo tâm, đêm ngày bế quan khổ tu mượn linh tuyền tẩy rửa kinh mạch, tuy chậm nhưng căn cơ vững như bàn thạch!`,
          deltas: { destiny: 16, dao_tam: 15, co_duyen: 5, exp: 40, stones: 30 },
        },
        {
          id: 'ma',
          label: '🩸 Bất Chấp Thủ Đoạn • Cưỡng Đoạt Cơ Duyên (Ma Đạo)',
          alignment: 'ma',
          hint: '+22 Ma Tính • +18 Điểm Hội Tụ • +90 Linh/Nguyên Thạch',
          outcomeText: `"Thiên đạo bất nhân, lấy vạn vật làm chó rơm!" — ${name} ra tay dứt khoát đoạt lấy toàn bộ tài nguyên, lợi ích đặt lên trên hết như một chân chính Ma Đầu!`,
          deltas: { destiny: 18, ma_tinh: 22, exp: 55, stones: 90 },
        },
        {
          id: 'ky',
          label: '🦊 Lặng Lẽ Quan Sát • Mượn Thế Ngư Ông Đắc Lợi',
          alignment: 'ky',
          hint: '+15 Cơ Duyên • +15 Điểm Hội Tụ • +50 Linh/Nguyên Thạch',
          outcomeText: `${name} án binh bất động chờ hai phe giao tranh rồi lặng lẽ thu vét tàn cuộc, vừa không kết oán vừa thu về cơ duyên lớn.`,
          deltas: { destiny: 15, co_duyen: 15, dao_tam: 5, ma_tinh: 5, exp: 35, stones: 50 },
        },
      ],
    };
  }

  // Các giai đoạn hội tụ theo Destiny Points (0-25, 25-50, 50-75, 75-99)
  if (dp < 25) {
    return {
      stageName: `Ải ${ch} • Sơ Nhập Tiên Đồ`,
      title: `Chương ${ch}: Bí Tịch Tàn Khuyết Trong Sơn Động`,
      boss,
      narrative: `Sau chuỗi giờ bế quan tập trung, thần thức của ${name} cảm ứng được một tòa cổ động phủ ẩn mình sau màn sương. Trên thạch đài đặt một cuộn ngọc giản phát sáng, nhưng xung quanh lại bị bao vây bởi tàn niệm Tâm Ma chuyên mê hoặc kẻ thiếu định lực.`,
      choices: [
        {
          id: 'chinh',
          label: '✨ Vận Chính Khí Thanh Tâm Phá Trận',
          alignment: 'chinh',
          hint: '+16 Đạo Tâm • +18 Điểm Hội Tụ • +50 Tu Vi',
          outcomeText: `${name} ngồi xếp bằng vận chuyển thanh tâm quyết, hóa giải hoàn toàn tàn niệm Tâm Ma và kế thừa truyền thừa một cách quang minh chính đại.`,
          deltas: { destiny: 18, dao_tam: 16, co_duyen: 8, exp: 50, stones: 40 },
        },
        {
          id: 'ma',
          label: '🔥 Thôn Phệ Tàn Niệm Tâm Ma Làm Dưỡng Liệu',
          alignment: 'ma',
          hint: '+20 Ma Tính • +18 Điểm Hội Tụ • +80 Tu Vi',
          outcomeText: `${name} cười lạnh, trực tiếp dùng bí thuật luyện hóa chính tàn niệm Tâm Ma thành lực lượng cho bản thân. Tu vi tăng vọt nhưng sát khí quanh thân càng thêm nồng đậm!`,
          deltas: { destiny: 18, ma_tinh: 20, exp: 80, stones: 50 },
        },
      ],
    };
  }

  if (dp < 55) {
    return {
      stageName: `Ải ${ch} • Phong Ba Ngũ Vực`,
      title: `Chương ${ch}: Đấu Giá Hội Vạn Bảo & Mưu Đồ Ngầm`,
      boss,
      narrative: `Tại phường thị lớn nhất vùng, một bảo vật thượng cổ có khả năng dẫn động Thiên Mệnh xuất hiện. Các đại thế lực Chính – Ma đều đổ dồn ánh mắt. ${name} nhận ra một trưởng lão danh môn đang âm thầm bày sát cục phục kích ngoài thành.`,
      choices: [
        {
          id: 'chinh',
          label: '🛡️ Cứu Trợ Chính Đạo Đồng Minh & Chia Sẻ Cơ Duyên',
          alignment: 'chinh',
          hint: '+18 Đạo Tâm • +20 Điểm Hội Tụ • +60 Linh/Nguyên Thạch',
          outcomeText: `${name} ra tay tương trợ phá giải mai phục, kết giao hảo cảm với quần hùng chính đạo và nhận được phần thưởng hậu hĩnh.`,
          deltas: { destiny: 20, dao_tam: 18, co_duyen: 10, exp: 60, stones: 60 },
        },
        {
          id: 'ma',
          label: '🗡️ Tương Kế Tựu Kế • Đánh Úp Cả Hai Phe Đoạt Bảo',
          alignment: 'ma',
          hint: '+24 Ma Tính • +20 Điểm Hội Tụ • +110 Linh/Nguyên Thạch',
          outcomeText: `${name} tung tin giả dẫn hai bên tàn sát lẫn nhau, sau đó xuất thủ kết liễu gọn ghẽ và cuỗm trọn bảo vật rời đi trong đêm!`,
          deltas: { destiny: 20, ma_tinh: 24, co_duyen: 6, exp: 70, stones: 110 },
        },
        {
          id: 'ky',
          label: '🔮 Dùng Thần Thức Giải Mã Trận Pháp Lấy Mảnh Thiên Mệnh',
          alignment: 'ky',
          hint: '+18 Cơ Duyên • +20 Điểm Hội Tụ • +65 Tu Vi',
          outcomeText: `${name} bỏ qua tranh chấp bề nổi, âm thầm giải mã cổ trận dưới nền đấu giá đài và thu được mảnh vỡ Thiên Mệnh quý giá!`,
          deltas: { destiny: 20, co_duyen: 18, dao_tam: 6, ma_tinh: 6, exp: 65, stones: 75 },
        },
      ],
    };
  }

  return {
    stageName: `Ải ${ch} • Thiên Kiếp Hội Tụ`,
    title: `Chương ${ch}: Cửa Ải Tâm Ma & Lôi Kiếp Vấn Đạo`,
    boss,
    narrative: `Mây đen vần vũ phủ kín đỉnh Động Phủ! Mọi nhân quả mà ${name} gieo trồng từ ngày sơ nhập tiên đồ đến nay đều hội tụ thành một đạo **Vấn Tâm Thiên Kiếp**. Trước mắt hiện ra ảo ảnh vinh hoa phàm tục và tiếng thì thầm mời gọi bỏ học, buông xuôi...`,
    choices: [
      {
        id: 'chinh',
        label: '⚡ Giữ Vững Đạo Tâm • Chính Diện Độ Kiếp',
        alignment: 'chinh',
        hint: '+20 Đạo Tâm • +22 Điểm Hội Tụ • +90 Tu Vi',
        outcomeText: `"Đạo tâm như thiết, vạn kiếp bất ma!" — ${name} ngẩng đầu đón lôi kiếp, gột rửa hoàn toàn tạp niệm, tiến sát cánh cửa Đại Kết Cục!`,
        deltas: { destiny: 22, dao_tam: 20, co_duyen: 10, exp: 90, stones: 80 },
      },
      {
        id: 'ma',
        label: '🩸 Nghịch Thiên Phá Kiếp • Lấy Lôi Kiếp Luyện Thân',
        alignment: 'ma',
        hint: '+25 Ma Tính • +22 Điểm Hội Tụ • +100 Tu Vi',
        outcomeText: `"Thiên đạo muốn diệt ta? Vậy ta liền luyện hóa cả thiên kiếp này!" — ${name} cưỡng ép nuốt chửng thiên lôi, khí thế Ma Tôn chấn động cửu tiêu!`,
        deltas: { destiny: 22, ma_tinh: 25, co_duyen: 8, exp: 100, stones: 95 },
      },
    ],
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
