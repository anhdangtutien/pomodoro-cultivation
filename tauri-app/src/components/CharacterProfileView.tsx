import React, { useState } from 'react';
import { CoTrung, Faction, LinhThu, PlayerProfile } from '../types';
import {
  CHARACTER_AVATARS,
  getCharacterAvatar,
  isCharacterAvatarUnlocked,
  getPetArt,
  getGuArt,
} from '../utils/petAssets';
import { Heart, Sword, Shield, Sparkles, Trophy, Flame, Clock, Award, Check, RotateCcw, Lock, LogOut, Server } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  TIEN_REALMS,
  CO_REALMS,
  formatPetRealm,
  getRealmInfo,
  modifyBreakthroughItem,
  TIME_REVERSAL_ITEM_ID,
  TIME_REVERSAL_CRAFT_COST,
  canUnlockTimeReversal,
  executeTimeReversal,
} from '../data/realmSystem';
import {
  getAptitudeMeta,
  getAptitudeDisplayName,
  getNextAptitudeTier,
  getAptitudeUpgradeRequirement,
  createInitialStoryState,
  computeAverageStoryAlignment,
} from '../data/storyEngine';

interface CharacterProfileViewProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  realmDisplay: string;
  combatPower: number;
  addToast: (msg: string) => void;
  currentServer?: string;
  onSwitchServer?: () => void;
  onLogout?: () => void;
}

