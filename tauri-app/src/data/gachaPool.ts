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
    avatar_id: 'pham-nhan-nam',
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
  lore?: string;
}

export const PET_POOL: PetTemplate[] = [
  // ==================== 3 UR — THÁI CỔ THẦN THÚ CHÍ TÔN (TƯ CHẤT XUẤT PHÁT CAO NHẤT, HIẾM NHẤT 0.8%) ====================
  {
    name: 'Thái Cổ Tổ Long',
    species: 'Tổ Long',
    element: 'Loi',
    rarity: 'UR',
    avatar: '🐉',
    hp: 295,
    atk: 96,
    def: 58,
    spd: 46,
    skill_name: 'Tổ Long Đế Kiếp • Phá Thiên',
    skill_description: 'Triệu hồi song trụ Huyết Kim Thần Lôi giáng xuống toàn sân, xuyên giáp tuyệt đối & chấn áp vạn thú',
    lore: 'Thuở Hồng Hoang khai thiên lập địa, Thái Cổ Tổ Long là vị Thủy Tổ đầu tiên của Long Tộc, thân dài vạn trượng quấn quanh Thái Dương Kim Luân. Mỗi tiếng long ngâm của nó đều dẫn động Cửu Thiên Huyết Lôi, khiến chư thiên vạn tộc run rẩy quy phục.',
  },
  {
    name: 'Bất Tử Phượng Hoàng',
    species: 'Phượng Hoàng',
    element: 'Hoa',
    rarity: 'UR',
    avatar: '🔥',
    hp: 265,
    atk: 102,
    def: 46,
    spd: 54,
    skill_name: 'Niết Bàn Phần Giới • Cửu Thiên',
    skill_description: 'Bùng phát Siêu Tân Tinh Phượng Hỏa thiêu rụi toàn sân, bạo sát cực đại & hấp thụ sinh lực bất tử',
    lore: 'Sinh ra từ ngọn lửa Niết Bàn đầu tiên trên Ngô Đồng Thần Thụ, Bất Tử Phượng Hoàng sở hữu chín chiếc lông đuôi rực cháy ánh đỏ kim bất diệt. Dù gặp kiếp nạn diệt thế, nó vẫn tắm lửa tái sinh mạnh mẽ hơn gấp bội, thiêu rụi mọi tà ma trong nháy mắt.',
  },
  {
    name: 'Hỗn Độn Bạch Trạch',
    species: 'Bạch Trạch',
    element: 'Thuy',
    rarity: 'UR',
    avatar: '✨',
    hp: 315,
    atk: 84,
    def: 68,
    spd: 44,
    skill_name: 'Bát Quái Thiên Cơ • Vạn Pháp Quy Tông',
    skill_description: 'Mở Thần Nhãn triển khai Bát Quái Tinh Trận đánh lan toàn sân, tạo đại hộ thuẫn & hồi sinh lực toàn đội',
    lore: 'Thụy Thú Chí Tôn thông hiểu vạn vật cổ kim trong Hồng Hoang. Con mắt thứ ba màu đỏ rực trên trán Hỗn Độn Bạch Trạch có thể nhìn thấu mọi sơ hở của địch nhân, xoay chuyển Bát Quái Thiên Cơ để che chở toàn bộ đội hình trước mọi lôi kiếp.',
  },
  {
    name: 'Thái Cổ Huyền Vũ',
    species: 'Huyền Vũ',
    element: 'Thuy',
    rarity: 'UR',
    avatar: '🛡️',
    hp: 365,
    atk: 78,
    def: 82,
    spd: 34,
    skill_name: 'Bắc Minh Huyền Thuẫn • Vạn Kiếp Bất Phá',
    skill_description: 'Triệu hồi Đại Trận Huyền Vũ khiêu khích toàn địch, dựng khiên bất hoại & phản chấn sát thương',
    lore: 'Thủy Tổ Bắc Phương Thánh Thú mang mai rùa hắc kim và linh xà thái cổ quấn quanh. Chỉ cần Thái Cổ Huyền Vũ án ngữ tiền tuyến, mọi sát chiêu của Cổ Tôn cũng khó lòng xuyên thủng Bắc Minh Huyền Thuẫn.',
  },

  // ==================== 7 SSR — THẦN THÚ CỔ ĐẠI ====================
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
    lore: 'Trấn giữ Nam Phương Ly Hỏa Giới, Chu Tước Thánh Điểu mang đôi cánh rực cháy ánh lửa tinh khiết đốt sạch tà ma. Tương truyền mỗi lần vỗ cánh tại Cửu Thiên, tàn tro rơi xuống hóa thành linh thảo cứu sống vạn sinh linh.',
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
    skill_description: 'Triệu hồi thiên lôi trấn áp đối thủ & cổ vũ đồng đội',
    lore: 'Đứng đầu Tứ Thánh Thú Đông Phương, Thái Cổ Thanh Long ẩn mình trong tầng mây sấm sét ngàn năm. Tiếng long ngâm của nó vang vọng khiến đồng đội hưng phấn tăng mạnh chiến lực và uy lực xuyên giáp.',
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
    skill_description: 'Mê hồn câm lặng địch & buff xuyên giáp bạo kích toàn đội',
    lore: 'Tu luyện suốt chín ngàn năm trên đỉnh Thanh Khâu, Cửu Vĩ Thiên Hồ có thể dệt nên mộng cảnh khiến cường địch câm lặng mất phương hướng. Ánh mắt phong tình của nó còn thổi bùng sát ý chí mạng cho cả đội hình.',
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
    skill_description: 'Khiêu khích hút đòn vào mình & dựng hộ trận phòng thủ toàn đội',
    lore: 'Thụy thú tối cao chỉ xuất thế khi minh chủ chân chính ra đời. Thân khoác vảy hỏa kim bất hoại, Hỏa Kỳ Lân sẵn sàng lao lên tuyến đầu hứng trọn hỏa lực địch và ban phước hộ thể cho toàn đội.',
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
    lore: 'Vỗ cánh một cái vượt chín vạn dặm, Kim Sí Đại Bằng Vương là bá chủ bầu trời Nam Cương. Lông vũ vàng ròng sắc bén như tiên kiếm có thể xé rách hộ thuẫn kiên cố nhất của các đại năng.',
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
    skill_description: 'Giáng lôi ấn khiến địch câm lặng bỏ lượt & phá giáp',
    lore: 'Thần long có cánh từng hộ tống cổ hoàng bình định thiên hạ thời thượng cổ. Tử Tiêu Lôi Ấn từ sừng rồng giáng xuống có thể phong ấn linh hải khiến kẻ địch câm lặng không kịp thi triển sát chiêu.',
  },
  {
    name: 'Trấn Nhạc Sơn Thần Thú',
    species: 'Sơn Thần Thú',
    element: 'Tho',
    rarity: 'SSR',
    avatar: '🪨',
    hp: 268,
    atk: 46,
    def: 54,
    spd: 22,
    skill_name: 'Thái Sơn Áp Đỉnh • Hộ Thuẫn',
    skill_description: 'Khiêu khích hút đòn toàn sân, dựng khiên nham thạch dày đặc & buff DEF toàn đội',
    lore: 'Cự thú hộ sơn trấn giữ Côn Lôn Thần Sơn từ thuở Hồng Hoang. Thân phủ giáp đá bazan bất hoại, mỗi bước chân của Trấn Nhạc Sơn Thần Thú đều khiến thiên địa rung chuyển và che chở toàn đội khỏi bão đạn.',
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
  {
    name: 'Kim Giáp Huyền Hùng',
    species: 'Huyền Hùng',
    element: 'Tho',
    rarity: 'SR',
    avatar: '🐻',
    hp: 210,
    atk: 38,
    def: 42,
    spd: 15,
    skill_name: 'Kim Sơn Trấn Nhạc',
    skill_description: 'Giáng đòn nặng ngàn cân tạo hộ thuẫn kim thạch',
  },
  {
    name: 'Tử Điện Thanh Loan',
    species: 'Tử Loan',
    element: 'Loi',
    rarity: 'SR',
    avatar: '🦅',
    hp: 158,
    atk: 50,
    def: 22,
    spd: 41,
    skill_name: 'Tử Lôi Lạc Vũ',
    skill_description: 'Phóng mưa lông sấm sét xuyên thủng hàng phòng ngự',
  },

  // ==================== 12 R — LINH THÚ KHỞI ĐẦU ====================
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
  {
    name: 'Thanh Phong Linh Hồ',
    species: 'Phong Hồ',
    element: 'Phong',
    rarity: 'R',
    avatar: '🦊',
    hp: 122,
    atk: 35,
    def: 15,
    spd: 32,
    skill_name: 'Thanh Phong Trảm',
    skill_description: 'Cuốn lốc xanh đánh nhanh phủ đầu đối thủ',
  },
  {
    name: 'Xích Hỏa Tiểu Lộc',
    species: 'Hỏa Lộc',
    element: 'Hoa',
    rarity: 'R',
    avatar: '🦌',
    hp: 142,
    atk: 32,
    def: 20,
    spd: 26,
    skill_name: 'Xích Diễm Hồi Sinh',
    skill_description: 'Hồi phục nhẹ đồng thời thiêu đốt kẻ thù',
  },
  {
    name: 'Băng Sương Sơn Hùng',
    species: 'Băng Hùng',
    element: 'Thuy',
    rarity: 'R',
    avatar: '🐻',
    hp: 175,
    atk: 29,
    def: 31,
    spd: 11,
    skill_name: 'Hàn Băng Chấn Địa',
    skill_description: 'Đập băng làm chậm tốc độ xuất chiêu địch',
  },
  {
    name: 'Kim Phong Tiểu Ưng',
    species: 'Kim Ưng',
    element: 'Kim',
    rarity: 'R',
    avatar: '🦅',
    hp: 116,
    atk: 39,
    def: 14,
    spd: 35,
    skill_name: 'Kim Vũ Sát Kích',
    skill_description: 'Lao xuống mổ xuyên giáp cực nhanh',
  },
  {
    name: 'Bích Ngọc Huyền Quy',
    species: 'Ngọc Quy',
    element: 'Moc',
    rarity: 'R',
    avatar: '🐢',
    hp: 184,
    atk: 20,
    def: 35,
    spd: 9,
    skill_name: 'Bích Ngọc Hộ Thuẫn',
    skill_description: 'Tạo lớp giáp ngọc hồi sinh lực qua mỗi lượt',
  },
  {
    name: 'Huyết Nha Tiểu Hổ',
    species: 'Huyết Hổ',
    element: 'Hoa',
    rarity: 'R',
    avatar: '🐯',
    hp: 132,
    atk: 37,
    def: 17,
    spd: 29,
    skill_name: 'Huyết Trảo Xé Giáp',
    skill_description: 'Vồ tới gây sát thương chí mạng và hút nhẹ HP',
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
  lore?: string;
  favorite_food: CoTrung['favorite_food'];
  food_needed: number;
}

export const GU_POOL: GuTemplate[] = [
  // ==================== 4 UR — CỬU CHUYỂN TIÊN CỔ CHÍ TÔN (TƯ CHẤT XUẤT PHÁT CAO NHẤT, HIẾM NHẤT 0.35%) ====================
  {
    name: 'Túc Mệnh Tiên Cổ',
    chuyen: 4,
    role: 'TanCong',
    rarity: 'UR',
    avatar: '🕸️',
    hp_bonus: 195,
    atk_bonus: 84,
    def_bonus: 54,
    spd_bonus: 48,
    skill_name: 'Thiên Mệnh Đoạn Tuyệt',
    skill_description: 'Dệt tơ đỏ trói buộc thiên mệnh, giáng sát thương chuẩn xuyên giáp + cường hóa toàn đội',
    lore: 'Truyền thuyết kể rằng trước khi Thiên Đình khai lập, Túc Mệnh Tiên Cổ vốn là sợi tơ huyết kim đầu tiên do Thiên Đạo se nên để định đoạt sinh tử vạn vật. Kẻ nào nắm giữ nó có thể cắt đứt nhân quả của địch nhân chỉ bằng một cái khẽ rung cánh, buộc cả Cổ Tôn cũng phải cúi đầu trước định mệnh.',
    favorite_food: 'LacPhachThuy',
    food_needed: 5,
  },
  {
    name: 'Hỗn Độn Đế Hoàng Cổ',
    chuyen: 4,
    role: 'TanCong',
    rarity: 'UR',
    avatar: '👑',
    hp_bonus: 220,
    atk_bonus: 98,
    def_bonus: 60,
    spd_bonus: 40,
    skill_name: 'Hỗn Độn Đế Uy • Diệt Thế',
    skill_description: 'Triệu hồi Hắc Động Hỗn Độn nghiền nát toàn sân, phá giáp & gây bạo sát hủy diệt',
    lore: 'Ra đời từ ranh giới Hỗn Độn ngoài Cửu Thiên, Hỗn Độn Đế Hoàng Cổ mang trên mình sáu cánh huyết kim và vương miện đạo ngân thái cổ. Tương truyền chỉ cần một tiếng gầm trầm đục của nó, cả một phúc địa Cổ Tiên liền sụp đổ thành hư vô đen kịt, vạn cổ trùng đều phủ phục xưng thần.',
    favorite_food: 'HoangKimDiep',
    food_needed: 5,
  },
  {
    name: 'Vĩnh Hằng Luân Hồi Cổ',
    chuyen: 4,
    role: 'TriLieu',
    rarity: 'UR',
    avatar: '☸️',
    hp_bonus: 210,
    atk_bonus: 80,
    def_bonus: 66,
    spd_bonus: 46,
    skill_name: 'Lục Đạo Luân Hồi • Nghịch Thời',
    skill_description: 'Xoay chuyển bánh xe Lục Đạo, đánh lan nghịch thời gian đồng thời hồi sinh lực lớn cho toàn đội',
    lore: 'Ẩn mình nơi thượng nguồn Quang Âm Trường Hà, Vĩnh Hằng Luân Hồi Cổ là hóa thân của vòng xoay sinh - tử - tái sinh bất tận. Mỗi khi bánh xe đỏ rực sau lưng nó xoay đủ một vòng, vết thương chí mạng của đồng minh lập tức đảo ngược về trạng thái viên mãn, còn kẻ thù bị cuốn vào vòng xoáy thời không vĩnh kiếp.',
    favorite_food: 'BachHoaMat',
    food_needed: 5,
  },
  {
    name: 'Thái Cổ Huyền Giáp Cổ',
    chuyen: 4,
    role: 'PhongThu',
    rarity: 'UR',
    avatar: '🛡️',
    hp_bonus: 260,
    atk_bonus: 72,
    def_bonus: 84,
    spd_bonus: 34,
    skill_name: 'Thái Cổ Huyền Giáp • Vạn Pháp Bất Xâm',
    skill_description: 'Khiêu khích toàn sân, dựng đại hộ thuẫn Kim Thạch & phản chấn sát thương cực đại',
    lore: 'Ngưng tụ từ vảy giáp của Thánh Thú Thái Cổ bị trấn áp dưới Cửu U Địa Mạch. Thái Cổ Huyền Giáp Cổ sở hữu mai lục giác hắc kim bất hoại, đứng ở tiền tuyến có thể một mình chống đỡ vạn đạo tiên pháp giáng xuống.',
    favorite_food: 'HoangKimDiep',
    food_needed: 5,
  },

  // ==================== 7 SSR — CỔ TRÙNG TRUYỀN KỲ / TIÊN CỔ PHÔI ====================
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
    skill_description: 'Cổ vũ toàn đội tăng mạnh ATK & Xuyên Giáp, hồi HP toàn sân',
    favorite_food: 'LacPhachThuy',
    food_needed: 4,
    lore: 'Chứa đựng một tia tàn ảnh của Thập Đại Kỳ Cổ — Xuân Thu Thiền. Dù chưa đạt Lục Chuyển Tiên Cổ, tiếng ve rung động Dòng Chảy Quang Âm vẫn đủ sức cổ vũ đồng đội tăng mạnh công phá và đảo ngược sinh tử trên chiến trường.',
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
    lore: 'Thánh vật của Lực Đạo thời thượng cổ từng một thời thống trị Trung Châu. Khi Cổ Sư dốc cạn tinh lực, Toàn Lực Dĩ Phó Cổ lập tức hiển hóa hư ảnh mãnh thú xé toạc mọi lớp giáp phòng ngự của đối phương.',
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
    skill_description: 'Khiêu khích hút đòn & dựng Thế Thủ giáp băng, đóng băng câm lặng địch',
    favorite_food: 'LacPhachThuy',
    food_needed: 4,
    lore: 'Kết tinh từ hàn tủy nghìn năm nơi Bắc Nguyên Băng Cốc. Băng Phách Tiên Cốt Cổ đứng vững ở tuyến đầu thu hút hỏa lực địch, dùng hàn khí Bắc Minh phong ấn thanh âm khiến kẻ thù câm lặng bỏ lượt.',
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
    lore: 'Tương truyền nở rộ từ giọt lệ máu của Hồng Liên Ma Tôn bên bờ Thời Gian Trường Hà. Từng cánh sen huyết lệ xoay tròn hút cạn sinh cơ kẻ địch để bồi bổ lại cho chủ nhân.',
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
    skill_description: 'Ru ngủ Câm Lặng địch bỏ lượt & buff Xuyên Giáp + Bạo Kích toàn đội',
    favorite_food: 'BachHoaMat',
    food_needed: 4,
    lore: 'Sinh linh thần bí du hành giữa mộng giới và thực tại. Chỉ một cái vỗ cánh phấn hoa đủ khiến cường địch chìm vào mộng mị câm lặng bỏ lượt, đồng thời mở ra khe nứt hư không cho toàn đội xuyên giáp bạo sát.',
  },
  {
    name: 'Lôi Đình Diệt Hồn Cổ',
    chuyen: 3,
    role: 'TanCong',
    rarity: 'SSR',
    avatar: '⚡',
    hp_bonus: 118,
    atk_bonus: 68,
    def_bonus: 28,
    spd_bonus: 36,
    skill_name: 'Cửu Tiêu Thần Lôi Cổ',
    skill_description: 'Lôi âm phong hồn khiến địch Câm Lặng bỏ lượt & giáng sét phá giáp',
    favorite_food: 'HoangKimDiep',
    food_needed: 4,
    lore: 'Ngưng tụ từ tia Lôi Kiếp cuối cùng của Lục Chuyển Cổ Tiên độ kiếp thất bại. Tiếng sấm tím gầm vang từ Lôi Đình Diệt Hồn Cổ trực tiếp làm tê liệt thần thức khiến kẻ địch câm lặng không thể ra tay.',
  },
  {
    name: 'Bất Hoại Huyền Quy Cổ',
    chuyen: 3,
    role: 'PhongThu',
    rarity: 'SSR',
    avatar: '🐢',
    hp_bonus: 172,
    atk_bonus: 38,
    def_bonus: 66,
    spd_bonus: 16,
    skill_name: 'Huyền Quy Bất Hoại Trận',
    skill_description: 'Khiêu khích hút đòn, tạo khiên băng giáp dày đặc & tăng phòng ngự toàn đội',
    favorite_food: 'LacPhachThuy',
    food_needed: 4,
    lore: 'Sinh ra nơi đáy biển Bắc Minh sâu vạn trượng, Bất Hoại Huyền Quy Cổ mang lớp giáp huyền tinh cứng hơn thiên thạch. Khi kích hoạt, nó hóa thành bức tường thành kiên cố bảo vệ toàn bộ Cổ Trùng phía sau.',
  },

  // ==================== 8 SR — CỔ TRÙNG THƯỢNG PHẨM ====================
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
  {
    name: 'Kim Cang Bất Hoại Cổ',
    chuyen: 2,
    role: 'PhongThu',
    rarity: 'SR',
    avatar: '🛡️',
    hp_bonus: 122,
    atk_bonus: 22,
    def_bonus: 48,
    spd_bonus: 8,
    skill_name: 'Kim Cang Hộ Thể',
    skill_description: 'Hóa giáp vàng bất hoại phản lại sát thương địch',
    favorite_food: 'HoangKimDiep',
    food_needed: 3,
  },
  {
    name: 'Hàn Sương Mị Điệp Cổ',
    chuyen: 2,
    role: 'HoTro',
    rarity: 'SR',
    avatar: '❄️',
    hp_bonus: 82,
    atk_bonus: 38,
    def_bonus: 20,
    spd_bonus: 28,
    skill_name: 'Băng Phong Điệp Vũ',
    skill_description: 'Rải sương lạnh giảm thủ đối phương & tăng nộ đồng minh',
    favorite_food: 'LacPhachThuy',
    food_needed: 3,
  },

  // ==================== 12 R — PHÀM CỔ KHỞI ĐẦU ====================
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
  {
    name: 'Xích Viêm Hỏa Cổ',
    chuyen: 1,
    role: 'TanCong',
    rarity: 'R',
    avatar: '🔥',
    hp_bonus: 42,
    atk_bonus: 29,
    def_bonus: 8,
    spd_bonus: 13,
    skill_name: 'Xích Hỏa Phun Trào',
    skill_description: 'Phun tia lửa đỏ thiêu đốt giáp kẻ địch',
    favorite_food: 'NguyetLanDiep',
    food_needed: 3,
  },
  {
    name: 'Thanh Phong Dực Cổ',
    chuyen: 1,
    role: 'ThanPhap',
    rarity: 'R',
    avatar: '🌪️',
    hp_bonus: 38,
    atk_bonus: 24,
    def_bonus: 9,
    spd_bonus: 22,
    skill_name: 'Phong Dực Tật Hành',
    skill_description: 'Tăng mạnh tốc độ ra đòn chớp nhoáng',
    favorite_food: 'ThanhTrucTuu',
    food_needed: 3,
  },
  {
    name: 'Băng Châm Cổ',
    chuyen: 1,
    role: 'TanCong',
    rarity: 'R',
    avatar: '🧊',
    hp_bonus: 40,
    atk_bonus: 27,
    def_bonus: 10,
    spd_bonus: 15,
    skill_name: 'Hàn Băng Châm Kích',
    skill_description: 'Bắn hàng loạt kim băng xuyên thấu mục tiêu',
    favorite_food: 'LacPhachThuy',
    food_needed: 3,
  },
  {
    name: 'Thạch Bì Cổ',
    chuyen: 1,
    role: 'PhongThu',
    rarity: 'R',
    avatar: '🪨',
    hp_bonus: 88,
    atk_bonus: 9,
    def_bonus: 32,
    spd_bonus: 3,
    skill_name: 'Nham Thạch Ngưng Giáp',
    skill_description: 'Phủ lớp đá cứng tăng phòng ngự đáng kể',
    favorite_food: 'HacTruNhuc',
    food_needed: 3,
  },
  {
    name: 'Mộc Linh Dưỡng Cổ',
    chuyen: 1,
    role: 'TriLieu',
    rarity: 'R',
    avatar: '🌿',
    hp_bonus: 70,
    atk_bonus: 12,
    def_bonus: 18,
    spd_bonus: 11,
    skill_name: 'Thảo Mộc Hồi Nguyên',
    skill_description: 'Dưỡng sinh hồi phục nhẹ mỗi hiệp đấu',
    favorite_food: 'BachHoaMat',
    food_needed: 3,
  },
  {
    name: 'Hắc Vụ Độc Cổ',
    chuyen: 1,
    role: 'DocSat',
    rarity: 'R',
    avatar: '☠️',
    hp_bonus: 44,
    atk_bonus: 25,
    def_bonus: 8,
    spd_bonus: 14,
    skill_name: 'Hắc Vụ Ăn Mòn',
    skill_description: 'Thả sương độc rút máu đối phương liên tục',
    favorite_food: 'ThienNienDoc',
    food_needed: 3,
  },
  {
    name: 'Kim Nhận Cổ',
    chuyen: 1,
    role: 'TanCong',
    rarity: 'R',
    avatar: '⚔️',
    hp_bonus: 46,
    atk_bonus: 31,
    def_bonus: 10,
    spd_bonus: 12,
    skill_name: 'Canh Kim Lợi Nhận',
    skill_description: 'Chém lưỡi đao kim khí sắc bén xuyên giáp',
    favorite_food: 'HoangKimDiep',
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
    max_exp: computePetMaxExp(1, t.rarity),
    hp: t.hp,
    max_hp: t.hp,
    atk: t.atk,
    def: t.def,
    spd: t.spd,
    skill_name: t.skill_name,
    skill_description: t.skill_description,
    lore: t.lore,
  };
}

