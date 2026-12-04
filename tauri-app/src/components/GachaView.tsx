import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { GachaReward, PlayerProfile, Rarity } from '../types';
import {
  rollBanner,
  PET_POOL,
  GU_POOL,
  getActiveBannerSchedule,
  getBannerDropRates,
} from '../data/gachaPool';
import { getPetArt, getGuArt } from '../utils/petAssets';
import { getUnitSkillKit, getUnitVfxTheme, getUnitFiveElement } from '../data/combatSkills';
import { AnimatedUnitSprite } from './AnimatedUnitSprite';
import { BattleVfxCanvas, VfxBurstEvent, resolveUnitVfxStyle } from './BattleVfxCanvas';
import { sfx } from '../utils/soundEngine';
import { CurrencyIcon } from './XianxiaIcons';
import { getRealmInfo } from '../data/realmSystem';
import { Sparkles, Star, Eye, Zap, Swords, Clock, List, X } from 'lucide-react';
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
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [showRateModal, setShowRateModal] = useState(false);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const isNguThu = profile.faction === 'NguThu';
  const schedule = getActiveBannerSchedule(profile.faction, nowMs);
  const activeBanner = schedule.activeBanner;
  const urPity = profile.ur_pity || 0;
  const formatHms = (ms: number) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };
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

  const getMaxSlots = (): number => getRealmInfo(profile).maxSlots;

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
      const { rewards, newPity, newUrPity } = rollBanner(
        profile.faction,
        count,
        pity,
        urPity,
        activeBanner
      );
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
        addToast(`🔥🔴 THIÊN ĐỊA BIẾN SẮC! Triệu hồi thành công ${activeBanner.urName} (UR 0.35%)!`);
      } else if (hasSSR) {
        confetti({ particleCount: 200, spread: 100, origin: { y: 0.45 } });
        addToast('🌟 KINH THIÊN ĐỘNG ĐỊA! Triệu hồi thành công phẩm chất SSR!');
      } else {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.55 } });
        addToast(
          useTickets
            ? `🎟️ Đã dùng ${count} Vé Quay x${count}!`
            : `🎲 Hoàn tất triệu hồi x${count}!`
        );
      }

      // Cập nhật profile: trừ vé miễn phí hoặc tiền & thêm phần thưởng + lưu UR pity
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
          ur_pity: newUrPity,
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
    <div className="space-y-5">
      {/* 3 BANNER UR XOAY VÒNG MỖI 24 TIẾNG */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {schedule.banners.map((bn, idx) => {
          const isActive = idx === schedule.activeIndex;
          const urArt = isNguThu ? getPetArt(bn.urName) : getGuArt(bn.urName);
          return (
            <div
              key={bn.id}
              className={`rounded-2xl border p-3 flex items-center gap-3 transition ${
                isActive
                  ? `bg-gradient-to-br ${bn.accentClass} shadow-[0_0_22px_rgba(244,63,94,0.25)]`
                  : 'border-slate-800 bg-black/45 opacity-60'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 ${
                  isActive ? 'border-rose-400' : 'border-slate-700'
                }`}
              >
                <img
                  src={urArt.src}
                  alt={bn.urName}
                  className="w-full h-full object-cover"
                  style={{ filter: urArt.filter }}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-white truncate">{bn.title}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-black shrink-0 ${
                      isActive ? 'bg-rose-500 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isActive ? '🔥 ĐANG MỞ' : '⏳ Chờ xoay'}
                  </span>
                </div>
                <div className="text-[11px] font-bold text-rose-300 truncate mt-0.5">UR: {bn.urName}</div>
                <div className="text-[10px] text-amber-200/85 truncate">
                  SSR: {bn.ssrNames.join(' • ')}
                </div>
                <div className="text-[9px] text-purple-300/85 truncate">
                  SR UP: {bn.srNames.join(' • ')}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Gacha Banner (Hero UR Artwork + SSR/SR Rate-Up Showcase) */}
      {(() => {
        const heroUrArt = isNguThu ? getPetArt(activeBanner.urName) : getGuArt(activeBanner.urName);
        const heroUrPoolEntry = isNguThu
          ? PET_POOL.find((p) => p.name === activeBanner.urName)
          : GU_POOL.find((g) => g.name === activeBanner.urName);
        return (
          <div
            className={`rounded-2xl border p-4 sm:p-5 relative overflow-hidden bg-gradient-to-br ${activeBanner.accentClass}`}
          >
            <div className="absolute -right-16 -top-16 w-72 h-72 bg-rose-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -left-12 -bottom-16 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row gap-5 items-stretch relative z-10">
              {/* CỘT TRÁI: ẢNH LỚN UR CHÍ TÔN */}
              <button
                type="button"
                onClick={() => {
                  const foundIdx = ssrShowcase.findIndex((u) => u.name === activeBanner.urName);
                  if (foundIdx >= 0) {
                    setPreviewIdx(foundIdx);
                    setShowPreviewStage(true);
                  }
                }}
                title="Nhấn để xem thử hiệu ứng chiêu thức UR này bên dưới"
                className="group relative w-full md:w-64 aspect-square md:aspect-auto md:min-h-[260px] rounded-2xl overflow-hidden border-2 border-rose-400/75 bg-black shadow-[0_0_32px_rgba(244,63,94,0.35)] shrink-0 text-left transition hover:scale-[1.01]"
              >
                <img
                  src={heroUrArt.src}
                  alt={activeBanner.urName}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  style={heroUrArt.filter ? { filter: heroUrArt.filter } : undefined}
                />
                <div className="absolute inset-x-0 top-0 p-2.5 flex items-center justify-between gap-1 bg-gradient-to-b from-black/85 to-transparent">
                  <span className="px-2 py-0.5 rounded-full badge-ur-crimson text-[10px] font-black shadow">
                    UR CHÍ TÔN • RATE UP
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-black/75 border border-rose-400/50 text-[9px] font-bold text-rose-200">
                    0.25%
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/95 via-black/75 to-transparent space-y-0.5">
                  <div className="text-base font-black text-amber-100 leading-tight drop-shadow">
                    {activeBanner.urName}
                  </div>
                  {heroUrPoolEntry && (
                    <div className="text-[10px] text-rose-200/95 line-clamp-2">
                      ⚡ {heroUrPoolEntry.skill_name} — {heroUrPoolEntry.skill_description}
                    </div>
                  )}
                </div>
              </button>

              {/* CỘT PHẢI: THÔNG TIN BANNER + SSR/SR RATE UP + NÚT QUAY */}
              <div className="flex-1 flex flex-col justify-between gap-3.5 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-amber-300 bg-black/60 border border-amber-500/45 px-2.5 py-0.5 rounded-full">
                        Banner Xoay Vòng 24h
                      </span>
                      <span className="text-[11px] font-mono text-cyan-200 bg-black/60 border border-cyan-500/35 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Đổi Banner sau: {formatHms(schedule.msUntilNextRotation)}
                      </span>
                    </div>
                    <h2 className="text-xl font-extrabold text-white leading-tight">
                      {activeBanner.title} — <span className="text-rose-300">{activeBanner.urName}</span>
                    </h2>
                  </div>

                  {/* Currency & Pity */}
                  <div className="flex flex-col items-end gap-1.5">
                    <div className="flex items-center gap-2">
                      <div className="px-2.5 py-1 rounded-xl bg-amber-950/65 border border-amber-400/45 flex items-center gap-1.5 text-xs">
                        <span>🎟️</span>
                        <span className="text-amber-200">Vé:</span>
                        <span className="font-mono font-black text-amber-300 text-sm">{freeTickets}</span>
                      </div>
                      <div className="px-3 py-1 rounded-xl bg-black/55 border border-slate-700 flex items-center gap-1.5 text-xs">
                        <CurrencyIcon faction={profile.faction} className="w-4 h-4 shrink-0" />
                        <span className="font-mono font-bold text-white text-sm">{currency}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-medium">
                      <span className="text-amber-300">
                        Pity SSR: <strong className="font-mono">{pity}/30</strong>
                      </span>
                      <span className="text-rose-300">
                        Pity UR: <strong className="font-mono">{urPity}/120</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pity Bars */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800" title="Bảo hiểm SSR 30 lượt">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-300"
                      style={{ width: `${Math.min(100, (pity / 30) * 100)}%` }}
                    />
                  </div>
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800" title="Bảo hiểm UR 120 lượt">
                    <div
                      className="h-full bg-gradient-to-r from-rose-600 to-amber-300 transition-all duration-300"
                      style={{ width: `${Math.min(100, (urPity / 120) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* RATE UP SSR (75%) & SR (60%) TRÊN BANNER */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* SSR UP */}
                  <div className="rounded-xl border border-amber-400/40 bg-black/45 p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-black text-amber-300">
                      <span>⭐ SSR RATE UP (75% khi ra SSR)</span>
                      <span className="font-mono text-amber-200">1.50% / tướng</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {activeBanner.ssrNames.map((name) => {
                        const uArt = isNguThu ? getPetArt(name) : getGuArt(name);
                        return (
                          <div
                            key={name}
                            className="flex items-center gap-2 rounded-lg bg-amber-950/35 border border-amber-500/35 p-1.5"
                          >
                            <img
                              src={uArt.src}
                              alt={name}
                              className="w-9 h-9 rounded-lg object-cover border border-amber-300/60 shrink-0"
                              style={uArt.filter ? { filter: uArt.filter } : undefined}
                            />
                            <div className="min-w-0">
                              <div className="text-[10px] font-extrabold text-amber-100 truncate">{name}</div>
                              <span className="inline-block text-[8px] font-black px-1 py-0.2 rounded bg-amber-400 text-slate-950">
                                RATE UP
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* SR UP */}
                  <div className="rounded-xl border border-purple-400/40 bg-black/45 p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between text-[10px] font-black text-purple-300">
                      <span>✦ SR RATE UP (60% khi ra SR)</span>
                      <span className="font-mono text-purple-200">6.00% / tướng</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {activeBanner.srNames.map((name) => {
                        const uArt = isNguThu ? getPetArt(name) : getGuArt(name);
                        return (
                          <div
                            key={name}
                            className="flex items-center gap-2 rounded-lg bg-purple-950/35 border border-purple-500/35 p-1.5"
                          >
                            <img
                              src={uArt.src}
                              alt={name}
                              className="w-9 h-9 rounded-lg object-cover border border-purple-300/60 shrink-0"
                              style={uArt.filter ? { filter: uArt.filter } : undefined}
                            />
                            <div className="min-w-0">
                              <div className="text-[10px] font-extrabold text-purple-100 truncate">{name}</div>
                              <span className="inline-block text-[8px] font-black px-1 py-0.2 rounded bg-purple-500 text-white">
                                UP 60%
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Roll Buttons + Chi Tiết Tỉ Lệ */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => handleRoll(1)}
                    disabled={isRolling}
                    className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-xs flex items-center gap-2 transition disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>
                      {isRolling
                        ? 'Đang Triệu Hồi...'
                        : freeTickets >= 1
                        ? '🎟️ Quay 1 (1 Vé)'
                        : `Quay 1 (100 ${currencyLabel})`}
                    </span>
                  </button>

                  <button
                    onClick={() => handleRoll(10)}
                    disabled={isRolling}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition disabled:opacity-50"
                  >
                    <Star className="w-4 h-4 fill-slate-950" />
                    <span>
                      {isRolling
                        ? 'Đang Triệu Hồi...'
                        : freeTickets >= 10
                        ? '🎟️ Quay 10 (10 Vé • SR+)'
                        : `Quay 10 (900 ${currencyLabel} • SR+)`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowRateModal(true)}
                    className="ml-auto px-3.5 py-2.5 rounded-xl bg-black/60 hover:bg-cyan-950/60 border border-cyan-400/50 text-cyan-200 text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>Xem Tỉ Lệ Toàn Bộ Banner</span>
                  </button>
                </div>
              </div>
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
        );
      })()}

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

      {/* MODAL CHI TIẾT TỈ LỆ TOÀN BỘ BANNER */}
      {showRateModal && (() => {
        const { entries, resourcePackRate } = getBannerDropRates(profile.faction, activeBanner);
        const groups: Array<{ rarity: Rarity; title: string; summary: string; borderCls: string }> = [
          {
            rarity: 'UR',
            title: '🔴 UR Chí Tôn (0.35% — Tối đa 1 UR / 10 lần • Pity 120)',
            summary: 'UR Banner 0.25% (Rate-Up x5) • 2 UR còn lại 0.05%/tướng',
            borderCls: 'border-rose-500/45 bg-rose-950/20',
          },
          {
            rarity: 'SSR',
            title: '🟡 SSR Thượng Cổ (4.00% — Pity 30)',
            summary: '75% rơi vào 2 SSR Rate-Up • 25% chia đều SSR thường',
            borderCls: 'border-amber-500/40 bg-amber-950/15',
          },
          {
            rarity: 'SR',
            title: '🟣 SR Tinh Anh (20.00% — Đảm bảo ≥1 SR+ khi Quay 10)',
            summary: '60% rơi vào 2 SR Rate-Up • 40% chia đều SR thường',
            borderCls: 'border-purple-500/40 bg-purple-950/15',
          },
          {
            rarity: 'R',
            title: '⚪ R Phàm Phẩm & Tài Nguyên (75.65%)',
            summary: `55% Cổ/Thú R (41.61%) • 45% Túi Thức Ăn/Đá (${resourcePackRate.toFixed(2)}%)`,
            borderCls: 'border-slate-700/70 bg-slate-950/40',
          },
        ];
        return createPortal(
          <div
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowRateModal(false)}
          >
            <div
              className="xianxia-panel rounded-2xl w-full max-w-3xl max-h-[86vh] flex flex-col overflow-hidden border border-amber-400/50 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3.5 border-b border-amber-500/25 flex items-center justify-between bg-black/60 shrink-0">
                <div>
                  <h3 className="text-sm font-black text-amber-200">
                    📊 Bảng Tỉ Lệ Chi Tiết — {activeBanner.title}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Toàn bộ {entries.length} {isNguThu ? 'Linh Thú' : 'Cổ Trùng'} &amp; vật phẩm trong vòng quay hiện tại (tổng 100.00%)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRateModal(false)}
                  className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 overflow-y-auto space-y-4">
                {groups.map((grp) => {
                  const list = entries.filter((e) => e.rarity === grp.rarity);
                  return (
                    <div key={grp.rarity} className={`rounded-xl border p-3.5 space-y-2.5 ${grp.borderCls}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-black text-white">{grp.title}</span>
                        <span className="text-[10px] text-slate-300">{grp.summary}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {list.map((entry) => {
                          const uArt = isNguThu ? getPetArt(entry.name) : getGuArt(entry.name);
                          return (
                            <div
                              key={entry.name}
                              className={`rounded-xl border px-2.5 py-2 flex items-center gap-2.5 bg-black/55 ${
                                entry.rateUp ? 'border-amber-400/65' : 'border-slate-800/90'
                              }`}
                            >
                              <img
                                src={uArt.src}
                                alt={entry.name}
                                className="w-9 h-9 rounded-lg object-cover border border-white/15 shrink-0"
                                style={uArt.filter ? { filter: uArt.filter } : undefined}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-bold text-white truncate">{entry.name}</span>
                                  {entry.rateUp && (
                                    <span className="px-1.5 py-0.2 rounded bg-rose-500 text-[9px] font-black text-white shrink-0">
                                      RATE UP
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-400 truncate">{entry.subtitle}</div>
                              </div>
                              <span className="font-mono text-xs font-black text-amber-300 shrink-0">
                                {entry.ratePercent.toFixed(2)}%
                              </span>
                            </div>
                          );
                        })}
                        {grp.rarity === 'R' && (
                          <div className="sm:col-span-2 rounded-xl border border-emerald-500/35 bg-emerald-950/20 px-3 py-2 flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-emerald-200">
                              🎁 Túi Tài Nguyên / Thức Ăn R (x3 Thức Ăn hoặc +60 Đá)
                            </span>
                            <span className="font-mono text-xs font-black text-emerald-300">
                              {resourcePackRate.toFixed(2)}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body
        );
      })()}
    </div>
  );
};
