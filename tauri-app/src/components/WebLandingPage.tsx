import React, { useEffect, useState } from 'react';
import {
  Download,
  Play,
  Sparkles,
  Shield,
  Sword,
  Eye,
  Clock,
  Trophy,
  Flame,
  RotateCcw,
  Monitor,
  Laptop,
  Globe,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  Zap,
} from 'lucide-react';

interface WebLandingPageProps {
  onPlayWeb: () => void;
}

interface ReleaseAssetInfo {
  name: string;
  url: string;
  sizeBytes: number;
}

interface LatestReleaseInfo {
  tag: string;
  publishedDate: string;
  releaseUrl: string;
  winExe: ReleaseAssetInfo | null;
  winMsi: ReleaseAssetInfo | null;
  macArm: ReleaseAssetInfo | null;
  macIntel: ReleaseAssetInfo | null;
}

const GITHUB_REPO = 'anhdangtutien/pomodoro-cultivation';
const FALLBACK_RELEASES_URL = `https://github.com/${GITHUB_REPO}/releases/latest`;
const GITHUB_REPO_URL = `https://github.com/${GITHUB_REPO}`;

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function detectVisitorOs(): 'windows' | 'macos-arm' | 'macos-intel' | 'other' {
  if (typeof navigator === 'undefined') return 'windows';
  const ua = navigator.userAgent.toLowerCase();
  const plat = (navigator.platform || '').toLowerCase();
  if (ua.includes('win') || plat.includes('win')) return 'windows';
  if (ua.includes('mac') || plat.includes('mac')) {
    return ua.includes('intel') ? 'macos-intel' : 'macos-arm';
  }
  return 'other';
}

const BASE = import.meta.env.BASE_URL || '/';
const assetUrl = (file: string) => `${BASE}assets/${file}`;

const SANCTUARY_SCENES = [
  {
    id: 'cuu-thien',
    name: 'Cửu Thiên Vân Hải',
    subtitle: 'Tiên sơn bồng lai lơ lửng giữa biển mây hoàng hôn',
    src: assetUrl('home-cuu-thien-van-hai.jpg'),
  },
  {
    id: 'lien-hoa',
    name: 'Liên Hoa Tiên Cảnh',
    subtitle: 'Thủy các ngọc bích giữa hồ sen linh khí bảng lảng',
    src: assetUrl('home-lien-hoa-tien-canh.jpg'),
  },
  {
    id: 'huyen-am',
    name: 'Huyền Âm Cổ Điện',
    subtitle: 'Động thiên tử tinh luyện cổ cùng Vạc Đồng Thái Cổ',
    src: assetUrl('home-huyen-am-co-dien.jpg'),
  },
  {
    id: 'dong-phu',
    name: 'Động Phủ Thanh Vân',
    subtitle: 'Thánh địa mặc định của môn đồ Ngự Thú Tông',
    src: assetUrl('dong-phu-bg.jpg'),
  },
  {
    id: 'co-quang',
    name: 'Không Khiếu Cổ Động',
    subtitle: 'Thức hải ẩn giấu bản mệnh Cổ Trùng của Cổ Sư',
    src: assetUrl('co-quang-bg.jpg'),
  },
];