export function getPetLoreByName(name: string): string {
  const clean = name
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .trim();
  const cleanLower = clean.toLowerCase();
  const found = PET_POOL.find(
    (t) => t.name.toLowerCase() === cleanLower || cleanLower.includes(t.species.toLowerCase())
  );
  if (found?.lore) return found.lore;
  if (found) {
    return `${found.name} thuộc dòng dõi ${found.species} mang linh khí hệ ${found.element} (${found.rarity}). Thuở hồng hoang từng ẩn tu nơi sơn mạch linh tuyền, mỗi khi xuất trận thường thi triển [${found.skill_name}] — ${found.skill_description.toLowerCase()}, trở thành trợ thủ trung thành trên con đường chứng đạo.`;
  }
  return `${clean} là Linh Thú hữu duyên đồng hành cùng tu sĩ, hấp thu linh khí thiên địa mà trưởng thành qua từng trận chiến.`;
}

function instantiateGu(t: GuTemplate): CoTrung {
  const maxExp = computeGuMaxExp(t.chuyen, 0, t.rarity);
  return {
    id: crypto.randomUUID(),
    name: t.name,
    chuyen: t.chuyen,
    sub_stage: 0,
    role: t.role,
    rarity: t.rarity,
    hp_bonus: t.hp_bonus,
    atk_bonus: t.atk_bonus,
    def_bonus: t.def_bonus,
    spd_bonus: t.spd_bonus,
    skill_name: t.skill_name,
    skill_description: t.skill_description,
    lore: t.lore || getGuLoreByName(t.name),
    favorite_food: t.favorite_food,
    current_food_eaten: 0,
    food_needed_for_evolution: t.food_needed,
    exp: 0,
    max_exp: maxExp,
    is_dormant: false,
    level_schema_version: 5,
  };
}