export const CharacterProfileView: React.FC<CharacterProfileViewProps> = ({
  profile,
  setProfile,
  realmDisplay,
  combatPower,
  addToast,
  currentServer,
  onSwitchServer,
  onLogout,
}) => {
  const avatar = getCharacterAvatar(profile.faction, profile.avatar_id);
  const isNguThu = profile.faction === 'NguThu';
  const realmInfo = getRealmInfo(profile);

  // State cho Nghịch Chuyển Thời Không (Quay lại từ đầu mang theo 1 UR/SSR/SR đặc biệt)
  const reversalStatus = canUnlockTimeReversal(profile);
  const reversalItemCount = profile.breakthrough_items?.[TIME_REVERSAL_ITEM_ID] || 0;
  const eligibleReversalUnits: Array<{
    key: string;
    kind: 'pet' | 'gu';
    unit: LinhThu | CoTrung;
    locLabel: string;
  }> = [
    ...profile.active_pets.map((p) => ({ key: `pet-${p.id}`, kind: 'pet' as const, unit: p, locLabel: 'Xuất Chiến' })),
    ...(profile.assist_pet
      ? [{ key: `pet-${profile.assist_pet.id}`, kind: 'pet' as const, unit: profile.assist_pet, locLabel: 'Phụ Trợ' }]
      : []),
    ...(profile.pet_storage || []).map((p) => ({ key: `pet-${p.id}`, kind: 'pet' as const, unit: p, locLabel: 'Trong Kho' })),
    ...profile.active_gus.map((g) => ({ key: `gu-${g.id}`, kind: 'gu' as const, unit: g, locLabel: 'Xuất Chiến' })),
    ...(profile.assist_gu
      ? [{ key: `gu-${profile.assist_gu.id}`, kind: 'gu' as const, unit: profile.assist_gu, locLabel: 'Phụ Trợ' }]
      : []),
    ...(profile.gu_storage || []).map((g) => ({ key: `gu-${g.id}`, kind: 'gu' as const, unit: g, locLabel: 'Trong Kho' })),
  ].filter((item) => {
    const r = item.unit.rarity || 'R';
    return r === 'LR' || r === 'UR' || r === 'SSR' || r === 'SR';
  });

  const [selectedCarryKey, setSelectedCarryKey] = useState<string>(
    () => eligibleReversalUnits[0]?.key || ''
  );
  const [targetReversalFaction, setTargetReversalFaction] = useState<Faction>(profile.faction);
  const [confirmReversal, setConfirmReversal] = useState(false);

  const selectedCarry =
    eligibleReversalUnits.find((c) => c.key === selectedCarryKey) || eligibleReversalUnits[0] || null;
  const isSpecialXuanThuTransform =
    selectedCarry?.kind === 'gu' &&
    selectedCarry.unit.name.toLowerCase().includes('xuân thu') &&
    targetReversalFaction === 'NguThu';

  const handleCraftReversalItem = () => {
    const curStones = isNguThu ? profile.inventory.linh_thach : profile.inventory.nguyen_thach;
    if (curStones < TIME_REVERSAL_CRAFT_COST) {
      addToast(
        `⚠️ Cần ${TIME_REVERSAL_CRAFT_COST} ${isNguThu ? 'Linh Thạch' : 'Nguyên Thạch'} để ngưng tụ ⏳ Quang Âm Nghịch Chuyển Lệnh!`
      );
      return;
    }
    setProfile((prev) => {
      const next: PlayerProfile = {
        ...prev,
        inventory: {
          ...prev.inventory,
          linh_thach:
            prev.faction === 'NguThu'
              ? Math.max(0, prev.inventory.linh_thach - TIME_REVERSAL_CRAFT_COST)
              : prev.inventory.linh_thach,
          nguyen_thach:
            prev.faction === 'CoSu'
              ? Math.max(0, prev.inventory.nguyen_thach - TIME_REVERSAL_CRAFT_COST)
              : prev.inventory.nguyen_thach,
        },
      };
      return modifyBreakthroughItem(next, TIME_REVERSAL_ITEM_ID, 1);
    });
    addToast('⏳ Ngưng tụ thành công +1 Quang Âm Nghịch Chuyển Lệnh!');
  };

  const handleTriggerTimeReversal = () => {
    if (!reversalStatus.unlocked) {
      addToast('⚠️ Cần đạt Bậc 6–10 (6→10 Chuyển / Luyện Hư→Tiên Đế) hoặc phá đảo 10/10 Ải Cốt Truyện!');
      return;
    }
    if (reversalItemCount <= 0) {
      addToast('⚠️ Cần sở hữu ít nhất 1 ⏳ Quang Âm Nghịch Chuyển Lệnh!');
      return;
    }
    if (!selectedCarry) {
      addToast('⚠️ Cần chọn 1 Cổ Trùng / Linh Thú bậc UR, SSR hoặc SR để mang theo!');
      return;
    }
    if (!confirmReversal) {
      setConfirmReversal(true);
      return;
    }

    confetti({ particleCount: 180, spread: 105, origin: { y: 0.45 } });
    const carriedPayload =
      selectedCarry.kind === 'pet'
        ? ({ kind: 'pet', unit: selectedCarry.unit as LinhThu } as const)
        : ({ kind: 'gu', unit: selectedCarry.unit as CoTrung } as const);
    setProfile((prev) => executeTimeReversal(prev, carriedPayload, targetReversalFaction, createInitialStoryState()));
    setConfirmReversal(false);
    addToast(
      isSpecialXuanThuTransform
        ? '⏳ NGHỊCH CHUYỂN THÀNH CÔNG! Xuân Thu Thiền đã hóa thân thành Thời Quang Linh Thú đồng hành cùng bạn quay về khởi nguyên!'
        : `⏳ NGHỊCH CHUYỂN THỜI KHÔNG THÀNH CÔNG! Mang theo [${selectedCarry.unit.name}] bắt đầu kiếp mới!`
    );
  };

  // Tính chỉ số bản thể tổng hợp (Chủ nhân + Linh thú / Cổ trùng)
  const totalHp = isNguThu
    ? 200 + profile.active_pets.reduce((s, p) => s + p.max_hp, 0)
    : 250 + profile.active_gus.reduce((s, g) => s + g.hp_bonus, 0);

  const totalAtk = isNguThu
    ? 40 + profile.active_pets.reduce((s, p) => s + p.atk, 0)
    : 45 + profile.active_gus.reduce((s, g) => s + g.atk_bonus, 0);

  const totalDef = isNguThu
    ? 25 + profile.active_pets.reduce((s, p) => s + p.def, 0)
    : 30 + profile.active_gus.reduce((s, g) => s + g.def_bonus, 0);

  const spiritSense = 100 + profile.total_focus_minutes * 2 + profile.current_streak_days * 15;

  const getTitle = () => {
    if (profile.total_focus_minutes >= 600) return 'Vô Thượng Đạo Tôn';
    if (profile.total_focus_minutes >= 200) return 'Khổ Tu Chân Nhân';
    if (profile.win_count >= 5) return 'Lôi Đài Kiếm Chủ';
    if (profile.focus_sessions_completed >= 2) return 'Tinh Tấn Đạo Giả';
    return 'Tân Thủ Nhập Đạo';
  };

  const handleChangeAvatar = (avatarId: string, name: string) => {
    setProfile((prev) => ({ ...prev, avatar_id: avatarId }));
    addToast(`✨ Đã chuyển đổi pháp tướng thành [${name}]!`);
  };

  // =========================================================================
  // NGHỊCH THIÊN CẢI MỆNH / TẨY TỦY TƯ CHẤT (F->D: 1, D->C: 10, C->B: 100, B->A: 1000, A->S: 1000)
  // =========================================================================
  const curAptitude = getAptitudeMeta(profile.aptitude_tier);
  const curAptitudeName = getAptitudeDisplayName(profile.faction, profile.aptitude_tier);
  const nextAptitudeTier = getNextAptitudeTier(profile.aptitude_tier);
  const nextAptitudeMeta = nextAptitudeTier ? getAptitudeMeta(nextAptitudeTier) : null;
  const nextAptitudeName = nextAptitudeTier
    ? getAptitudeDisplayName(profile.faction, nextAptitudeTier)
    : null;
  const reqPoints = getAptitudeUpgradeRequirement(profile.aptitude_tier);
  const curProgress = profile.aptitude_progress || 0;
  const tayTuyCount = profile.breakthrough_items?.tay_tuy_linh_dich || 0;
  const huyetChauCount = profile.breakthrough_items?.huyet_tinh_ma_chau || 0;

  const handleCraftAptitudeItem = (kind: 'tay_tuy' | 'huyet_chau', batch: number = 1) => {
    if (kind === 'tay_tuy') {
      const needFood = 3 * batch;
      const petDan = profile.pet_food_bag?.linh_thu_dan || 0;
      const nguyetLan = profile.inventory.food_nguyet_lan || 0;
      if (isNguThu && petDan < needFood) {
        addToast(`⚠️ Cần ${needFood} 💊 Linh Thú Đan để luyện ${batch} 🌿 Tẩy Tủy Linh Dịch!`);
        return;
      }
      if (!isNguThu && nguyetLan < needFood) {
        addToast(`⚠️ Cần ${needFood} 🍃 Nguyệt Lan Diệp để luyện ${batch} 🌿 Tẩy Tủy Linh Dịch!`);
        return;
      }
      setProfile((prev) => {
        let next = { ...prev };
        if (prev.faction === 'NguThu') {
          const bag = prev.pet_food_bag || { linh_thu_dan: 3, chu_qua: 1, huyet_nhuc: 0 };
          next.pet_food_bag = { ...bag, linh_thu_dan: Math.max(0, bag.linh_thu_dan - needFood) };
        } else {
          next.inventory = {
            ...prev.inventory,
            food_nguyet_lan: Math.max(0, prev.inventory.food_nguyet_lan - needFood),
          };
        }
        return modifyBreakthroughItem(next, 'tay_tuy_linh_dich', batch);
      });
      addToast(`🌿 Luyện chế thành công +${batch} Tẩy Tủy Linh Dịch!`);
    } else {
      const needDoc = 2 * batch;
      if (profile.inventory.food_thien_nien_doc < needDoc) {
        addToast(`⚠️ Cần ${needDoc} ☠️ Thiên Niên Độc Thảo để ngưng tụ ${batch} 🩸 Huyết Tinh Ma Châu!`);
        return;
      }
      setProfile((prev) => {
        const next = {
          ...prev,
          inventory: {
            ...prev.inventory,
            food_thien_nien_doc: Math.max(0, prev.inventory.food_thien_nien_doc - needDoc),
          },
        };
        return modifyBreakthroughItem(next, 'huyet_tinh_ma_chau', batch);
      });
      addToast(`🩸 Ngưng tụ thành công +${batch} Huyết Tinh Ma Châu!`);
    }
  };

  const handlePourAptitude = (method: 'chinh' | 'ma', requestedQty: number) => {
    if (!nextAptitudeTier || reqPoints <= 0) {
      addToast('👑 Tư chất của bạn đã đạt Đỉnh Phong Bậc S (Thiên Đạo Chí Tôn)!');
      return;
    }

    const stock = method === 'chinh' ? tayTuyCount : huyetChauCount;
    if (stock <= 0) {
      addToast(
        method === 'chinh'
          ? '⚠️ Hết 🌿 Tẩy Tủy Linh Dịch! Hãy săn Quà 3★ Vượt Ải, Bế Quan 50p hoặc luyện chế bên dưới.'
          : '⚠️ Hết 🩸 Huyết Tinh Ma Châu! Hãy hạ Boss Ải hoặc ngưng tụ từ Thiên Niên Độc Thảo.'
      );
      return;
    }

    const ptsPerItem = method === 'chinh' ? 1 : 2;
    const remainingPts = Math.max(1, reqPoints - curProgress);
    const maxNeededItems = Math.ceil(remainingPts / ptsPerItem);
    const useQty = Math.min(stock, requestedQty, maxNeededItems);
    const gainedPts = useQty * ptsPerItem;
    const totalPts = curProgress + gainedPts;
    const willAdvance = totalPts >= reqPoints;

    if (willAdvance) {
      confetti({ particleCount: 160, spread: 95, origin: { y: 0.45 } });
    }

    setProfile((prev) => {
      const consumed = modifyBreakthroughItem(
        prev,
        method === 'chinh' ? 'tay_tuy_linh_dich' : 'huyet_tinh_ma_chau',
        -useQty
      );
      const curStory = consumed.story || createInitialStoryState();
      const daoGain = method === 'chinh' ? Math.min(25, useQty * 2) : 0;
      const maGain = method === 'ma' ? Math.min(40, useQty * 6) : 0;

      if (willAdvance) {
        const leftover = Math.max(0, totalPts - reqPoints);
        const newDisplay = getAptitudeDisplayName(consumed.faction, nextAptitudeTier);
        return {
          ...consumed,
          aptitude_tier: nextAptitudeTier,
          aptitude_progress: nextAptitudeTier === 'ThienDao' ? 0 : leftover,
          linh_can: newDisplay,
          story: {
            ...curStory,
            dao_tam: curStory.dao_tam + daoGain + (method === 'chinh' ? 12 : 0),
            ma_tinh: curStory.ma_tinh + maGain,
            destiny_points: Math.min(100, curStory.destiny_points + 10),
            chronicle: [
              {
                id: crypto.randomUUID(),
                chapter: curStory.chapters_completed,
                title: method === 'chinh' ? 'Nghi Thức Tẩy Tủy Đột Phá Tư Chất' : 'Huyết Lệ Cấm Thuật Cải Mệnh',
                choiceText: `Tích lũy đủ ${reqPoints.toLocaleString()} điểm Tẩy Tủy (${curAptitude.rankLetter} ➔ ${nextAptitudeMeta?.rankLetter})`,
                outcome: `Nghịch thiên cải mệnh thành công, thăng cấp lên [${newDisplay}]!`,
                alignment: method,
              },
              ...curStory.chronicle,
            ].slice(0, 20),
          },
        };
      }

      return {
        ...consumed,
        aptitude_progress: totalPts,
        story: {
          ...curStory,
          dao_tam: curStory.dao_tam + daoGain,
          ma_tinh: curStory.ma_tinh + maGain,
        },
      };
    });

    if (willAdvance) {
      addToast(
        `🌟 NGHỊCH THIÊN CẢI MỆNH THÀNH CÔNG! Tư chất đột phá từ Bậc ${curAptitude.rankLetter} lên [${nextAptitudeName}]!`
      );
    } else {
      addToast(
        method === 'chinh'
          ? `🌿 Đã rót ${useQty} Tẩy Tủy Linh Dịch (+${gainedPts} điểm • Tiến độ ${totalPts.toLocaleString()}/${reqPoints.toLocaleString()})!`
          : `🩸 Đã rót ${useQty} Huyết Tinh Ma Châu (+${gainedPts} điểm • +${Math.min(40, useQty * 6)} Ma Tính • Tiến độ ${totalPts.toLocaleString()}/${reqPoints.toLocaleString()})!`
      );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT: FULL CHARACTER PORTRAIT & AVATAR SELECTOR */}
      <div className="lg:col-span-5 space-y-4">
        <div className="xianxia-panel rounded-2xl p-4 relative overflow-hidden">
          <div className="relative aspect-[3/4] w-full rounded-xl overflow-hidden border border-amber-500/40 bg-black shadow-2xl">
            <img
              src={avatar.src}
              alt={avatar.name}
              style={avatar.filter ? { filter: avatar.filter } : undefined}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060a09] via-transparent to-transparent" />

            {/* Floating Title & Nameplate */}
            <div className="absolute bottom-3 left-3 right-3 text-center">
              <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 backdrop-blur-md mb-1">
                【 {getTitle()} 】
              </span>
              <h2 className="text-xl font-extrabold text-white drop-shadow font-xianxia">
                {profile.username}
              </h2>
              <p className="text-xs text-cyan-300 font-medium">{realmDisplay}</p>
            </div>
          </div>

          {/* Avatar Switcher (8 Pháp Tướng — Mở dần theo Cốt Truyện) */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] uppercase tracking-wider text-amber-300/80 font-semibold">
                Đổi Pháp Tướng Chân Dung
              </p>
              <span className="text-[10px] text-slate-400">
                Đã vượt: {profile.story?.chapters_completed || 0}/30 Ải
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {CHARACTER_AVATARS.map((opt) => {
                const selected = avatar.id === opt.id;
                const unlocked = isCharacterAvatarUnlocked(
                  opt,
                  profile.story?.chapters_completed || 0,
                  profile.avatar_id
                );
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      if (!unlocked) {
                        addToast(`🔒 Pháp tướng [${opt.name}] mở khóa sau khi ${opt.unlockLabel}!`);
                        return;
                      }
                      handleChangeAvatar(opt.id, opt.name);
                    }}
                    className={`relative rounded-lg overflow-hidden aspect-square border-2 transition ${
                      selected
                        ? 'border-amber-400 shadow-lg shadow-amber-500/30 scale-105'
                        : unlocked
                        ? 'border-slate-800 hover:border-slate-600 opacity-85 hover:opacity-100'
                        : 'border-slate-900 opacity-45 cursor-not-allowed'
                    }`}
                    title={unlocked ? `${opt.name} — ${opt.title}` : `🔒 ${opt.name} (${opt.unlockLabel})`}
                  >
                    <img
                      src={opt.src}
                      alt={opt.name}
                      style={opt.filter ? { filter: opt.filter } : undefined}
                      className="w-full h-full object-cover object-top"
                    />
                    {selected && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                    {!unlocked && (
                      <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-[9px] font-black text-amber-200 gap-0.5">
                        <Lock className="w-3.5 h-3.5 text-amber-300" />
                        <span>Ải {opt.unlockChapter}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cài Đặt Tài Khoản (Đổi Server & Đăng Xuất) */}
          {(onSwitchServer || onLogout) && (
            <div className="mt-4 pt-3.5 border-t border-amber-500/20 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-wider text-slate-400 font-semibold">
                  ⚙️ Cài Đặt Tài Khoản
                </span>
                {currentServer && (
                  <span className="text-cyan-300 font-bold font-mono">{currentServer}</span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {onSwitchServer && (
                  <button
                    type="button"
                    onClick={onSwitchServer}
                    className="py-2 px-3 rounded-xl border border-cyan-500/40 bg-cyan-950/35 hover:bg-cyan-900/50 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <Server className="w-3.5 h-3.5" /> Đổi Server
                  </button>
                )}
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="py-2 px-3 rounded-xl border border-rose-500/40 bg-rose-950/35 hover:bg-rose-900/50 text-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Đăng Xuất
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: CULTIVATOR STATS, LINH CAN & ACHIEVEMENTS */}
      <div className="lg:col-span-7 space-y-5">
        {/* Căn Cốt & Linh Căn */}
        <div className="xianxia-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
            <h3 className="text-sm font-bold text-amber-200 tracking-wide uppercase flex items-center gap-2 font-xianxia">
              <Award className="w-4 h-4 text-amber-400" />
              Ngọc Giản Căn Cốt Tu Sĩ
            </h3>
            <span className="text-sm font-mono font-extrabold text-amber-300">
              ⚔️ {combatPower.toLocaleString()} Chiến Lực
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            {(() => {
              const align = computeAverageStoryAlignment(profile.story);
              return (
                <div
                  className="p-3 rounded-xl bg-black/40 border border-slate-800/90"
                  title={`Trung bình cộng lựa chọn Cốt Truyện: Chính(+1)×${align.counts.chinh}, Kỳ(0)×${align.counts.ky}, Ma(-1)×${align.counts.ma} (TB: ${align.averageScore})`}
                >
                  <span className="text-[10px] text-slate-400 uppercase block">Đạo Lộ Tu Hành (TB Cốt Truyện)</span>
                  <span className="text-sm font-bold text-white mt-0.5 block">
                    {align.label}
                  </span>
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    {isNguThu ? 'Tu Sĩ' : 'Cổ Sư'}
                    {align.totalChoices > 0
                      ? ` • TB ${align.averageScore >= 0 ? '+' : ''}${align.averageScore} (${align.counts.chinh}☀️ / ${align.counts.ky}☯️ / ${align.counts.ma}🩸)`
                      : ' • Hãy vượt ải để định hình Đạo Lộ'}
                  </span>
                </div>
              );
            })()}
            <div className="p-3 rounded-xl bg-black/40 border border-slate-800/90">
              <span className="text-[10px] text-slate-400 uppercase block">Tư Chất / Linh Căn</span>
              <span className={`text-xs font-bold mt-1 block ${curAptitude.colorClass}`}>
                {curAptitudeName} ({curAptitude.multiplier.toFixed(2)}x Tu Vi)
              </span>
            </div>
          </div>

          {/* 4 Core RPG Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-rose-950/20 border border-rose-900/40 text-center">
              <Heart className="w-4 h-4 text-rose-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Sinh Lực</span>
              <span className="text-sm font-mono font-bold text-rose-200">{totalHp}</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-900/40 text-center">
              <Sword className="w-4 h-4 text-amber-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Công Kích</span>
              <span className="text-sm font-mono font-bold text-amber-200">{totalAtk}</span>
            </div>
            <div className="p-3 rounded-xl bg-sky-950/20 border border-sky-900/40 text-center">
              <Shield className="w-4 h-4 text-sky-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Phòng Ngự</span>
              <span className="text-sm font-mono font-bold text-sky-200">{totalDef}</span>
            </div>
            <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-900/40 text-center">
              <Sparkles className="w-4 h-4 text-purple-400 mx-auto mb-1" />
              <span className="text-[10px] text-slate-400 block">Thần Thức</span>
              <span className="text-sm font-mono font-bold text-purple-200">{spiritSense}</span>
            </div>
          </div>
        </div>

        {/* Nghịch Thiên Cải Mệnh & Tẩy Tủy Tư Chất (F -> D -> C -> B -> A -> S) */}
        <div className="xianxia-panel rounded-2xl p-5 space-y-3.5 border border-amber-500/35">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2.5">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                🌿 Cải Mệnh &amp; Tẩy Tủy Tư Chất (Bậc F ➔ S)
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Độ khó theo bậc: <strong>F➔D: 1</strong> • <strong>D➔C: 10</strong> • <strong>C➔B: 100</strong> • <strong>B➔A: 1,000</strong> • <strong>A➔S: 1,000</strong>
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <span className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 font-mono">
                🌿 Tẩy Tủy: x{tayTuyCount}
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-950/70 border border-rose-500/40 text-rose-200 font-mono">
                🩸 Huyết Châu: x{huyetChauCount}
              </span>
            </div>
          </div>

          {nextAptitudeTier && nextAptitudeMeta ? (
            <>
              {/* Tiến Độ Tẩy Tủy */}
              <div className="rounded-xl bg-black/50 border border-slate-800 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">
                    Bậc <span className="text-amber-300">{curAptitude.rankLetter}</span> ➔ Bậc{' '}
                    <span className="text-red-300 font-black">{nextAptitudeMeta.rankLetter}</span> ({nextAptitudeName})
                  </span>
                  <span className="font-mono font-black text-amber-300">
                    {curProgress.toLocaleString()} / {reqPoints.toLocaleString()} điểm
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-red-500 transition-all duration-300"
                    style={{ width: `${Math.min(100, (curProgress / Math.max(1, reqPoints)) * 100)}%` }}
                  />
                </div>
              </div>

              {/* 2 Con Đường Cải Mệnh */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Chính Đạo */}
                <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/45 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-200">
                    <span>🌿 Tẩy Tủy Chính Đạo</span>
                    <span className="text-[10px] font-mono text-amber-300">+1 điểm / 1 🌿</span>
                  </div>
                  <p className="text-[10px] text-emerald-300/80">
                    An toàn, tăng Đạo Tâm, không nhiễm Ma Khí.
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePourAptitude('chinh', 1)}
                      className="flex-1 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white text-[10px] font-black transition"
                    >
                      Dùng x1
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePourAptitude('chinh', 10)}
                      className="flex-1 py-1.5 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 text-white text-[10px] font-black transition"
                    >
                      Dùng x10
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePourAptitude('chinh', Math.max(1, tayTuyCount))}
                      className="flex-1 py-1.5 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/50 text-amber-200 text-[10px] font-black transition"
                    >
                      Dùng Hết
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCraftAptitudeItem('tay_tuy', 1)}
                    className="w-full py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-[10px] font-bold transition"
                  >
                    ⚗️ Luyện +1 Tẩy Tủy (từ 3 {isNguThu ? '💊 Linh Thú Đan' : '🍃 Nguyệt Lan Diệp'})
                  </button>
                </div>

                {/* Ma Đạo */}
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/45 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-rose-200">
                    <span>🩸 Huyết Lệ Cấm Thuật</span>
                    <span className="text-[10px] font-mono text-amber-300">+2 điểm / 1 🩸</span>
                  </div>
                  <p className="text-[10px] text-rose-300/80">
                    Tốc độ gấp đôi (+2 điểm/viên) nhưng tăng +6 Ma Tính mỗi viên!
                  </p>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePourAptitude('ma', 1)}
                      className="flex-1 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white text-[10px] font-black transition"
                    >
                      Dùng x1
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePourAptitude('ma', 10)}
                      className="flex-1 py-1.5 rounded-lg bg-rose-700/80 hover:bg-rose-600 text-white text-[10px] font-black transition"
                    >
                      Dùng x10
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePourAptitude('ma', Math.max(1, huyetChauCount))}
                      className="flex-1 py-1.5 rounded-lg bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/50 text-amber-200 text-[10px] font-black transition"
                    >
                      Dùng Hết
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCraftAptitudeItem('huyet_chau', 1)}
                    className="w-full py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-[10px] font-bold transition"
                  >
                    🩸 Ngưng Tụ +1 Huyết Châu (từ 2 ☠️ Thiên Niên Độc Thảo)
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-red-400/50 bg-gradient-to-r from-red-950/60 via-amber-950/40 to-purple-950/50 p-4 text-center">
              <span className="badge-ur-crimson text-xs font-black px-3 py-1 rounded-full">
                👑 TƯ CHẤT TỐI THƯỢNG BẬC S • {curAptitudeName}
              </span>
              <p className="text-xs text-amber-200/90 mt-2">
                Bạn đã vượt qua mọi thử thách cải mệnh, đạt hệ số tu luyện tối thượng <strong>2.80x Tu Vi</strong>!
              </p>
            </div>
          )}
        </div>

        {/* Thành Tích Bế Quan & Đấu Pháp */}
        <div className="xianxia-panel rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200 border-b border-amber-500/20 pb-2">
            📜 Đạo Quả & Chiến Tích
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
              <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                <Clock className="w-3 h-3 text-cyan-400" /> Bế Quan
              </div>
              <p className="font-mono font-bold text-white text-sm mt-1">
                {profile.total_focus_minutes} phút
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
              <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                <Flame className="w-3 h-3 text-amber-400" /> Chuỗi Ngày
              </div>
              <p className="font-mono font-bold text-amber-300 text-sm mt-1">
                {profile.current_streak_days} ngày
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
              <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                <Trophy className="w-3 h-3 text-yellow-400" /> Điểm ELO
              </div>
              <p className="font-mono font-bold text-yellow-300 text-sm mt-1">
                {profile.elo_rating}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-black/40 border border-slate-800">
              <div className="flex items-center gap-1 text-slate-400 text-[10px]">
                ⚔️ Thắng / Thua
              </div>
              <p className="font-mono font-bold text-emerald-300 text-sm mt-1">
                {profile.win_count} / {profile.loss_count}
              </p>
            </div>
          </div>
        </div>

        {/* Đồng Hành Xuất Chiến */}
        <div className="xianxia-panel rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-200 border-b border-amber-500/20 pb-2">
            {isNguThu ? '🦁 Linh Thú Hộ Pháp Đang Xuất Chiến' : '🦗 Cổ Trùng Bản Mệnh Trong Không Khiếu'}
          </h3>

          <div className="flex flex-wrap gap-3">
            {isNguThu
              ? profile.active_pets.map((pet) => {
                  const art = getPetArt(pet.name);
                  return (
                    <div
                      key={pet.id}
                      className="flex items-center gap-2.5 p-2 pr-3.5 rounded-xl bg-black/50 border border-amber-500/25"
                    >
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-cyan-500/40 bg-black">
                        <img
                          src={art.src}
                          alt={pet.name}
                          style={art.filter ? { filter: art.filter } : undefined}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{pet.name}</p>
                        <p className="text-[10px] text-amber-300">
                          {formatPetRealm(pet.level)} • Hệ {pet.element}
                        </p>
                      </div>
                    </div>
                  );
                })
              : profile.active_gus.map((gu) => {
                  const art = getGuArt(gu.name);
                  return (
                    <div
                      key={gu.id}
                      className="flex items-center gap-2.5 p-2 pr-3.5 rounded-xl bg-black/50 border border-purple-500/30"
                    >
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-purple-500/40 bg-black">
                        <img
                          src={art.src}
                          alt={gu.name}
                          style={art.filter ? { filter: art.filter } : undefined}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{gu.name}</p>
                        <p className="text-[10px] text-purple-300">
                          Chuyển {gu.chuyen} • {gu.role}
                        </p>
                      </div>
                    </div>
                  );
                })}
          </div>
        </div>

        {/* NGHỊCH CHUYỂN THỜI KHÔNG (QUAY LẠI TỪ ĐẦU • MANG THEO 1 CỔ/LINH THÚ UR/SSR/SR) */}
        <div className="xianxia-panel rounded-2xl p-5 border border-amber-400/45 bg-gradient-to-br from-[#160b24]/90 via-[#0b1018]/90 to-[#0f1a16]/90 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-amber-200 flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-amber-300" />
                Nghịch Chuyển Thời Không (Quay Về Khởi Nguyên)
              </h3>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Khi đạt <strong>Bậc 6–10</strong> (6→10 Chuyển / Luyện Hư→Tiên Đế) hoặc <strong>xong Cốt Truyện 10/10</strong>, dùng <strong>Quang Âm Nghịch Chuyển Lệnh</strong> để mang theo duy nhất 1 đồng hành UR/SSR/SR (reset toàn bộ phần còn lại) và chọn lại con đường tu đạo!
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="px-2.5 py-1 rounded-lg bg-amber-950/70 border border-amber-400/45 text-[11px] font-black text-amber-200">
                Kiếp thứ {(profile.reincarnation_count || 0) + 1}
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold ${
                  reversalStatus.unlocked
                    ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                {reversalStatus.unlocked
                  ? '✅ Đủ Điều Kiện'
                  : `🔒 Đang Bậc ${reversalStatus.majorTier}/10 • ${profile.story?.chapters_completed || 0}/10 Ải`}
              </span>
            </div>
          </div>

          {profile.last_reincarnation_companion && (profile.reincarnation_count || 0) > 0 && (
            <div className="text-[11px] px-3 py-1.5 rounded-lg bg-purple-950/50 border border-purple-400/35 text-purple-200">
              ✨ Di sản kiếp trước: Đã nghịch chuyển cùng <strong>{profile.last_reincarnation_companion}</strong>!
            </div>
          )}

          {/* Vật phẩm đặc biệt: Quang Âm Nghịch Chuyển Lệnh */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-black/50 p-3">
            <div>
              <div className="text-xs font-bold text-amber-200">
                ⏳ Vật Phẩm Đặc Biệt: Quang Âm Nghịch Chuyển Lệnh{' '}
                <span className="font-mono text-cyan-300">(Đang có: {reversalItemCount})</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Nhận miễn phí +1 khi phá đảo Ải 10 Cốt Truyện, hoặc tiêu hao {TIME_REVERSAL_CRAFT_COST.toLocaleString()} {isNguThu ? 'Linh Thạch' : 'Nguyên Thạch'} để ngưng tụ.
              </p>
            </div>
            <button
              type="button"
              disabled={!reversalStatus.unlocked}
              onClick={handleCraftReversalItem}
              className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/60 text-amber-200 text-[11px] font-black disabled:opacity-40 transition"
            >
              ⏳ Ngưng Tụ Lệnh Bài ({TIME_REVERSAL_CRAFT_COST.toLocaleString()} {isNguThu ? 'Linh Thạch' : 'Nguyên Thạch'})
            </button>
          </div>

          {/* Bước 1: Chọn 1 Đồng Hành UR / SSR / SR mang theo */}
          <div className="space-y-2">
            <div className="text-[11px] font-black text-cyan-200 uppercase tracking-wider">
              1. Chọn 1 Cổ Trùng / Linh Thú Đặc Biệt Mang Theo (UR • SSR • SR)
            </div>
            {eligibleReversalUnits.length === 0 ? (
              <div className="text-xs text-slate-400 bg-black/40 border border-slate-800 rounded-xl p-3">
                Chưa có Cổ Trùng hoặc Linh Thú bậc SR / SSR / UR nào để mang theo khi nghịch chuyển.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                {eligibleReversalUnits.map((item) => {
                  const isSel = selectedCarry?.key === item.key;
                  const art =
                    item.kind === 'pet'
                      ? getPetArt(item.unit.name, item.unit.evolution_stage)
                      : getGuArt(item.unit.name, item.unit.evolution_stage);
                  const isXuanThuItem = item.unit.name.toLowerCase().includes('xuân thu');
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        setSelectedCarryKey(item.key);
                        setConfirmReversal(false);
                      }}
                      className={`p-2 rounded-xl border text-left flex items-center gap-2.5 transition ${
                        isSel
                          ? 'border-amber-400 bg-amber-950/45 ring-1 ring-amber-400/60'
                          : isXuanThuItem
                          ? 'border-emerald-500/45 bg-emerald-950/20 hover:border-amber-400/60'
                          : 'border-slate-800 bg-black/45 hover:border-slate-600'
                      }`}
                    >
                      <img
                        src={art.src}
                        style={art.filter ? { filter: art.filter } : undefined}
                        alt={item.unit.name}
                        className="w-10 h-10 rounded-lg object-cover border border-white/15 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-400/40">
                            {item.unit.rarity}
                          </span>
                          <span className="text-[9px] text-slate-400">{item.locLabel}</span>
                        </div>
                        <div className="text-xs font-bold text-white truncate mt-0.5">{item.unit.name}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bước 2: Chọn lại Hướng Tu Đạo cho Kiếp Mới */}
          <div className="space-y-2">
            <div className="text-[11px] font-black text-purple-200 uppercase tracking-wider">
              2. Chọn Con Đường Kiếp Mới
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setTargetReversalFaction('NguThu');
                  setConfirmReversal(false);
                }}
                className={`p-3 rounded-xl border text-left transition ${
                  targetReversalFaction === 'NguThu'
                    ? 'border-cyan-400 bg-cyan-950/45 ring-1 ring-cyan-400/60'
                    : 'border-slate-800 bg-black/45 hover:border-cyan-500/50'
                }`}
              >
                <div className="text-xs font-black text-cyan-200">🦁 Hướng Tu Tiên (Ngự Thú Tông)</div>
                <div className="text-[10px] text-slate-300 mt-0.5">
                  Quay về Luyện Khí Sơ Kỳ • Nuôi Linh Thú & Lĩnh ngộ Trận Pháp.
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTargetReversalFaction('CoSu');
                  setConfirmReversal(false);
                }}
                className={`p-3 rounded-xl border text-left transition ${
                  targetReversalFaction === 'CoSu'
                    ? 'border-purple-400 bg-purple-950/45 ring-1 ring-purple-400/60'
                    : 'border-slate-800 bg-black/45 hover:border-purple-500/50'
                }`}
              >
                <div className="text-xs font-black text-purple-200">🦗 Hướng Luyện Cổ (Cổ Sư Đạo)</div>
                <div className="text-[10px] text-slate-300 mt-0.5">
                  Quay về Nhất Chuyển Sơ Giai • Dưỡng Cổ Trùng & Hợp Sát Chiêu.
                </div>
              </button>
            </div>

            {isSpecialXuanThuTransform && (
              <div className="rounded-xl border border-emerald-400/60 bg-gradient-to-r from-emerald-950/75 via-cyan-950/50 to-amber-950/50 px-3.5 py-2.5 text-xs text-emerald-100">
                ⏳ <strong>Biến Dị Đặc Biệt:</strong> Khi cầm <strong>Xuân Thu Thiền</strong> nghịch chuyển và chọn hướng <strong>Tu Tiên</strong>, Xuân Thu Thiền sẽ hóa thân thành class Linh Thú đặc biệt <strong>[Thời Quang Linh Thú (Đặc Biệt)]</strong> với bộ kỹ năng thao túng thời gian!
              </div>
            )}
          </div>

          {/* Bước 3: Kích hoạt & Xác nhận */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[10px] text-rose-300">
              ⚠️ Lưu ý: Toàn bộ cảnh giới, kho cổ/thú khác, đá & đột phá phẩm sẽ reset về ban đầu — chỉ giữ lại đúng 1 đồng hành đã chọn!
            </span>
            <div className="flex items-center gap-2">
              {confirmReversal && (
                <button
                  type="button"
                  onClick={() => setConfirmReversal(false)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200 transition"
                >
                  Hủy
                </button>
              )}
              <button
                type="button"
                disabled={!reversalStatus.unlocked || reversalItemCount <= 0 || !selectedCarry}
                onClick={handleTriggerTimeReversal}
                className={`px-4 py-2 rounded-xl text-xs font-black transition disabled:opacity-40 ${
                  confirmReversal
                    ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 shadow-lg animate-pulse'
                    : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-cyan-400 hover:brightness-110 text-slate-950 shadow-lg'
                }`}
              >
                {confirmReversal
                  ? '⚠️ Xác Nhận Reset Toàn Bộ & Quay Về Từ Đầu'
                  : '⏳ Kích Hoạt Nghịch Chuyển Thời Không'}
              </button>
            </div>
          </div>
        </div>

        {/* BẢNG 10 ĐẠI CẢNH GIỚI SONG HÀNH (TU TIÊN ⚔️ CỔ SƯ 1–9 CHUYỂN + 10 CHUYỂN TRUYỀN THUYẾT) */}
        <div className="xianxia-panel rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-300">
              ⚖️ Hệ Thống 10 Cảnh Giới Cân Bằng (Tu Tiên ⚔️ Cổ Sư)
            </h3>
            <span className="text-[10px] font-mono text-cyan-300">
              Hiện tại: Bậc {realmInfo.majorTier}/10
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
            {TIEN_REALMS.map((tien, idx) => {
              const co = CO_REALMS[idx];
              const tierNum = idx + 1;
              const isCurrent = realmInfo.majorTier === tierNum;
              const isPassed = realmInfo.majorTier > tierNum;
              const isLegend = tierNum === 10;
              return (
                <div
                  key={tien.key}
                  className={`px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 ${
                    isCurrent
                      ? 'border-amber-400 bg-amber-950/50 text-amber-100 font-bold'
                      : isLegend
                      ? 'border-yellow-500/40 bg-yellow-950/20 text-yellow-200'
                      : isPassed
                      ? 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300'
                      : 'border-slate-800 bg-black/40 text-slate-400'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono opacity-75 mr-1">B{tierNum}.</span>
                    {tien.name}
                  </span>
                  <span className="text-[10px] opacity-60">⚔️</span>
                  <span className="truncate text-right">{co.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