const MYTHIC_UNITS = [
  {
    name: 'Thái Cổ Tổ Long',
    faction: 'Ngự Thú • UR',
    cls: '⚔️ Phá Quân (Đấu Sĩ)',
    desc: 'Long tộc thủy tổ thống ngự Cửu Thiên Lôi Đình, bạo phát đơn thể & toàn sân.',
    src: assetUrl('pet-to-long.jpg'),
    accent: 'border-amber-400/60 bg-amber-950/35',
  },
  {
    name: 'Bất Tử Phượng Hoàng',
    faction: 'Ngự Thú • UR',
    cls: '🏹 Linh Xạ (Viễn Kích)',
    desc: 'Niết Bàn trùng sinh giữa biển lửa thánh khiết, xuyên giáp & bất tử một lần.',
    src: assetUrl('pet-phuong-hoang.jpg'),
    accent: 'border-orange-400/60 bg-orange-950/35',
  },
  {
    name: 'Hỗn Độn Bạch Trạch',
    faction: 'Ngự Thú • UR',
    cls: '✨ Linh Y (Hỗ Trợ)',
    desc: 'Thụy thú thông hiểu vạn vật, Bát Quái Thiên Cơ buff Công, thanh tẩy & hồi nộ.',
    src: assetUrl('pet-bach-trach.jpg'),
    accent: 'border-emerald-400/60 bg-emerald-950/35',
  },
  {
    name: 'Túc Mệnh Tiên Cổ',
    faction: 'Luyện Cổ • UR',
    cls: '🏹 Linh Xạ (Viễn Kích)',
    desc: 'Tơ đỏ Thiên Đạo trói mệnh, Câm Lặng phong ấn kỹ năng & hút Nộ đối thủ.',
    src: assetUrl('gu-tuc-menh.jpg'),
    accent: 'border-rose-400/60 bg-rose-950/35',
  },
  {
    name: 'Hỗn Độn Đế Hoàng Cổ',
    faction: 'Luyện Cổ • UR',
    cls: '⚔️ Phá Quân (Đấu Sĩ)',
    desc: 'Hắc động Hỗn Độn thôn phệ toàn trường, càng nguy kịch càng cuồng bạo.',
    src: assetUrl('gu-hon-don.jpg'),
    accent: 'border-purple-400/60 bg-purple-950/35',
  },
  {
    name: 'Vĩnh Hằng Luân Hồi Cổ',
    faction: 'Luyện Cổ • UR',
    cls: '✨ Linh Y (Hỗ Trợ)',
    desc: 'Lục Đạo Luân Hồi tạo Khiên toàn đội và hồi sinh đồng đội đã ngã xuống.',
    src: assetUrl('gu-luan-hoi.jpg'),
    accent: 'border-cyan-400/60 bg-cyan-950/35',
  },
  {
    name: 'Xuân Thu Thiền',
    faction: 'SSR • Hóa Thân Đặc Biệt',
    cls: '✨ Thời Quang Linh Thú',
    desc: 'Báu vật Nghịch Chuyển Thời Không: mang theo sang Tu Tiên sẽ hóa thân thành Linh Thú đặc biệt!',
    src: assetUrl('gu-xuan-thu-evo.jpg'),
    accent: 'border-yellow-300/70 bg-emerald-950/45',
  },
];

const COMBAT_CLASSES = [
  {
    icon: '🛡️',
    name: 'Huyền Giáp',
    role: 'Đỡ Đòn • Tiền Tuyến',
    color: 'border-sky-400/50 bg-sky-950/35 text-sky-200',
    desc: 'Khởi trận tự tạo Khiên +15% Max HP, giảm 12% sát thương nhận & ưu tiên thu hút hỏa lực Tiền Tuyến bảo vệ Hậu Tuyến.',
  },
  {
    icon: '⚔️',
    name: 'Phá Quân',
    role: 'Đấu Sĩ • Tiền Tuyến',
    color: 'border-amber-400/50 bg-amber-950/35 text-amber-200',
    desc: 'Cận chiến xuyên thêm 15% phòng ngự, hút 10% HP theo sát thương gây ra và tăng +15% ATK khi sinh lực dưới 50%.',
  },
  {
    icon: '🏹',
    name: 'Linh Xạ',
    role: 'Viễn Kích • Hậu Tuyến',
    color: 'border-violet-400/50 bg-violet-950/35 text-violet-200',
    desc: 'Tụ pháp trận phóng phi kiếm / linh tiễn đánh xa, nhận +12% Bạo Kích, +18% sát thương Bạo & +10% ST khi đứng Hậu Tuyến.',
  },
  {
    icon: '✨',
    name: 'Linh Y',
    role: 'Hỗ Trợ • Hậu Tuyến',
    color: 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200',
    desc: 'Bắn linh phù từ xa, +10 Nộ khởi trận; đánh thường hồi 5% HP đồng đội yếu nhất, tung chiêu buff thêm Công/Thủ/Thanh Tẩy & Khiên.',
  },
];