export function getGuLoreByName(name: string): string {
  const clean = stripGuDecorators(name);
  const cleanLower = clean.toLowerCase();
  const found = GU_POOL.find((t) => stripGuDecorators(t.name).toLowerCase() === cleanLower);
  if (found?.lore) return found.lore;
  if (found) {
    const roleLabel =
      found.role === 'TanCong'
        ? 'công sát chủ lực'
        : found.role === 'PhongThu'
        ? 'hộ thể kiên cố'
        : found.role === 'TriLieu'
        ? 'chữa lành & dưỡng hồn'
        : found.role === 'DocSat'
        ? 'độc công ăn mòn'
        : 'hỗ trợ chiến thuật';
    return `${found.name} là loại kỳ cổ phẩm chất ${found.rarity} chuyên về ${roleLabel}, từng được luyện chế từ tinh hoa thảo mộc và sát khí cổ giới. Khi Cổ Sư rót chân nguyên thúc động [${found.skill_name}], nó bộc phát uy năng "${found.skill_description}", cực kỳ lợi hại khi phối hợp thành Sát Chiêu hợp kích.`;
  }
  return `${clean} là Cổ Trùng ẩn chứa đạo ngân cổ giới, càng cho ăn đúng kỳ vật càng bộc phát uy lực kinh người trong Không Khiếu.`;
}

