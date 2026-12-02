import React, { useState } from 'react';
import { GachaReward, PlayerProfile } from '../types';
import { rollBanner, PET_POOL, GU_POOL } from '../data/gachaPool';
import { getPetArt, getGuArt } from '../utils/petAssets';
import { getUnitSkillKit, getUnitVfxTheme, getUnitFiveElement } from '../data/combatSkills';
import { AnimatedUnitSprite } from './AnimatedUnitSprite';
import { BattleVfxCanvas, VfxBurstEvent, resolveUnitVfxStyle } from './BattleVfxCanvas';
import { sfx } from '../utils/soundEngine';
import { CurrencyIcon } from './XianxiaIcons';
import { Sparkles, Star, Eye, Zap, Swords } from 'lucide-react';
import confetti from 'canvas-confetti';

interface GachaViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  pity: number;
  setPity: (p: number) => void;
  addToast: (msg: string) => void;
}

export const GachaView: React.FC<GachaViewProps> = ({
  profile,
  setProfile,
  pity,
  setPity,
  addToast,
}) => {
  const [isRolling, setIsRolling] = useState(false);
  const [lastResults, setLastResults] = useState<GachaReward[]>([]);

  const isNguThu = profile.faction === 'NguThu';
  const ssrShowcase = isNguThu
    ? PET_POOL.filter((p) => p.rarity === 'UR' || p.rarity === 'SSR').map((p) => ({
        name: p.name,
        subtitle: p.skill_name,
        rarity: p.rarity,
        lore: p.lore,
        art: getPetArt(p.name),
      }))
    : GU_POOL.filter((g) => g.rarity === 'UR' || g.rarity === 'SSR').map((g) => ({
        name: g.name,
        subtitle: g.skill_name,
        rarity: g.rarity,
        lore: g.lore,
        art: getGuArt(g.name),
      }));

  const [previewIdx, setPreviewIdx] = useState<number>(0);
  const [showPreviewStage, setShowPreviewStage] = useState<boolean>(false);
  const [previewVfxEvents, setPreviewVfxEvents] = useState<VfxBurstEvent[]>([]);
  const [previewDash, setPreviewDash] = useState<boolean>(false);
  const [previewHit, setPreviewHit] = useState<boolean>(false);
  const [previewFlash, setPreviewFlash] = useState<boolean>(false);
  const [previewBanner, setPreviewBanner] = useState<string | null>(null);

  const activePreview = ssrShowcase[previewIdx] || ssrShowcase[0];
  const previewKit = activePreview ? getUnitSkillKit(activePreview.name, profile.faction) : null;
  const previewTheme = activePreview ? getUnitVfxTheme(activePreview.name, profile.faction) : 'blade';
  const previewElement = activePreview ? getUnitFiveElement(activePreview.name, profile.faction) : 'Kim';

  const triggerPreviewAttack = (tier: 'basic' | 'skill' | 'ult') => {
    if (!activePreview || !previewKit) return;
    if (tier === 'ult') sfx.playUltimate();
    else if (tier === 'skill') sfx.playCrit();
    else sfx.playSlash();

    setPreviewDash(true);
    setPreviewBanner(
      tier === 'ult'
        ? `⚡ ĐẠI CHIÊU: ${previewKit.ultName}`
        : tier === 'skill'
        ? `✨ TUYỆT KỸ: ${previewKit.skillName}`
        : `⚔️ ${previewKit.basicName}`
    );

    const style = resolveUnitVfxStyle(activePreview.name, previewTheme);
    setPreviewVfxEvents((prev) => [
      ...prev.slice(-8),
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        style,
        tier,
        fromX: 25,
        fromY: 56,
        toX: 74,
        toY: 54,
      },
    ]);

    setTimeout(() => {
      setPreviewHit(true);
      if (tier === 'ult') {
        setPreviewFlash(true);
        setTimeout(() => setPreviewFlash(false), 120);
      }
    }, 120);

    setTimeout(() => {
      setPreviewDash(false);
      setPreviewHit(false);
    }, tier === 'ult' ? 680 : 460);

    setTimeout(() => {
      setPreviewBanner(null);
    }, 1050);
  };
  const currency = isNguThu ? profile.inventory.linh_thach : profile.inventory.nguyen_thach;
  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';
  const freeTickets = profile.free_gacha_tickets || 0;

  const handleBuyTickets = (qty: number, cost: number) => {
    if (currency < cost) {
      addToast(`⚠️ Không đủ ${currencyLabel}! Cần ${cost} ${currencyLabel} để mua ${qty} Vé Triệu Hồi.`);
      return;
    }
    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach = Math.max(0, inv.linh_thach - cost);
      else inv.nguyen_thach = Math.max(0, inv.nguyen_thach - cost);
      return {
        ...prev,
        inventory: inv,
        free_gacha_tickets: (prev.free_gacha_tickets || 0) + qty,
      };
    });
    addToast(`🎟️ Đã mua thành công +${qty} Vé Triệu Hồi (-${cost} ${currencyLabel})!`);
  };

  const getMaxSlots = (): number => {
    if (isNguThu) {
      const r = JSON.stringify(profile.nguthu_realm);
      if (r.includes('LuyenKhi')) return 1;
      if (r.includes('TrucCo')) return 2;
      return 3;
    } else {
      const r = JSON.stringify(profile.cosu_realm);
      if (r.includes('NhatChuyen')) return 2;
      return 3;
    }
  };

  const handleRoll = (count: 1 | 10) => {
    const useTickets = freeTickets >= count;
    const cost = useTickets ? 0 : count === 1 ? 100 : 900;
    if (!useTickets && currency < cost) {
      addToast(`⚠️ Không đủ ${currencyLabel} hoặc Vé Quay Miễn Phí! Cần ${cost} ${currencyLabel} (hoặc ${count} Vé Quay).`);
      return;
    }
    if (isRolling) return;

    setIsRolling(true);
    setLastResults([]);

    setTimeout(() => {
      const { rewards, newPity } = rollBanner(profile.faction, count, pity);
      setPity(newPity);
      setLastResults(rewards);
      setIsRolling(false);

      const hasUR = rewards.some((r) => r.rarity === 'UR' || r.rarity === 'LR');
      const hasSSR = rewards.some((r) => r.rarity === 'SSR');
      if (hasUR) {
        sfx.playUltimate();
        confetti({
          particleCount: 280,
          spread: 120,
          origin: { y: 0.4 },
          colors: ['#ef4444', '#dc2626', '#fbbf24', '#ffffff', '#f472b6'],
        });
        addToast('🔥🔴 THIÊN ĐỊA BIẾN SẮC! Chúc mừng đạo hữu triệu hồi được CỔ TRÙNG CHÍ TÔN UR (Tỉ lệ siêu hiếm 0.8%)!');
      } else if (hasSSR) {
        confetti({ particleCount: 200, spread: 100, origin: { y: 0.45 } });
        addToast('🌟 KINH THIÊN ĐỘNG ĐỊA! Chúc mừng đạo hữu triệu hồi được phẩm chất SSR!');
      } else {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.55 } });
        addToast(
          useTickets
            ? `🎟️ Đã dùng ${count} Vé Quay Miễn Phí triệu hồi x${count}! Vật phẩm đã vào kho.`
            : `🎲 Hoàn tất triệu hồi x${count}! Vật phẩm đã được chuyển vào kho.`
        );
      }

      // Cập nhật profile: trừ vé miễn phí hoặc tiền & thêm phần thưởng
      setProfile((prev) => {
        const inv = { ...prev.inventory };
        let nextTickets = prev.free_gacha_tickets || 0;
        if (useTickets) {
          nextTickets = Math.max(0, nextTickets - count);
        } else if (prev.faction === 'NguThu') {
          inv.linh_thach = Math.max(0, inv.linh_thach - cost);
        } else {
          inv.nguyen_thach = Math.max(0, inv.nguyen_thach - cost);
        }

        const activePets = [...prev.active_pets];
        const petStorage = [...(prev.pet_storage || [])];
        const activeGus = [...prev.active_gus];
        const guStorage = [...(prev.gu_storage || [])];
        const maxSlots = getMaxSlots();

        for (const reward of rewards) {
          if (reward.kind === 'pet' && reward.pet) {
            if (activePets.length < maxSlots) {
              activePets.push(reward.pet);
            } else {
              petStorage.push(reward.pet);
            }
          } else if (reward.kind === 'gu' && reward.gu) {
            if (activeGus.length < maxSlots) {
              activeGus.push(reward.gu);
            } else {
              guStorage.push(reward.gu);
            }
          } else if (reward.kind === 'resource' && reward.resourceBonus) {
            if (reward.resourceBonus.linh_thach) inv.linh_thach += reward.resourceBonus.linh_thach;
            if (reward.resourceBonus.nguyen_thach) inv.nguyen_thach += reward.resourceBonus.nguyen_thach;
            if (reward.resourceBonus.foodKey && reward.resourceBonus.foodAmount) {
              inv[reward.resourceBonus.foodKey] += reward.resourceBonus.foodAmount;
            }
          }
        }

        return {
          ...prev,
          free_gacha_tickets: nextTickets,
          inventory: inv,
          active_pets: activePets,
          pet_storage: petStorage,
          active_gus: activeGus,
          gu_storage: guStorage,
        };
      });
    }, 850);
  };

  return (
    <div className="space-y-6">
      {/* Main Gacha Banner */}
      <div
        className={`rounded-2xl border p-6 relative overflow-hidden ${
          isNguThu
            ? 'border-amber-500/30 bg-gradient-to-br from-[#131d19] via-[#0c1614] to-[#1a1509]'
            : 'border-purple-500/30 bg-gradient-to-br from-[#190e24] via-[#0e0916] to-[#1f120b]'
        }`}
      >
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase tracking-widest font-bold text-amber-400 bg-amber-950/70 border border-amber-800/70 px-2.5 py-0.5 rounded-full">
              Tụ Bảo Bồn • Triệu Hồi Tiên Duyên
            </span>
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              {isNguThu ? '🐉 Vạn Thú Cổ Trận (Banner Linh Thú)' : '🦗 Vạn Cổ Bí Quật (Banner Cổ Trùng)'}
            </h2>
            <p className="text-xs text-slate-300 max-w-xl">
              {isNguThu
                ? `Bể Triệu Hồi gồm ${PET_POOL.length} Linh Thú (3 UR Chí Tôn • 6 SSR • 8 SR • 12 R): Thái Cổ Tổ Long, Bất Tử Phượng Hoàng, Hỗn Độn Bạch Trạch, Chu Tước, Thanh Long...`
                : `Bể Triệu Hồi gồm ${GU_POOL.length} Cổ Trùng (3 UR Chí Tôn • 6 SSR • 8 SR • 12 R): Túc Mệnh Tiên Cổ, Hỗn Độn Đế Hoàng Cổ, Vĩnh Hằng Luân Hồi Cổ, Xuân Thu Thiền...`}
            </p>
          </div>

          {/* Currency & Pity */}
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-amber-950/60 border border-amber-400/45 flex items-center gap-1.5 text-xs">
                <span>🎟️</span>
                <span className="text-amber-200">Vé Quay:</span>
                <span className="font-mono font-black text-amber-300 text-sm">{freeTickets}</span>
              </div>
              <div className="px-3.5 py-1.5 rounded-xl bg-black/50 border border-slate-800 flex items-center gap-2 text-xs">
                <CurrencyIcon faction={profile.faction} className="w-4 h-4 shrink-0" />
                <span className="text-slate-400">{currencyLabel}:</span>
                <span className="font-mono font-bold text-white text-sm">{currency}</span>
              </div>
            </div>
            <div className="text-[11px] text-amber-300 font-medium">
              Bảo hiểm SSR (Pity): <span className="font-mono font-bold">{pity} / 30</span> lượt
            </div>
          </div>
        </div>

        {/* Pity Bar */}
        <div className="mt-4 w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
            style={{ width: `${Math.min(100, (pity / 30) * 100)}%` }}
          />
        </div>

        {/* Roll Buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3 relative z-10">
          <button
            onClick={() => handleRoll(1)}
            disabled={isRolling}
            className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs flex items-center gap-2 transition disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>
              {isRolling
                ? 'Đang Triệu Hồi...'
                : freeTickets >= 1
                ? '🎟️ Quay 1 Lần (Dùng 1 Vé Miễn Phí)'
                : `Quay 1 Lần (100 ${currencyLabel})`}
            </span>
          </button>

          <button
            onClick={() => handleRoll(10)}
            disabled={isRolling}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
          >
            <Star className="w-4 h-4 fill-slate-950" />
            <span>
              {isRolling
                ? 'Đang Triệu Hồi...'
                : freeTickets >= 10
                ? '🎟️ Quay 10 Lần (Dùng 10 Vé Miễn Phí • Bảo Đảm SR+)'
                : `Quay 10 Lần (900 ${currencyLabel} • Bảo Đảm SR+)`}
            </span>
          </button>

          <span className="text-[11px] text-slate-400 ml-auto">
            Tỉ lệ: UR 0.5% (Siêu Hiếm) • SSR 4% • SR 20% • R 75.5%
          </span>
        </div>

        {/* Đổi Linh Thạch / Nguyên Thạch lấy Vé Triệu Hồi */}
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 relative z-10">
          <span className="text-[11px] font-bold text-amber-200 flex items-center gap-1.5">
            🎟️ Đổi {currencyLabel} lấy Vé Triệu Hồi:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleBuyTickets(1, 100)}
              disabled={isRolling || currency < 100}
              className="px-3 py-1.5 rounded-lg bg-black/55 hover:bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-bold disabled:opacity-40 transition"
            >
              Mua 1 Vé (100 {currencyLabel})
            </button>
            <button
              type="button"
              onClick={() => handleBuyTickets(5, 475)}
              disabled={isRolling || currency < 475}
              className="px-3 py-1.5 rounded-lg bg-black/55 hover:bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-bold disabled:opacity-40 transition"
            >
              Mua 5 Vé (475 {currencyLabel})
            </button>
            <button
              type="button"
              onClick={() => handleBuyTickets(10, 900)}
              disabled={isRolling || currency < 900}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/60 text-amber-100 text-[11px] font-extrabold disabled:opacity-40 transition"
            >
              Mua 10 Vé (900 {currencyLabel} • -10%)
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* SÂN KHẤU XEM THỬ CHIÊU THỨC & ULTI 60FPS CỦA CÁC UR / SSR         */}
      {/* ================================================================= */}
      {activePreview && previewKit && (
        <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-[#0a131a] via-[#0c1018] to-[#120d16] p-4 space-y-3 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-amber-400" />
                Xem Thử Hiệu Ứng Tấn Công Độc Quyền UR / SSR & Truyền Thuyết
              </h3>
              <p className="text-[11px] text-slate-400">
                Chọn bất kỳ {isNguThu ? 'Linh Thú UR (Đỏ) hoặc SSR' : 'Cổ Trùng UR (Đỏ) hoặc SSR'} nào bên dưới để xem trước hiệu ứng tấn công đặc biệt & đọc truyền thuyết!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPreviewStage((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 text-xs font-bold transition"
            >
              {showPreviewStage ? 'Thu Gọn Sân Khấu ▲' : '🎬 Mở Sân Khấu Xem Thử ▼'}
            </button>
          </div>

          {/* Thanh chọn nhanh các UR & SSR */}
          <div className="flex flex-wrap gap-2">
            {ssrShowcase.map((u, idx) => (
              <button
                key={u.name}
                type="button"
                onClick={() => {
                  setPreviewIdx(idx);
                  setShowPreviewStage(true);
                }}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold flex items-center gap-2 transition ${
                  previewIdx === idx && showPreviewStage
                    ? u.rarity === 'UR'
                      ? 'border-red-400 bg-red-600/30 text-red-100 shadow-lg shadow-red-500/25'
                      : 'border-amber-400 bg-amber-500/25 text-amber-100 shadow'
                    : u.rarity === 'UR'
                    ? 'border-red-500/55 bg-red-950/35 text-red-200 hover:border-red-400'
                    : 'border-slate-800 bg-black/45 text-slate-300 hover:border-amber-500/40'
                }`}
              >
                <img
                  src={u.art.src}
                  style={u.art.filter ? { filter: u.art.filter } : undefined}
                  alt={u.name}
                  className="w-6 h-6 rounded-md object-cover"
                />
                {u.rarity === 'UR' && (
                  <span className="badge-ur-crimson text-[9px] font-black px-1.5 py-0.5 rounded">UR</span>
                )}
                <span>{u.name}</span>
              </button>
            ))}
          </div>

          {activePreview.lore && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 ${
                activePreview.rarity === 'UR'
                  ? 'border-red-500/40 bg-gradient-to-r from-red-950/50 via-rose-950/30 to-amber-950/25'
                  : 'border-amber-500/40 bg-gradient-to-r from-amber-950/45 via-yellow-950/25 to-slate-950/40'
              }`}
            >
              <div
                className={`text-[10px] font-black uppercase tracking-wider mb-0.5 ${
                  activePreview.rarity === 'UR' ? 'text-red-300' : 'text-amber-300'
                }`}
              >
                📖 Truyền Thuyết{' '}
                {activePreview.rarity === 'UR'
                  ? isNguThu
                    ? 'Thái Cổ Thần Thú UR'
                    : 'Cổ Trùng Chí Tôn UR'
                  : isNguThu
                  ? 'Linh Thú SSR'
                  : 'Cổ Trùng SSR'}{' '}
                — {activePreview.name}
              </div>
              <p
                className={`text-[11px] leading-relaxed italic ${
                  activePreview.rarity === 'UR' ? 'text-rose-100/90' : 'text-amber-100/90'
                }`}
              >
                "{activePreview.lore}"
              </p>
            </div>
          )}

          {/* Mini-Arena World Art + 60fps Canvas VFX */}
          {showPreviewStage && (
            <div className="space-y-2.5">
              <div
                className={`relative h-[250px] w-full rounded-2xl overflow-hidden border border-amber-400/40 bg-[#050b14] ${
                  previewHit ? 'animate-arena-shake' : ''
                }`}
              >
                <img
                  src={isNguThu ? '/assets/arena-thanh-van.jpg' : '/assets/arena-hac-phong.jpg'}
                  alt="Preview Arena"
                  className="absolute inset-0 w-full h-full object-cover opacity-90 pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/55 pointer-events-none" />

                {previewFlash && (
                  <div className="absolute inset-0 z-40 pointer-events-none bg-white mix-blend-difference animate-impact-ink" />
                )}

                {previewBanner && (
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40 px-4 py-1 rounded-full bg-black/80 border border-amber-400/70 text-amber-200 text-xs font-black shadow-xl whitespace-nowrap">
                    {previewBanner}
                  </div>
                )}

                {/* Tàn ảnh khi lao tới */}
                {previewDash && (
                  <div
                    style={{ left: '38%', top: '55%', transform: 'translate(-50%, -50%) scale(1.02)' }}
                    className="absolute z-15 opacity-35 blur-[1px] pointer-events-none"
                  >
                    <AnimatedUnitSprite
                      name={activePreview.name}
                      artSrc={activePreview.art.src}
                      artFilter={activePreview.art.filter}
                      element={previewElement}
                      size="md"
                      state="attack"
                    />
                  </div>
                )}

                {/* Đơn vị SSR đang xem thử (bên trái) */}
                <div
                  style={{
                    left: previewDash ? '52%' : '25%',
                    top: '56%',
                    transform: `translate(-50%, -50%) ${previewDash ? 'scale(1.16)' : ''}`,
                    transitionTimingFunction: previewDash ? 'cubic-bezier(0.16, 1, 0.3, 1)' : 'ease-out',
                  }}
                  className="absolute z-20 transition-all duration-300 flex flex-col items-center"
                >
                  <AnimatedUnitSprite
                    name={activePreview.name}
                    artSrc={activePreview.art.src}
                    artFilter={activePreview.art.filter}
                    element={previewElement}
                    size="md"
                    state={previewDash ? 'attack' : 'idle'}
                  />
                  <span
                    className={`mt-1 px-2.5 py-0.5 rounded-full bg-black/80 border text-[10px] font-bold ${
                      activePreview.rarity === 'UR'
                        ? 'border-red-500/70 text-red-200'
                        : 'border-amber-400/50 text-amber-200'
                    }`}
                  >
                    {activePreview.name} ({activePreview.rarity})
                  </span>
                </div>

                {/* Mục tiêu Tâm Ma Tập Luyện (bên phải) */}
                <div
                  style={{ left: '74%', top: '54%', transform: 'translate(-50%, -50%)' }}
                  className="absolute z-20 flex flex-col items-center"
                >
                  <AnimatedUnitSprite
                    name="Tâm Ma Tập Luyện"
                    artSrc="/assets/gu-thiet-bi.jpg"
                    artFilter="hue-rotate(190deg) saturate(1.3)"
                    element="Tho"
                    size="md"
                    isBoss
                    state={previewHit ? 'hit' : 'idle'}
                  />
                  <span className="mt-1 px-2.5 py-0.5 rounded-full bg-black/80 border border-rose-500/50 text-[10px] font-bold text-rose-200">
                    Mục Tiêu Tập Luyện
                  </span>
                </div>

                {/* Canvas 60fps Hiệu Ứng 2D */}
                <BattleVfxCanvas events={previewVfxEvents} />
              </div>

              {/* 3 Nút Bấm Test Chiêu Thức Trực Tiếp */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => triggerPreviewAttack('basic')}
                  className="px-3 py-2 rounded-xl border border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-100 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Swords className="w-3.5 h-3.5 text-cyan-300" />
                  Đánh Thường: {previewKit.basicName}
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewAttack('skill')}
                  className="px-3 py-2 rounded-xl border border-purple-500/45 bg-purple-950/45 hover:bg-purple-900/55 text-purple-100 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                  Tuyệt Kỹ: {previewKit.skillName}
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewAttack('ult')}
                  className="px-3 py-2 rounded-xl border border-amber-400/70 bg-gradient-to-r from-amber-600/35 to-rose-600/35 hover:brightness-115 text-amber-100 text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  Đại Chiêu (Ulti): {previewKit.ultName}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Results Area */}
      {lastResults.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-[#0b1311]/90 p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300">
            ✨ Kết Quả Triệu Hồi Gần Nhất ({lastResults.length} vật phẩm)
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {lastResults.map((item) => {
              const cardStyle =
                item.rarity === 'LR'
                  ? 'card-lr-glow bg-gradient-to-b from-fuchsia-950/70 via-cyan-950/50 to-black'
                  : item.rarity === 'UR'
                  ? 'card-ur-glow bg-gradient-to-b from-red-950/80 via-rose-950/50 to-black'
                  : item.rarity === 'SSR'
                  ? 'border-amber-400 bg-gradient-to-b from-amber-950/60 to-black shadow-lg shadow-amber-500/20'
                  : item.rarity === 'SR'
                  ? 'border-purple-500/70 bg-gradient-to-b from-purple-950/50 to-black'
                  : 'border-slate-800 bg-slate-950/70';

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 text-center flex flex-col items-center justify-between space-y-2 ${cardStyle}`}
                >
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      item.rarity === 'LR'
                        ? 'badge-lr-prismatic'
                        : item.rarity === 'UR'
                        ? 'badge-ur-crimson'
                        : item.rarity === 'SSR'
                        ? 'bg-amber-400 text-slate-950'
                        : item.rarity === 'SR'
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.rarity}
                  </span>

                  {item.kind === 'pet' || item.kind === 'gu' ? (
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-white/15 bg-black shadow-md my-1">
                      <img
                        src={item.kind === 'pet' ? getPetArt(item.name).src : getGuArt(item.name).src}
                        style={
                          (item.kind === 'pet' ? getPetArt(item.name).filter : getGuArt(item.name).filter)
                            ? {
                                filter:
                                  item.kind === 'pet'
                                    ? getPetArt(item.name).filter
                                    : getGuArt(item.name).filter,
                              }
                            : undefined
                        }
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="text-3xl py-2">{item.avatar}</div>
                  )}

                  <div>
                    <p className="text-xs font-bold text-white leading-tight">{item.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{item.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
