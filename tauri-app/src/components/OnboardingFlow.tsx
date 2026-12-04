import React, { useState } from 'react';
import { AptitudeTier, Faction, GachaReward } from '../types';
import { rollStarterCompanion } from '../data/gachaPool';
import { getPetImage, getGuImage } from '../utils/petAssets';
import { getAptitudeDisplayName, getAptitudeMeta } from '../data/storyEngine';
import { validateCharacterName, MAX_CHARACTER_NAME_LEN } from '../utils/authStorage';
import { Sparkles, Shield, Swords, ArrowRight, CheckCircle2, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';

interface OnboardingFlowProps {
  username: string;
  step: 'role' | 'starter_gacha';
  selectedFaction: Faction;
  aptitudeTier?: AptitudeTier;
  onSelectRole: (faction: Faction, characterName: string, avatarId?: string) => void;
  onCompleteStarterGacha: (reward: GachaReward) => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  username,
  step,
  selectedFaction,
  aptitudeTier,
  onSelectRole,
  onCompleteStarterGacha,
}) => {
  const [chosen, setChosen] = useState<Faction>(selectedFaction);
  const [starterAvatarId, setStarterAvatarId] = useState<'pham-nhan-nam' | 'pham-nhan-nu'>('pham-nhan-nam');
  const [charName, setCharName] = useState<string>(() =>
    validateCharacterName(username).valid ? username.trim() : ''
  );
  const [nameError, setNameError] = useState<string | null>(null);
  const [isSummoning, setIsSummoning] = useState(false);
  const [starterReward, setStarterReward] = useState<GachaReward | null>(null);

  const handleSummon = () => {
    if (isSummoning || starterReward) return;
    setIsSummoning(true);

    setTimeout(() => {
      const reward = rollStarterCompanion(selectedFaction);
      setStarterReward(reward);
      setIsSummoning(false);

      confetti({
        particleCount: reward.rarity === 'SSR' ? 180 : reward.rarity === 'SR' ? 110 : 60,
        spread: 90,
        origin: { y: 0.5 },
      });
    }, 1300);
  };

  if (step === 'role') {
    return (
      <div className="min-h-screen bg-[#060a09] text-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute -top-24 left-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-4xl relative z-10 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <span className="text-[11px] uppercase tracking-widest text-amber-400 bg-amber-950/60 border border-amber-800/70 px-3 py-1 rounded-full font-semibold">
              Bước 1 / 2 • Chọn Đạo Lộ Tu Hành
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">
              Chào mừng đạo hữu <span className="text-cyan-300">{username}</span>
            </h1>
            <p className="text-xs text-slate-400 max-w-xl mx-auto">
              Hãy đặt <strong className="text-cyan-300">Đạo Hiệu Nhân Vật</strong> (3–{MAX_CHARACTER_NAME_LEN} ký tự) và chọn con đường tu luyện. Sau đó bạn sẽ nhận{' '}
              <strong className="text-amber-300">1 lượt Triệu Hồi Gacha Miễn Phí</strong>!
            </p>
          </div>

          {/* Ô Đặt Đạo Hiệu Nhân Vật */}
          <div className="max-w-md mx-auto rounded-2xl border border-amber-500/35 bg-[#0a1412]/90 p-4 space-y-2 shadow-xl">
            <label className="text-xs font-bold text-amber-200 flex items-center justify-between">
              <span>✨ Đạo Hiệu Nhân Vật (Hiển thị trong game)</span>
              <span className="font-mono text-[11px] text-slate-400">
                {charName.trim().length}/{MAX_CHARACTER_NAME_LEN}
              </span>
            </label>
            <input
              type="text"
              maxLength={MAX_CHARACTER_NAME_LEN}
              value={charName}
              onChange={(e) => {
                setCharName(e.target.value);
                setNameError(null);
              }}
              placeholder="VD: Hàn Lập, Minh Triết, Cổ Tôn..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/70 border border-slate-700 focus:border-amber-400 text-sm text-white font-semibold outline-none transition"
            />
            {nameError && <p className="text-[11px] text-rose-400 font-semibold">⚠️ {nameError}</p>}
          </div>

          {/* Chọn Pháp Tướng Phàm Nhân Khởi Đầu (Nam / Nữ) */}
          <div className="max-w-md mx-auto rounded-2xl border border-cyan-500/30 bg-[#0a1412]/90 p-4 space-y-2.5 shadow-xl">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-cyan-200">🧑 Chọn Pháp Tướng Khởi Đầu (Phàm Nhân)</span>
              <span className="text-[10px] text-slate-400">Pháp tướng cao cấp mở qua Cốt Truyện</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {([
                { id: 'pham-nhan-nam' as const, label: 'Nam Đệ Tử', sub: 'Ngoại Môn Bình Phàm', src: '/assets/char-starter-male.jpg' },
                { id: 'pham-nhan-nu' as const, label: 'Nữ Đệ Tử', sub: 'Ngoại Môn Bình Phàm', src: '/assets/char-starter-female.jpg' },
              ]).map((av) => {
                const active = starterAvatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setStarterAvatarId(av.id)}
                    className={`rounded-xl border p-2.5 flex items-center gap-2.5 text-left transition ${
                      active
                        ? 'border-amber-400 bg-amber-500/15 shadow-md shadow-amber-500/20'
                        : 'border-slate-800 bg-black/50 hover:border-slate-600'
                    }`}
                  >
                    <img
                      src={av.src}
                      alt={av.label}
                      className="w-12 h-12 rounded-lg object-cover object-top border border-slate-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white">{av.label}</div>
                      <div className="text-[10px] text-slate-400 truncate">{av.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2 Faction Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Role 1: Tu Sĩ Tu Tiên */}
            <button
              type="button"
              onClick={() => setChosen('NguThu')}
              className={`text-left rounded-2xl border p-6 transition-all relative overflow-hidden ${
                chosen === 'NguThu'
                  ? 'border-cyan-400 bg-gradient-to-b from-[#0d221f] to-[#071311] shadow-xl shadow-cyan-950/60 scale-[1.01]'
                  : 'border-slate-800 bg-[#0b1311]/80 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-cyan-950/90 border border-cyan-700/60 flex items-center justify-center text-3xl">
                  ☯️
                </div>
                {chosen === 'NguThu' && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-cyan-300 bg-cyan-950 px-2.5 py-1 rounded-full border border-cyan-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đang Chọn
                  </span>
                )}
              </div>

              <span className="text-[10px] uppercase tracking-wider font-bold text-cyan-400">
                Chính Đạo • Bền Bỉ & Đồng Hành
              </span>
              <h2 className="text-lg font-extrabold text-white mt-1">Tu Sĩ Tu Tiên</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Tu luyện từ Luyện Khí 10 tầng ➔ Trúc Cơ ➔ Kết Đan ➔ Nguyên Anh. Nuôi dưỡng Linh Thú tiến hóa qua 4 giai đoạn thành Thần Thú cổ đại.
              </p>

              <ul className="mt-4 space-y-2 text-xs text-slate-300 border-t border-slate-800/80 pt-4">
                <li className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Luyện Khí nuôi 1 • Trúc Cơ nuôi 2 • Kết Đan nuôi 3 Linh Thú</span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Lối chơi ổn định, đội hình Tam Giác Trận Pháp máu dày</span>
                </li>
              </ul>
            </button>

            {/* Role 2: Cổ Sư Luyện Cổ */}
            <button
              type="button"
              onClick={() => setChosen('CoSu')}
              className={`text-left rounded-2xl border p-6 transition-all relative overflow-hidden ${
                chosen === 'CoSu'
                  ? 'border-purple-400 bg-gradient-to-b from-[#1a0f26] to-[#0d0714] shadow-xl shadow-purple-950/60 scale-[1.01]'
                  : 'border-slate-800 bg-[#0b1311]/80 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-950/90 border border-purple-700/60 flex items-center justify-center text-3xl">
                  🦗
                </div>
                {chosen === 'CoSu' && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-purple-300 bg-purple-950 px-2.5 py-1 rounded-full border border-purple-700">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Đang Chọn
                  </span>
                )}
              </div>

              <span className="text-[10px] uppercase tracking-wider font-bold text-purple-400">
                Kỳ Đạo • Chiến Thuật & Sát Chiêu
              </span>
              <h2 className="text-lg font-extrabold text-white mt-1">Cổ Sư Luyện Cổ</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Hệ thống Cổ Chân Nhân từ Nhất ➔ Ngũ Chuyển (Phàm Cổ) đến Lục ➔ Cửu Chuyển (Tiên Cổ). Dưỡng Cổ bằng thức ăn ưa thích để tiến hóa!
              </p>

              <ul className="mt-4 space-y-2 text-xs text-slate-300 border-t border-slate-800/80 pt-4">
                <li className="flex items-center gap-2">
                  <Swords className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Phối hợp bộ Cổ Trùng tung Sát Chiêu bạo phát cực mạnh</span>
                </li>
                <li className="flex items-center gap-2">
                  <Flame className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  <span>Cổ ăn đúng thức ăn yêu thích để thăng chuyển đột biến</span>
                </li>
              </ul>
            </button>
          </div>

          {/* Confirm Button */}
          <div className="flex flex-col items-center gap-2 pt-2">
            <button
              onClick={() => {
                const check = validateCharacterName(charName);
                if (!check.valid) {
                  setNameError(check.error || 'Đạo hiệu không hợp lệ!');
                  return;
                }
                onSelectRole(chosen, check.cleaned, starterAvatarId);
              }}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 hover:brightness-110 shadow-lg shadow-amber-500/20 transition"
            >
              <span>Xác Nhận Đạo Lộ & Đi Triệu Hồi Đầu Game</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-amber-300/80">
              ⚠️ Lưu ý: Đạo lộ đã chọn sẽ cố định vĩnh viễn cho tài khoản này, không thể chuyển đổi.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // STEP 2: STARTER GACHA
  const rarityBorder =
    starterReward?.rarity === 'SSR'
      ? 'border-amber-400 shadow-amber-500/30 bg-gradient-to-b from-[#291e09] to-[#120d05]'
      : starterReward?.rarity === 'SR'
      ? 'border-purple-400 shadow-purple-500/30 bg-gradient-to-b from-[#1e102e] to-[#0f0817]'
      : 'border-cyan-400 shadow-cyan-500/20 bg-gradient-to-b from-[#0c201e] to-[#071210]';

  return (
    <div className="min-h-screen bg-[#060a09] text-slate-100 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(234,179,8,0.08),transparent_60%)] pointer-events-none" />

      <div className="w-full max-w-lg text-center relative z-10 space-y-6">
        <div className="space-y-2">
          <span className="text-[11px] uppercase tracking-widest text-amber-400 bg-amber-950/60 border border-amber-800/70 px-3 py-1 rounded-full font-semibold">
            Bước 2 / 2 • Triệu Hồi Bản Mệnh Miễn Phí
          </span>
          <h1 className="text-2xl font-extrabold text-white">
            {selectedFaction === 'NguThu'
              ? 'Triệu Hồi Linh Thú Đầu Game'
              : 'Khai Mở Không Khiếu • Nhận Cổ Bản Mệnh'}
          </h1>
          <p className="text-xs text-slate-400">
            Tỉ lệ tân thủ ưu đãi: <span className="text-amber-400 font-semibold">30% SSR</span> •{' '}
            <span className="text-purple-400 font-semibold">50% SR</span> •{' '}
            <span className="text-cyan-400 font-semibold">20% R</span>
          </p>
        </div>

        {/* Kết quả Đo Lường Phẩm Chất Linh Căn / Tư Chất Tự Sinh Đầu Game */}
        <div className="rounded-xl border border-amber-500/35 bg-black/60 px-4 py-3 text-xs space-y-1">
          <div className="flex items-center justify-center gap-2">
            <span className="text-slate-400">
              {selectedFaction === 'NguThu' ? '🔮 Đo Lường Linh Căn:' : '🔮 Khai Mở Tư Chất:'}
            </span>
            <span className={`font-extrabold ${getAptitudeMeta(aptitudeTier).colorClass}`}>
              {getAptitudeDisplayName(selectedFaction, aptitudeTier)}
            </span>
            <span className="font-mono text-amber-300 font-bold">
              ({getAptitudeMeta(aptitudeTier).multiplier.toFixed(2)}x Tu Vi)
            </span>
          </div>
          <p className="text-[11px] text-slate-400">{getAptitudeMeta(aptitudeTier).description}</p>
        </div>

        {/* Summoning Altar / Result */}
        {!starterReward ? (
          <div className="rounded-2xl border border-amber-500/30 bg-[#0b1311]/90 p-10 flex flex-col items-center justify-center space-y-6 shadow-2xl">
            <div
              className={`w-36 h-36 rounded-full border-2 border-dashed flex items-center justify-center relative ${
                isSummoning
                  ? 'border-amber-400 animate-spin shadow-[0_0_50px_rgba(245,158,11,0.5)]'
                  : 'border-amber-500/50 shadow-[0_0_25px_rgba(245,158,11,0.2)]'
              }`}
              style={{ animationDuration: isSummoning ? '0.9s' : '10s' }}
            >
              <span className="text-5xl">{selectedFaction === 'NguThu' ? '🥚' : '🔮'}</span>
            </div>

            <div>
              <p className="text-sm font-semibold text-amber-200">
                {isSummoning
                  ? 'Thiên địa cảm ứng! Linh khí đang ngưng tụ...'
                  : 'Chạm vào pháp trận để triệu hồi đồng hành đầu tiên'}
              </p>
              <p className="text-xs text-slate-400 mt-1">Miễn phí 100% cho đạo hữu mới nhập môn</p>
            </div>

            <button
              onClick={handleSummon}
              disabled={isSummoning}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 font-extrabold text-sm flex items-center gap-2 hover:brightness-110 shadow-lg shadow-amber-500/30 disabled:opacity-60 transition"
            >
              <Sparkles className="w-4 h-4" />
              {isSummoning ? 'Đang Triệu Hồi...' : '✨ Triệu Hồi Bản Mệnh Ngay ✨'}
            </button>
          </div>
        ) : (
          <div className={`rounded-2xl border-2 p-8 shadow-2xl space-y-5 ${rarityBorder}`}>
            <div className="flex justify-center">
              <span
                className={`px-4 py-1 rounded-full text-xs font-black tracking-widest uppercase border ${
                  starterReward.rarity === 'SSR'
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : starterReward.rarity === 'SR'
                    ? 'bg-purple-600 text-white border-purple-400'
                    : 'bg-cyan-700 text-white border-cyan-400'
                }`}
              >
                PHẨM CHẤT {starterReward.rarity}
              </span>
            </div>

            <div className="w-36 h-36 mx-auto rounded-2xl overflow-hidden bg-black/50 border-2 border-white/15 shadow-2xl">
              <img
                src={
                  starterReward.kind === 'pet'
                    ? getPetImage(starterReward.name)
                    : getGuImage(starterReward.name)
                }
                alt={starterReward.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-white">{starterReward.name}</h2>
              <p className="text-xs text-slate-300 mt-1">{starterReward.subtitle}</p>
            </div>

            {starterReward.pet && (
              <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs text-slate-300">
                <span className="text-cyan-300 font-semibold">Tuyệt Kỹ: {starterReward.pet.skill_name}</span>
                <p className="text-slate-400 mt-0.5">{starterReward.pet.skill_description}</p>
              </div>
            )}

            {starterReward.gu && (
              <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-xs text-slate-300">
                <span className="text-purple-300 font-semibold">Kỹ Năng: {starterReward.gu.skill_name}</span>
                <p className="text-slate-400 mt-0.5">{starterReward.gu.skill_description}</p>
              </div>
            )}

            <button
              onClick={() => onCompleteStarterGacha(starterReward)}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-110 shadow-lg transition"
            >
              <span>Thu Nhận & Bắt Đầu Tu Luyện</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