export const GU_SUB_STAGES = [
  'Sơ Giai',
  'Trung Giai',
  'Cao Giai',
  'Đỉnh Phong',
  'Đại Viên Mãn',
] as const;

export function getRarityExpMultiplier(rarity?: Rarity): number {
  if (rarity === 'LR') return 2.4;
  if (rarity === 'UR') return 2.0;
  if (rarity === 'SSR') return 1.55;
  if (rarity === 'SR') return 1.25;
  return 1.0;
}

export function computePetMaxExp(level: number, rarity?: Rarity): number {
  const safeLv = Math.max(1, Math.floor(level || 1));
  return Math.round(100 * Math.pow(1.25, safeLv - 1) * getRarityExpMultiplier(rarity));
}

export function computeGuMaxExp(chuyen: number, subStage: number, rarity?: Rarity): number {
  const safeC = Math.max(1, Math.min(10, Math.floor(chuyen || 1)));
  const safeS = Math.max(0, Math.min(4, Math.floor(subStage || 0)));
  const base = 120 * Math.pow(1.42, safeC - 1) + safeS * (40 + safeC * 12);
  return Math.round(base * getRarityExpMultiplier(rarity));
}

const CURRENT_GU_LEVEL_SCHEMA = 5;

function stripGuDecorators(name: string): string {
  return name
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .trim();
}