export const WebLandingPage: React.FC<WebLandingPageProps> = ({ onPlayWeb }) => {
  const [release, setRelease] = useState<LatestReleaseInfo>({
    tag: 'v1.0.4',
    publishedDate: '',
    releaseUrl: FALLBACK_RELEASES_URL,
    winExe: null,
    winMsi: null,
    macArm: null,
    macIntel: null,
  });
  const [loadingRelease, setLoadingRelease] = useState(true);
  const [selectedSceneIdx, setSelectedSceneIdx] = useState(0);

  const visitorOs = detectVisitorOs();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, {
          headers: { Accept: 'application/vnd.github+json' },
        });
        if (!res.ok) throw new Error('Release fetch failed');
        const data = await res.json();
        if (!active) return;

        const assets: Array<{ name: string; browser_download_url: string; size?: number }> = Array.isArray(data.assets)
          ? data.assets
          : [];

        const pick = (pred: (name: string) => boolean): ReleaseAssetInfo | null => {
          const found = assets.find((a) => pred((a.name || '').toLowerCase()));
          return found
            ? {
                name: found.name,
                url: found.browser_download_url,
                sizeBytes: found.size || 0,
              }
            : null;
        };

        const winExe = pick((n) => n.endsWith('-setup.exe')) || pick((n) => n.endsWith('.exe'));
        const winMsi = pick((n) => n.endsWith('.msi'));
        const macArm = pick((n) => n.includes('aarch64') && n.endsWith('.dmg'));
        const macIntel = pick((n) => n.includes('x64') && n.endsWith('.dmg'));

        const rawDate = data.published_at ? new Date(data.published_at).toLocaleDateString('vi-VN') : '';

        setRelease({
          tag: String(data.tag_name || 'v1.0.4'),
          publishedDate: rawDate,
          releaseUrl: String(data.html_url || FALLBACK_RELEASES_URL),
          winExe,
          winMsi,
          macArm,
          macIntel,
        });
      } catch {
        // Giữ nguyên fallback release v1.0.4
      } finally {
        if (active) setLoadingRelease(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const primaryCta = (() => {
    if (visitorOs === 'macos-arm') {
      return {
        label: `Tải cho macOS (Apple Silicon) • ${release.tag}`,
        url: release.macArm?.url || release.releaseUrl,
        size: release.macArm ? formatBytes(release.macArm.sizeBytes) : '',
      };
    }
    if (visitorOs === 'macos-intel') {
      return {
        label: `Tải cho macOS (Intel) • ${release.tag}`,
        url: release.macIntel?.url || release.releaseUrl,
        size: release.macIntel ? formatBytes(release.macIntel.sizeBytes) : '',
      };
    }
    return {
      label: `Tải cho Windows (x64) • ${release.tag}`,
      url: release.winExe?.url || release.winMsi?.url || release.releaseUrl,
      size: release.winExe
        ? formatBytes(release.winExe.sizeBytes)
        : release.winMsi
        ? formatBytes(release.winMsi.sizeBytes)
        : '',
    };
  })();

  const activeScene = SANCTUARY_SCENES[selectedSceneIdx] || SANCTUARY_SCENES[0];

  return (
    <div className="min-h-screen bg-[#060a0d] text-slate-100 font-sans selection:bg-amber-400/30 selection:text-amber-100">
      {/* STICKY NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-amber-500/20 bg-[#060a0d]/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={assetUrl('game-logo.png')}
              alt="Pomodoro Tu Tiên"
              className="w-10 h-10 rounded-xl border border-amber-400/50 shadow-lg object-cover shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-xianxia font-black text-base sm:text-lg text-amber-200 truncate">
                  Pomodoro Tu Tiên
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/45 text-amber-300 shrink-0">
                  {release.tag}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                Tập Trung Bế Quan • Ngự Thú &amp; Luyện Cổ RPG
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-300">
            <a href="#features" className="hover:text-amber-300 transition">
              Giới Thiệu
            </a>
            <a href="#classes" className="hover:text-amber-300 transition">
              4 Class &amp; Ngũ Giác
            </a>
            <a href="#gallery" className="hover:text-amber-300 transition">
              Thần Thú &amp; Động Phủ
            </a>
            <a href="#download" className="hover:text-amber-300 transition">
              Tải Game
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onPlayWeb}
              className="px-3.5 py-2 rounded-xl border border-cyan-400/50 bg-cyan-950/60 hover:bg-cyan-900/70 text-cyan-200 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chơi Bản Web</span>
              <span className="sm:hidden">Web</span>
            </button>
            <a
              href="#download"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-lg shadow-amber-500/20 transition"
            >
              <Download className="w-3.5 h-3.5" />
              Tải Ngay
            </a>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-amber-500/20">
        <img
          src={assetUrl('home-cuu-thien-van-hai.jpg')}
          alt="Cửu Thiên Vân Hải"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-40 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060a0d]/80 via-[#060a0d]/70 to-[#060a0d]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060a0d]/90 via-transparent to-[#060a0d]/85" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/45 text-[11px] font-bold text-amber-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Game Tu Tiên Kết Hợp Học Tập Pomodoro • Chống Brain-Rot
            </div>

            <h1 className="font-xianxia text-3xl sm:text-5xl font-black leading-tight text-white">
              Biến Mỗi Phiên{' '}
              <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 bg-clip-text text-transparent">
                Tập Trung 25 Phút
              </span>{' '}
              Thành Chân Nguyên Phi Thăng!
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Không cày cuốc vô nghĩa — mỗi phiên học Pomodoro kích hoạt{' '}
              <strong className="text-cyan-300">Thiên Nhãn AI cục bộ</strong> giúp giữ kỷ luật, tích lũy Tu Vi,
              cộng EXP cho cả đội hình <strong className="text-amber-200">4 Ra Sân + 1 Phụ Trợ</strong>, phá đảo
              Cốt Truyện 3 Ngã Rẽ và <strong className="text-emerald-300">Nghịch Chuyển Thời Không</strong>!
            </p>

            {/* Primary Download & Web Play CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={primaryCta.url}
                target={primaryCta.url.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-sm flex items-center gap-2.5 shadow-xl shadow-amber-500/30 transition transform hover:scale-[1.02]"
              >
                <Download className="w-5 h-5" />
                <span>
                  {primaryCta.label}
                  {primaryCta.size ? ` (${primaryCta.size})` : ''}
                </span>
              </a>

              <button
                type="button"
                onClick={onPlayWeb}
                className="px-5 py-3.5 rounded-2xl border border-cyan-400/55 bg-cyan-950/65 hover:bg-cyan-900/75 text-cyan-100 font-bold text-sm flex items-center gap-2 backdrop-blur-md transition cursor-pointer"
              >
                <Globe className="w-4 h-4 text-cyan-300" />
                Trải Nghiệm Ngay Trên Web
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-slate-300 pt-1">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Miễn phí 100% • Đồng bộ Cloud Đa Server
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                Tự Động Cập Nhật 1-Chạm ngay trong app
              </span>
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-cyan-300" />
                Camera AI chạy hoàn toàn offline trên máy bạn
              </span>
            </div>
          </div>

          {/* Right Hero Card Showcase */}
          <div className="lg:col-span-5">
            <div className="xianxia-panel rounded-3xl p-4 sm:p-5 border border-amber-400/45 shadow-2xl space-y-4">
              <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video bg-black">
                <img
                  src={activeScene.src}
                  alt={activeScene.name}
                  className="w-full h-full object-cover transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                      Cảnh Giới Động Phủ
                    </span>
                    <div className="text-sm font-black text-white">{activeScene.name}</div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/70 border border-amber-400/40 text-amber-200">
                    Ngũ Giác 4+1
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/35 p-3">
                  <div className="text-cyan-300 font-black">🦁 Ngự Thú Tông</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Luyện Khí → Tiên Đế • 29 Thần Thú &amp; 12 Liên Kết Hộ Mệnh
                  </div>
                </div>
                <div className="rounded-xl border border-purple-500/35 bg-purple-950/35 p-3">
                  <div className="text-purple-300 font-black">🦗 Cổ Sư Đạo</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Nhất Chuyển → Thập Chuyển • 29 Cổ Trùng &amp; Sát Chiêu Hợp Kích
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CORE PILLARS (#features) */}
      <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300">
            Cốt Lõi Lối Chơi Độc Bản
          </span>
          <h2 className="font-xianxia text-2xl sm:text-4xl font-black text-white">
            Học Thật • Tu Thật • Chiến Thuật Chiều Sâu
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Mọi tài nguyên, EXP đồng hành và lượt Tự Động Đánh đều gắn với kỷ luật tập trung thực tế ngoài đời.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="xianxia-panel rounded-2xl p-5 border border-cyan-500/35 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">Bế Quan Pomodoro 25/5</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Thiên Nhãn AI (TensorFlow.js chạy 100% tại máy) phát hiện rời ghế hoặc cầm điện thoại. Hoàn thành
              25p nhận Tu Vi, Đá, EXP trực tiếp cho toàn đội + <strong>+2 lượt AI Tự Đánh</strong>.
            </p>
          </div>

          <div className="xianxia-panel rounded-2xl p-5 border border-amber-500/35 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">10 Đại Cảnh Giới Song Hành</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Vượt Lôi Kiếp &amp; đột phá từ <strong>Luyện Khí / Nhất Chuyển</strong> lên{' '}
              <strong>Tiên Đế / Thập Chuyển Vĩnh Sinh</strong>. Tự luyện Tẩy Tủy nâng Tư Chất từ{' '}
              <code>F → S</code>.
            </p>
          </div>

          <div className="xianxia-panel rounded-2xl p-5 border border-rose-500/35 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-400/40 flex items-center justify-center text-rose-300">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">Tam Đạo &amp; Nghịch Chuyển</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Cốt Truyện 10 Chương 3 nhánh <strong>Chính • Kỳ • Ma</strong>. Late game dùng{' '}
              <em>Quang Âm Nghịch Chuyển Lệnh</em> mang 1 đơn vị UR/SSR/SR quay về từ đầu —{' '}
              <strong>Xuân Thu Thiền</strong> sang Tu Tiên hóa thân <em>Thời Quang Linh Thú</em>!
            </p>
          </div>

          <div className="xianxia-panel rounded-2xl p-5 border border-purple-500/35 space-y-2.5">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-400/40 flex items-center justify-center text-purple-300">
              <Trophy className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-white">Đấu Trường 60fps &amp; Phong Thần</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Canvas 2D chiêu thức riêng từng Hệ &amp; UR Chí Tôn, giới hạn 5 lượt Auto/ngày giữ nhịp đánh tay
              chiến thuật, Lôi Đài leo Elo &amp; Bảng Phong Thần Đa Server.
            </p>
          </div>
        </div>
      </section>

      {/* 4 COMBAT CLASSES + 4+1 FORMATION (#classes) */}
      <section id="classes" className="border-y border-amber-500/15 bg-[#080f12]/90 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-cyan-300">
                Chiến Thuật Đội Hình v1.0.4
              </span>
              <h2 className="font-xianxia text-2xl sm:text-3xl font-black text-white">
                4 Class Tu Tiên &amp; Trận Hình Ngũ Giác (4 Ra Sân + 1 Phụ Trợ)
              </h2>
            </div>
            <span className="text-xs px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/45 text-amber-200 font-bold">
              ✨ AI Đề Xuất Tự Động Xếp Huyền Giáp &amp; Phá Quân Lên Tiền Tuyến
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {COMBAT_CLASSES.map((cls) => (
              <div
                key={cls.name}
                className={`rounded-2xl border p-5 space-y-2.5 backdrop-blur-md ${cls.color}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{cls.icon}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-black/55 border border-white/15">
                    {cls.role}
                  </span>
                </div>
                <h3 className="text-lg font-black text-white">{cls.name}</h3>
                <p className="text-xs text-slate-200/90 leading-relaxed">{cls.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY: MYTHIC UNITS & 5 SCENES (#gallery) */}
      <section id="gallery" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-12">
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300">
                Đồ Giám Chí Tôn &amp; Biến Dị
              </span>
              <h2 className="font-xianxia text-2xl sm:text-3xl font-black text-white mt-1">
                Thần Thú UR &amp; Tiên Cổ Tuyệt Thế
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              Bấm vào từng đơn vị trong game để xem Artwork lớn, Truyền Thuyết &amp; Hợp Nhất Thăng Phẩm
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MYTHIC_UNITS.map((unit) => (
              <div
                key={unit.name}
                className={`rounded-2xl border p-3.5 space-y-3 transition hover:brightness-110 ${unit.accent}`}
              >
                <div className="aspect-square rounded-xl overflow-hidden border border-white/15 bg-black">
                  <img
                    src={unit.src}
                    alt={unit.name}
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span className="font-black text-amber-300">{unit.faction}</span>
                    <span className="font-bold text-slate-300 truncate">{unit.cls}</span>
                  </div>
                  <h3 className="text-sm font-black text-white">{unit.name}</h3>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{unit.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5 Sanctuary Backgrounds Switcher */}
        <div className="xianxia-panel rounded-3xl p-5 sm:p-6 border border-cyan-500/35 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-xianxia text-xl font-black text-cyan-200">
                🖼️ 5 Phong Cảnh Động Phủ &amp; Không Khiếu Tại Trang Chủ
              </h3>
              <p className="text-xs text-slate-400">
                Chọn cảnh bên dưới để xem trước — đồng hành của bạn sẽ đứng theo đội hình Ngũ Giác Trận!
              </p>
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-[21/9] bg-black">
            <img
              src={activeScene.src}
              alt={activeScene.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="text-base sm:text-xl font-black text-amber-200">{activeScene.name}</div>
                <div className="text-xs text-slate-200">{activeScene.subtitle}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {SANCTUARY_SCENES.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                onClick={() => setSelectedSceneIdx(idx)}
                className={`rounded-xl overflow-hidden border text-left transition cursor-pointer ${
                  selectedSceneIdx === idx
                    ? 'border-amber-400 ring-2 ring-amber-400/50'
                    : 'border-slate-700 hover:border-cyan-400/60 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="h-14 w-full bg-black overflow-hidden">
                  <img src={scene.src} alt={scene.name} className="w-full h-full object-cover" />
                </div>
                <div className="px-2 py-1.5 text-[11px] font-bold text-white truncate bg-black/80">
                  {scene.name}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* DOWNLOAD SECTION (#download) */}
      <section
        id="download"
        className="border-t border-amber-500/20 bg-gradient-to-b from-[#071014] to-[#05080b] py-16"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-300">
              Cổng Tải Game Chính Thức • {loadingRelease ? 'Đang kiểm tra...' : release.tag}
              {release.publishedDate ? ` (${release.publishedDate})` : ''}
            </span>
            <h2 className="font-xianxia text-2xl sm:text-4xl font-black text-white">
              Tải Về Máy Tính Hoặc Chơi Trên Trình Duyệt
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Từ <strong>v1.0.3+</strong>, bản Windows hỗ trợ <strong>Tự Động Cập Nhật 1-Chạm</strong> ngay trong app —
              không cần gỡ cài đặt hay thao tác thủ công.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Windows Card */}
            <div
              className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 ${
                visitorOs === 'windows'
                  ? 'border-amber-400/70 bg-gradient-to-b from-amber-950/35 to-black/75 shadow-xl shadow-amber-500/10'
                  : 'border-slate-700/80 bg-black/60'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Monitor className="w-6 h-6 text-cyan-300" />
                    <h3 className="text-lg font-black text-white">Windows (x64)</h3>
                  </div>
                  {visitorOs === 'windows' && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                      Khuyên Dùng
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Hỗ trợ Windows 10 / 11 (64-bit). Cài đặt êm không đòi quyền Admin (<code>currentUser</code>) &amp; tự cập nhật âm thầm cho các bản sau.
                </p>
              </div>

              <div className="space-y-2">
                <a
                  href={release.winExe?.url || release.releaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Bộ Cài Setup (.exe)
                  </span>
                  <span className="font-mono text-[10px]">
                    {release.winExe?.sizeBytes ? formatBytes(release.winExe.sizeBytes) : release.tag}
                  </span>
                </a>

                <a
                  href={release.winMsi?.url || release.releaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 px-4 rounded-xl border border-slate-700 hover:border-cyan-400/60 bg-slate-900/80 text-slate-200 font-bold text-xs flex items-center justify-between transition"
                >
                  <span>Gói Cài MSI (.msi)</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </a>
              </div>
            </div>

            {/* macOS Card */}
            <div
              className={`rounded-2xl border p-6 flex flex-col justify-between gap-5 ${
                visitorOs === 'macos-arm' || visitorOs === 'macos-intel'
                  ? 'border-amber-400/70 bg-gradient-to-b from-amber-950/35 to-black/75 shadow-xl shadow-amber-500/10'
                  : 'border-slate-700/80 bg-black/60'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Laptop className="w-6 h-6 text-purple-300" />
                    <h3 className="text-lg font-black text-white">macOS (.dmg)</h3>
                  </div>
                  {(visitorOs === 'macos-arm' || visitorOs === 'macos-intel') && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                      Khuyên Dùng
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Bản native riêng cho chip Apple Silicon (M1 / M2 / M3 / M4) và chip Intel x64. Mở tệp <code>.dmg</code> và kéo vào thư mục Applications.
                </p>
              </div>

              <div className="space-y-2">
                <a
                  href={release.macArm?.url || release.releaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 hover:brightness-110 text-white font-black text-xs flex items-center justify-between transition"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-4 h-4" />
                    Apple Silicon (M1–M4)
                  </span>
                  <span className="font-mono text-[10px]">
                    {release.macArm?.sizeBytes ? formatBytes(release.macArm.sizeBytes) : '.dmg'}
                  </span>
                </a>

                <a
                  href={release.macIntel?.url || release.releaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 px-4 rounded-xl border border-slate-700 hover:border-purple-400/60 bg-slate-900/80 text-slate-200 font-bold text-xs flex items-center justify-between transition"
                >
                  <span>macOS Intel (x64)</span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </a>
              </div>
            </div>

            {/* Web Edition Card */}
            <div className="rounded-2xl border border-emerald-500/45 bg-gradient-to-b from-emerald-950/30 to-black/70 p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Globe className="w-6 h-6 text-emerald-300" />
                    <h3 className="text-lg font-black text-white">Bản Chơi Ngay (Web)</h3>
                  </div>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200">
                    Không Cần Cài
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Vào game tức thì ngay trên trình duyệt Chrome / Edge / Safari. Hỗ trợ đầy đủ tính năng chiến đấu,
                  Gacha, Cốt Truyện, Thiên Nhãn Camera AI và lưu Cloud.
                </p>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={onPlayWeb}
                  className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  Vào Động Phủ Ngay Trên Web
                </button>

                <a
                  href={release.releaseUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 px-4 rounded-xl border border-slate-700 hover:border-amber-400/50 bg-slate-900/80 text-slate-200 font-bold text-xs flex items-center justify-between transition"
                >
                  <span>Xem Ghi Chú Phát Hành GitHub</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-black/50 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Mã nguồn &amp; bản dựng phát hành minh bạch trực tiếp trên GitHub Releases.
              </span>
            </div>
            <div className="flex items-center gap-4">
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="text-cyan-300 hover:underline font-bold flex items-center gap-1"
              >
                <Sword className="w-3.5 h-3.5" />
                GitHub Repository
              </a>
              <a
                href={FALLBACK_RELEASES_URL}
                target="_blank"
                rel="noreferrer"
                className="text-amber-300 hover:underline font-bold flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                Tất Cả Bản Release
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-900 py-6 text-center text-[11px] text-slate-500">
        ☯️ Pomodoro Tu Tiên — Pomodoro Cultivation ({release.tag}) • Kỷ Luật Tập Trung &amp; Tu Đạo Trường Sinh
      </footer>
    </div>
  );
};