function findGuTemplate(gu: CoTrung): GuTemplate | undefined {
  const cleanLower = stripGuDecorators(gu.name).toLowerCase();
  if (cleanLower.includes('đồng cốt')) {
    return GU_POOL.find((t) => t.name === 'Thiết Bì Cổ');
  }
  if (cleanLower.includes('nguyệt mang') && gu.rarity === 'R') {
    return GU_POOL.find((t) => t.name === 'Nguyệt Quang Cổ');
  }
  return GU_POOL.find((t) => stripGuDecorators(t.name).toLowerCase() === cleanLower);
}

function rarityRank(r?: Rarity): number {
  if (r === 'LR') return 4;
  if (r === 'UR') return 3;
  if (r === 'SSR') return 2;
  if (r === 'SR') return 1;
  return 0;
}

/**
 * Chuẩn hóa Cổ Trùng từ bản lưu cũ (nâng thẳng 1 bậc = +1 Chuyển) về đúng cấp độ chuẩn hiện tại
 * (mỗi Chuyển gồm 5 tiểu giai: Sơ Giai -> Trung Giai -> Cao Giai -> Đỉnh Phong -> Đại Viên Mãn),
 * đồng thời tính lại đúng chỉ số, tên hiển thị và số thức ăn yêu cầu theo mốc chuẩn.
 */
export function normalizeGuToCurrentLevelSchema(gu: CoTrung): { gu: CoTrung; changed: boolean } {
  const tpl = findGuTemplate(gu);
  const baseChuyen = tpl
    ? tpl.chuyen
    : gu.rarity === 'UR' || gu.rarity === 'LR'
    ? 4
    : gu.rarity === 'SSR'
    ? 3
    : gu.rarity === 'SR'
    ? 2
    : 1;

  // Nếu đã chuẩn hóa schema v5 (5 tiểu giai + EXP theo tư chất + cân bằng 8 phần) rồi, chỉ kiểm tra biên an toàn
  if (gu.level_schema_version === CURRENT_GU_LEVEL_SCHEMA) {
    const safeChuyen = Math.max(baseChuyen, Math.min(10, Math.floor(gu.chuyen || baseChuyen)));
    const safeSub = Math.max(0, Math.min(4, Math.floor(gu.sub_stage || 0)));
    const expectedMaxExp = computeGuMaxExp(safeChuyen, safeSub, gu.rarity || tpl?.rarity);
    const safeExp = Math.max(0, Math.min(expectedMaxExp, Math.floor(gu.exp || 0)));
    if (
      safeChuyen !== gu.chuyen ||
      safeSub !== gu.sub_stage ||
      expectedMaxExp !== gu.max_exp ||
      safeExp !== gu.exp
    ) {
      return {
        changed: true,
        gu: {
          ...gu,
          chuyen: safeChuyen,
          sub_stage: safeSub,
          exp: safeExp,
          max_exp: expectedMaxExp,
        },
      };
    }
    return { gu, changed: false };
  }

  // Nếu đã ở schema v2, v3 hoặc v4 -> chuẩn hóa lại chỉ số hợp nhất 8-phần & EXP theo tư chất lên v5
  if (
    gu.level_schema_version === 2 ||
    gu.level_schema_version === 3 ||
    gu.level_schema_version === 4
  ) {
    const safeChuyen = Math.max(baseChuyen, Math.min(10, Math.floor(gu.chuyen || baseChuyen)));
    const safeSub = Math.max(0, Math.min(4, Math.floor(gu.sub_stage || 0)));
    const expectedMaxExp = computeGuMaxExp(safeChuyen, safeSub, gu.rarity || tpl?.rarity);
    const ratio =
      gu.food_needed_for_evolution > 0
        ? Math.min(1, Math.max(0, (gu.current_food_eaten || 0) / gu.food_needed_for_evolution))
        : 0;
    const migratedExp = Math.max(gu.exp || 0, Math.round(ratio * expectedMaxExp));

    // Tính lại chỉ số chuẩn từ gốc template với hệ số hợp nhất mới (+4% / +6% -> con R lên SSR bằng ~8 phần SSR gốc!)
    let nextHp = gu.hp_bonus;
    let nextAtk = gu.atk_bonus;
    let nextDef = gu.def_bonus;
    let nextSpd = gu.spd_bonus;
    if (tpl) {
      let hp = tpl.hp_bonus;
      let atk = tpl.atk_bonus;
      let def = tpl.def_bonus;
      let spd = tpl.spd_bonus;
      const stepsDone = Math.max(0, (safeChuyen - baseChuyen) * 5 + safeSub);
      for (let s = 0; s < stepsDone; s++) {
        if (s % 5 === 4) {
          atk += 32;
          def += 24;
          hp += 68;
        } else {
          atk += 10;
          def += 8;
          hp += 22;
        }
      }
      const baseQualityIdx = rarityRank(tpl.rarity) * 4;
      const curQualityIdx = rarityRank(gu.rarity || tpl.rarity) * 4 + Math.max(0, Math.min(3, Math.floor(gu.quality_plus || 0)));
      const fusionSteps = Math.max(0, curQualityIdx - baseQualityIdx);
      for (let f = 0; f < fusionSteps; f++) {
        const isTierUp = (baseQualityIdx + f + 1) % 4 === 0;
        const mult = isTierUp ? 1.06 : 1.04;
        hp = Math.round(hp * mult) + 3;
        atk = Math.round(atk * mult) + 1;
        def = Math.round(def * mult) + 1;
        spd += 1;
      }
      const evoStage = (gu.evolution_stage || 0) as 0 | 1 | 2;
      if (evoStage >= 1) {
        hp = Math.round(hp * 1.35);
        atk = Math.round(atk * 1.35);
        def = Math.round(def * 1.3);
        spd += 6;
      }
      if (evoStage >= 2) {
        hp = Math.round(hp * 1.55);
        atk = Math.round(atk * 1.55);
        def = Math.round(def * 1.45);
        spd += 10;
      }
      nextHp = hp;
      nextAtk = atk;
      nextDef = def;
      nextSpd = spd;
    }

    return {
      changed: true,
      gu: {
        ...gu,
        chuyen: safeChuyen,
        sub_stage: safeSub,
        hp_bonus: nextHp,
        atk_bonus: nextAtk,
        def_bonus: nextDef,
        spd_bonus: nextSpd,
        exp: Math.min(expectedMaxExp, migratedExp),
        max_exp: expectedMaxExp,
        level_schema_version: CURRENT_GU_LEVEL_SCHEMA,
      },
    };
  }

  // Quy đổi số lần nâng cấp cũ (mỗi lần cũ nhảy 1 Chuyển) thành số bước Tiểu Giai chuẩn (5 bước = 1 Chuyển)
  const oldChuyen = Math.max(baseChuyen, Math.floor(gu.chuyen || baseChuyen));
  const legacyChuyenJumps = Math.max(0, oldChuyen - baseChuyen);
  const existingSub = Math.max(0, Math.min(4, Math.floor(gu.sub_stage || 0)));
  const totalSteps = legacyChuyenJumps + existingSub;

  const targetChuyen = Math.min(10, baseChuyen + Math.floor(totalSteps / 5));
  const targetSubStage = targetChuyen >= 10 ? 4 : totalSteps % 5;

  // Tính lại chỉ số và thức ăn yêu cầu chuẩn từ gốc template + đúng số bước nâng cấp
  let hp = tpl ? tpl.hp_bonus : Math.max(35, Math.round(gu.hp_bonus));
  let atk = tpl ? tpl.atk_bonus : Math.max(12, Math.round(gu.atk_bonus));
  let def = tpl ? tpl.def_bonus : Math.max(8, Math.round(gu.def_bonus));
  let spd = tpl ? tpl.spd_bonus : Math.max(6, Math.round(gu.spd_bonus));
  let foodNeeded = tpl ? tpl.food_needed : 3;

  const appliedSteps = Math.min(totalSteps, (10 - baseChuyen) * 5 + 4);
  for (let s = 0; s < appliedSteps; s++) {
    if (s % 5 === 4) {
      foodNeeded = Math.floor(foodNeeded * 1.45) + 3;
      atk += 32;
      def += 24;
      hp += 68;
    } else {
      foodNeeded += 2;
      atk += 10;
      def += 8;
      hp += 22;
    }
  }

  // Giữ nguyên các bậc Hợp Nhất Phẩm Chất (R/SR+ -> SR++ -> SR+++ -> SSR...) nếu người chơi đã hợp nhất
  const baseRarity: Rarity = tpl ? tpl.rarity : gu.rarity || 'R';
  const curRarity: Rarity = gu.rarity || baseRarity;
  const curPlus = Math.max(0, Math.min(3, Math.floor(gu.quality_plus || 0)));
  const baseQualityIdx = rarityRank(baseRarity) * 4;
  const curQualityIdx = rarityRank(curRarity) * 4 + curPlus;
  const fusionSteps = Math.max(0, curQualityIdx - baseQualityIdx);
  for (let f = 0; f < fusionSteps; f++) {
    const isTierUp = (baseQualityIdx + f + 1) % 4 === 0;
    const mult = isTierUp ? 1.06 : 1.04;
    hp = Math.round(hp * mult) + 3;
    atk = Math.round(atk * mult) + 1;
    def = Math.round(def * mult) + 1;
    spd += 1;
  }

  // Giữ nguyên Tiến Hóa Bậc 2 (Cổ Vương) / Bậc 3 (Tiên Cổ) nếu người chơi đã tiêu nguyên liệu tiến hóa
  const evoStage = (gu.evolution_stage || 0) as 0 | 1 | 2;
  if (evoStage >= 1) {
    hp = Math.round(hp * 1.35);
    atk = Math.round(atk * 1.35);
    def = Math.round(def * 1.3);
    spd += 6;
  }
  if (evoStage >= 2) {
    hp = Math.round(hp * 1.55);
    atk = Math.round(atk * 1.55);
    def = Math.round(def * 1.45);
    spd += 10;
  }

  // Chuẩn hóa lại tên hiển thị theo đúng targetChuyen & evolution_stage
  const baseDisplayName = tpl ? tpl.name : stripGuDecorators(gu.name);
  const cleanBase = stripGuDecorators(baseDisplayName);
  let normalizedName = baseDisplayName;
  if (targetChuyen > baseChuyen) {
    if (cleanBase.includes('Nguyệt Quang') && targetChuyen === 2) {
      normalizedName = 'Nguyệt Mang Cổ (Nhị Chuyển)';
    } else if (cleanBase.includes('Thiết Bì') && targetChuyen === 2) {
      normalizedName = 'Đồng Cốt Cổ (Nhị Chuyển)';
    } else {
      normalizedName = `${cleanBase} (Chuyển ${targetChuyen})`;
    }
  }
  if (evoStage === 1) normalizedName = `${normalizedName} [Cổ Vương]`;
  else if (evoStage === 2) normalizedName = `${normalizedName} [Tiên Cổ]`;

  const targetMaxExp = computeGuMaxExp(targetChuyen, targetSubStage, gu.rarity || tpl?.rarity);
  const foodRatio =
    foodNeeded > 0 ? Math.min(1, Math.max(0, (gu.current_food_eaten || 0) / foodNeeded)) : 0;

  return {
    changed: true,
    gu: {
      ...gu,
      name: normalizedName,
      chuyen: targetChuyen,
      sub_stage: targetSubStage,
      hp_bonus: tpl ? hp : gu.hp_bonus,
      atk_bonus: tpl ? atk : gu.atk_bonus,
      def_bonus: tpl ? def : gu.def_bonus,
      spd_bonus: tpl ? spd : gu.spd_bonus,
      food_needed_for_evolution: foodNeeded,
      current_food_eaten: Math.max(0, Math.min(gu.current_food_eaten || 0, foodNeeded)),
      exp: Math.round(foodRatio * targetMaxExp),
      max_exp: targetMaxExp,
      level_schema_version: CURRENT_GU_LEVEL_SCHEMA,
    },
  };
}

export function normalizeProfileGuLevels(profile: PlayerProfile): {
  profile: PlayerProfile;
  normalizedCount: number;
  adjustedLevelCount: number;
} {
  let normalizedCount = 0;
  let adjustedLevelCount = 0;

  const mapList = (list?: CoTrung[]): CoTrung[] => {
    if (!list || list.length === 0) return list || [];
    return list.map((g) => {
      const res = normalizeGuToCurrentLevelSchema(g);
      if (res.changed) {
        normalizedCount += 1;
        if (res.gu.chuyen !== g.chuyen || (res.gu.sub_stage || 0) !== (g.sub_stage || 0)) {
          adjustedLevelCount += 1;
        }
      }
      return res.gu;
    });
  };

  const nextActive = mapList(profile.active_gus);
  const nextStorage = mapList(profile.gu_storage);

  if (normalizedCount === 0) {
    return { profile, normalizedCount: 0, adjustedLevelCount: 0 };
  }

  return {
    normalizedCount,
    adjustedLevelCount,
    profile: {
      ...profile,
      active_gus: nextActive,
      gu_storage: nextStorage,
    },
  };
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export interface RotatingBannerDef {
  id: string;
  title: string;
  subtitle: string;
  urName: string;
  ssrNames: [string, string];
  srNames: [string, string];
  accentClass: string;
}

export interface BannerRateEntry {
  name: string;
  rarity: Rarity;
  ratePercent: number;
  rateUp: boolean;
  subtitle: string;
}

const COSU_BANNERS: RotatingBannerDef[] = [
  {
    id: 'cosu-tuc-menh',
    title: 'Thiên Mệnh Tỏa Án',
    subtitle: 'UR Túc Mệnh Tiên Cổ + 2 SSR Xuân Thu & Mộng Điệp + 2 SR Rate-Up',
    urName: 'Túc Mệnh Tiên Cổ',
    ssrNames: ['Xuân Thu Thiền (Tàn Ảnh)', 'Hư Không Mộng Điệp Cổ'],
    srNames: ['Nguyệt Mang Cổ', 'Ám Ảnh Độn Cổ'],
    accentClass: 'from-rose-950/80 via-[#1b0c18] to-amber-950/60 border-rose-400/50',
  },
  {
    id: 'cosu-hon-don',
    title: 'Hỗn Độn Đế Uy',
    subtitle: 'UR Hỗn Độn Đế Hoàng Cổ + 2 SSR Toàn Lực & Lôi Đình + 2 SR Rate-Up',
    urName: 'Hỗn Độn Đế Hoàng Cổ',
    ssrNames: ['Toàn Lực Dĩ Phó Cổ', 'Lôi Đình Diệt Hồn Cổ'],
    srNames: ['Bích Độc Xà Cổ', 'Kim Cang Bất Hoại Cổ'],
    accentClass: 'from-amber-950/80 via-[#1d110a] to-rose-950/60 border-amber-400/50',
  },
  {
    id: 'cosu-luan-hoi',
    title: 'Vĩnh Hằng Luân Hồi',
    subtitle: 'UR Vĩnh Hằng Luân Hồi Cổ + 2 SSR Băng Phách & Hồng Liên + 2 SR Rate-Up',
    urName: 'Vĩnh Hằng Luân Hồi Cổ',
    ssrNames: ['Băng Phách Tiên Cốt Cổ', 'Hồng Liên Huyết Lệ Cổ'],
    srNames: ['Thanh Liên Hồi Xuân Cổ', 'Hàn Sương Mị Điệp Cổ'],
    accentClass: 'from-purple-950/80 via-[#140c24] to-cyan-950/60 border-purple-400/50',
  },
  {
    id: 'cosu-huyen-giap',
    title: 'Thái Cổ Huyền Giáp',
    subtitle: 'UR Thái Cổ Huyền Giáp Cổ + 2 SSR Bất Hoại Huyền Quy & Toàn Lực + 2 SR Rate-Up',
    urName: 'Thái Cổ Huyền Giáp Cổ',
    ssrNames: ['Bất Hoại Huyền Quy Cổ', 'Toàn Lực Dĩ Phó Cổ'],
    srNames: ['Bạch Cốt Thuẫn Cổ', 'Kim Cang Bất Hoại Cổ'],
    accentClass: 'from-amber-950/80 via-[#121614] to-emerald-950/60 border-amber-400/50',
  },
];

const NGUTHU_BANNERS: RotatingBannerDef[] = [
  {
    id: 'nguthu-to-long',
    title: 'Thái Cổ Long Đình',
    subtitle: 'UR Thái Cổ Tổ Long + 2 SSR Thanh Long & Ứng Long + 2 SR Rate-Up',
    urName: 'Thái Cổ Tổ Long',
    ssrNames: ['Thái Cổ Thanh Long', 'Thái Huyền Ứng Long'],
    srNames: ['Bạch Hổ U Minh', 'Lôi Điện Linh Miêu'],
    accentClass: 'from-amber-950/80 via-[#131d19] to-cyan-950/60 border-amber-400/50',
  },
  {
    id: 'nguthu-phuong-hoang',
    title: 'Niết Bàn Phần Thiên',
    subtitle: 'UR Bất Tử Phượng Hoàng + 2 SSR Chu Tước & Kỳ Lân + 2 SR Rate-Up',
    urName: 'Bất Tử Phượng Hoàng',
    ssrNames: ['Chu Tước Thánh Điểu', 'Hỏa Kỳ Lân Thánh Thú'],
    srNames: ['Xích Giao Huyết Long', 'Tử Điện Thanh Loan'],
    accentClass: 'from-rose-950/80 via-[#1c0f0b] to-amber-950/60 border-rose-400/50',
  },
  {
    id: 'nguthu-bach-trach',
    title: 'Bát Quái Thụy Thú',
    subtitle: 'UR Hỗn Độn Bạch Trạch + 2 SSR Thiên Hồ & Đại Bằng + 2 SR Rate-Up',
    urName: 'Hỗn Độn Bạch Trạch',
    ssrNames: ['Cửu Vĩ Thiên Hồ', 'Kim Sí Đại Bằng Vương'],
    srNames: ['Băng Tinh Huyền Quy', 'Băng Loan Tiên Điểu'],
    accentClass: 'from-cyan-950/80 via-[#0d1920] to-emerald-950/60 border-cyan-400/50',
  },
  {
    id: 'nguthu-huyen-vu',
    title: 'Bắc Minh Huyền Vũ',
    subtitle: 'UR Thái Cổ Huyền Vũ + 2 SSR Trấn Nhạc & Thanh Long + 2 SR Rate-Up',
    urName: 'Thái Cổ Huyền Vũ',
    ssrNames: ['Trấn Nhạc Sơn Thần Thú', 'Thái Cổ Thanh Long'],
    srNames: ['Băng Tinh Huyền Quy', 'Kim Giáp Huyền Hùng'],
    accentClass: 'from-sky-950/80 via-[#0c1522] to-amber-950/60 border-sky-400/50',
  },
];

export function getRotatingBanners(faction: Faction): RotatingBannerDef[] {
  return faction === 'NguThu' ? NGUTHU_BANNERS : COSU_BANNERS;
}

export function getActiveBannerSchedule(
  faction: Faction,
  nowMs: number = Date.now()
): {
  banners: RotatingBannerDef[];
  activeIndex: number;
  activeBanner: RotatingBannerDef;
  msUntilNextRotation: number;
} {
  const banners = getRotatingBanners(faction);
  const DAY_MS = 24 * 60 * 60 * 1000;
  const bucket = Math.floor(nowMs / DAY_MS);
  const activeIndex = bucket % banners.length;
  const msUntilNextRotation = (bucket + 1) * DAY_MS - nowMs;
  return {
    banners,
    activeIndex,
    activeBanner: banners[activeIndex],
    msUntilNextRotation,
  };
}

function buildCompanionReward(
  faction: Faction,
  rarity: Rarity,
  featuredBanner?: RotatingBannerDef
): GachaReward {
  if (faction === 'NguThu') {
    let candidates = PET_POOL.filter((p) => p.rarity === rarity);
    if (featuredBanner && rarity === 'UR') {
      const exactUr = candidates.filter((p) => p.name === featuredBanner.urName);
      const offUrs = candidates.filter((p) => p.name !== featuredBanner.urName);
      if (Math.random() < 5 / 7 && exactUr.length > 0) {
        candidates = exactUr;
      } else if (offUrs.length > 0) {
        candidates = offUrs;
      }
    } else if (featuredBanner && rarity === 'SSR' && Math.random() < 0.75) {
      const featuredSsrs = candidates.filter((p) =>
        featuredBanner.ssrNames.includes(p.name)
      );
      if (featuredSsrs.length > 0) candidates = featuredSsrs;
    } else if (featuredBanner && rarity === 'SR' && Math.random() < 0.6) {
      const featuredSrs = candidates.filter((p) =>
        featuredBanner.srNames.includes(p.name)
      );
      if (featuredSrs.length > 0) candidates = featuredSrs;
    }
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
    let candidates = GU_POOL.filter((g) => g.rarity === rarity);
    if (featuredBanner && rarity === 'UR') {
      const exactUr = candidates.filter((g) => g.name === featuredBanner.urName);
      const offUrs = candidates.filter((g) => g.name !== featuredBanner.urName);
      if (Math.random() < 5 / 7 && exactUr.length > 0) {
        candidates = exactUr;
      } else if (offUrs.length > 0) {
        candidates = offUrs;
      }
    } else if (featuredBanner && rarity === 'SSR' && Math.random() < 0.75) {
      const featuredSsrs = candidates.filter((g) =>
        featuredBanner.ssrNames.includes(g.name)
      );
      if (featuredSsrs.length > 0) candidates = featuredSsrs;
    } else if (featuredBanner && rarity === 'SR' && Math.random() < 0.6) {
      const featuredSrs = candidates.filter((g) =>
        featuredBanner.srNames.includes(g.name)
      );
      if (featuredSrs.length > 0) candidates = featuredSrs;
    }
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

export function getBannerDropRates(
  faction: Faction,
  banner: RotatingBannerDef
): { entries: BannerRateEntry[]; resourcePackRate: number } {
  const pool =
    faction === 'NguThu'
      ? PET_POOL.map((p) => ({ name: p.name, rarity: p.rarity, subtitle: `${p.species} • ${p.skill_name}` }))
      : GU_POOL.map((g) => ({ name: g.name, rarity: g.rarity, subtitle: `Chuyển ${g.chuyen} • ${g.skill_name}` }));

  const urUnits = pool.filter((u) => u.rarity === 'UR');
  const ssrUnits = pool.filter((u) => u.rarity === 'SSR');
  const srUnits = pool.filter((u) => u.rarity === 'SR');
  const rUnits = pool.filter((u) => u.rarity === 'R');

  const featuredSsrCount = Math.max(1, ssrUnits.filter((u) => banner.ssrNames.includes(u.name)).length);
  const offSsrCount = Math.max(1, ssrUnits.length - featuredSsrCount);
  const featuredSrCount = Math.max(1, srUnits.filter((u) => banner.srNames.includes(u.name)).length);
  const offSrCount = Math.max(1, srUnits.length - featuredSrCount);

  const entries: BannerRateEntry[] = [];

  const offUrCount = Math.max(1, urUnits.length - 1);
  for (const u of urUnits) {
    const isUp = u.name === banner.urName;
    entries.push({
      name: u.name,
      rarity: 'UR',
      ratePercent: isUp ? 0.25 : 0.1 / offUrCount,
      rateUp: isUp,
      subtitle: u.subtitle,
    });
  }

  for (const u of ssrUnits) {
    const isUp = banner.ssrNames.includes(u.name);
    entries.push({
      name: u.name,
      rarity: 'SSR',
      ratePercent: isUp ? (4.0 * 0.75) / featuredSsrCount : (4.0 * 0.25) / offSsrCount,
      rateUp: isUp,
      subtitle: u.subtitle,
    });
  }

  for (const u of srUnits) {
    const isUp = banner.srNames.includes(u.name);
    entries.push({
      name: u.name,
      rarity: 'SR',
      ratePercent: isUp ? (20.0 * 0.6) / featuredSrCount : (20.0 * 0.4) / offSrCount,
      rateUp: isUp,
      subtitle: u.subtitle,
    });
  }

  const rUnitTotal = 75.65 * 0.55;
  const perRRate = rUnitTotal / Math.max(1, rUnits.length);
  for (const u of rUnits) {
    entries.push({
      name: u.name,
      rarity: 'R',
      ratePercent: perRRate,
      rateUp: false,
      subtitle: u.subtitle,
    });
  }

  const rarityRank: Record<Rarity, number> = { LR: 5, UR: 4, SSR: 3, SR: 2, R: 1 };
  entries.sort((a, b) => {
    const diffR = rarityRank[b.rarity] - rarityRank[a.rarity];
    if (diffR !== 0) return diffR;
    if (a.rateUp !== b.rateUp) return a.rateUp ? -1 : 1;
    return b.ratePercent - a.ratePercent;
  });

  return {
    entries,
    resourcePackRate: 75.65 * 0.45,
  };
}

export function rollStarterCompanion(faction: Faction): GachaReward {
  const r = Math.random();
  const rarity: Rarity = r < 0.3 ? 'SSR' : r < 0.8 ? 'SR' : 'R';
  return buildCompanionReward(faction, rarity);
}

export function rollBanner(
  faction: Faction,
  count: number,
  currentPity: number,
  currentUrPity: number = 0,
  featuredBanner?: RotatingBannerDef
): { rewards: GachaReward[]; newPity: number; newUrPity: number } {
  const rewards: GachaReward[] = [];
  let pity = currentPity;
  let urPity = currentUrPity;
  let hasSrOrHigher = false;
  let gotUrInBatch = false;

  for (let i = 0; i < count; i++) {
    pity += 1;
    urPity += 1;
    let rarity: Rarity;

    if (urPity >= 120 && !gotUrInBatch) {
      // Bảo hiểm UR riêng ở mốc 120 lượt (chắc chắn ra UR của Banner hiện tại)
      rarity = 'UR';
      urPity = 0;
      pity = 0;
      gotUrInBatch = true;
    } else if (pity >= 30) {
      // Bảo hiểm 30 lượt chỉ chắc chắn ra SSR (tuyệt đối không nhảy thành UR)
      rarity = 'SSR';
      pity = 0;
    } else if (count === 10 && i === 9 && !hasSrOrHigher) {
      const r10 = Math.random();
      if (r10 < 0.1) {
        rarity = 'SSR';
        pity = 0;
      } else {
        rarity = 'SR';
      }
    } else {
      const roll = Math.random();
      if (!gotUrInBatch && roll < 0.0035) {
        // Tỉ lệ UR cực hiếm 0.35% & giới hạn tối đa 1 UR trong cùng 1 lần quay 10!
        rarity = 'UR';
        urPity = 0;
        pity = 0;
        gotUrInBatch = true;
      } else if (roll < 0.0435) {
        // 4% ra SSR (75% ra SSR UP của banner)
        rarity = 'SSR';
        pity = 0;
      } else if (roll < 0.2435) {
        // 20% ra SR
        rarity = 'SR';
      } else {
        // 75.65% ra R
        rarity = 'R';
      }
    }

    if (rarity !== 'R') {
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
      rewards.push(buildCompanionReward(faction, rarity, featuredBanner));
    }
  }

  return { rewards, newPity: pity, newUrPity: urPity };
}

export function rollGuaranteedSSR(faction: Faction): GachaReward {
  return buildCompanionReward(faction, 'SSR');
}
