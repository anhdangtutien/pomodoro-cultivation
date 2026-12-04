import React, { useState } from 'react';
import { Inventory, PlayerProfile } from '../types';
import { Sparkles, Flame, Swords, ShoppingBag, ArrowRight } from 'lucide-react';
import { LinhThachIcon, NguyenThachIcon } from './XianxiaIcons';
import { ItemArtwork } from './ItemArtwork';
import {
  getFactionBreakthroughArtifacts,
  getBreakthroughUpgradeRecipes,
  BreakthroughUpgradeRecipe,
  getOwnedBreakthroughItemCount,
  modifyBreakthroughItem,
  getRealmInfo,
  BreakthroughArtifact,
  ARENA_SKIP_ITEM_ID,
  ARENA_SKIP_ITEM_COST,
} from '../data/realmSystem';

interface InventoryViewProps {
  inventory: Inventory;
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
  mode?: 'inventory' | 'craft' | 'shop';
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  profile,
  setProfile,
  addToast,
  mode = 'inventory',
}) => {
  const isNguThu = profile.faction === 'NguThu';
  const currency = isNguThu ? inventory.linh_thach : inventory.nguyen_thach;
  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';
  const artifacts = getFactionBreakthroughArtifacts(profile.faction);
  const upgradeRecipes = getBreakthroughUpgradeRecipes(profile.faction);
  const realmInfo = getRealmInfo(profile);
  const [upgradeCatalyst, setUpgradeCatalyst] = useState<'tay_tuy_linh_dich' | 'huyet_tinh_ma_chau'>('tay_tuy_linh_dich');

  const EVO_MATERIALS = isNguThu
    ? [
        { id: 'thu_hon_tinh_thach', name: 'Thú Hồn Tinh Thạch', icon: '🔥', desc: 'Nguyên liệu Tiến Hóa Linh Thú Bậc 2 & 3.', craftCost: 350 },
        { id: 'thai_co_than_huyet', name: 'Thái Cổ Thần Huyết', icon: '👑', desc: 'Thánh huyết Tiến Hóa Linh Thú Bậc 3.', craftCost: 900 },
      ]
    : [
        { id: 'co_nguyen_ket_tinh', name: 'Cổ Nguyên Kết Tinh', icon: '🔮', desc: 'Nguyên liệu Tiến Hóa Cổ Trùng Bậc 2 & 3.', craftCost: 350 },
        { id: 'tien_co_dao_ngan', name: 'Tiên Cổ Đạo Ngân', icon: '👑', desc: 'Đạo ngân Tiến Hóa Cổ Trùng Bậc 3.', craftCost: 900 },
      ];

  const handleCraftSpecial = (itemId: string, itemName: string, cost: number) => {
    if (currency < cost) {
      addToast(`⚠️ Cần ${cost} ${currencyLabel} để chế tạo ${itemName}!`);
      return;
    }
    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach -= cost;
      else inv.nguyen_thach -= cost;
      return modifyBreakthroughItem({ ...prev, inventory: inv }, itemId, 1);
    });
    addToast(`✨ Nhận thành công +1 ${itemName}!`);
  };

  const handleCraftArtifact = (art: BreakthroughArtifact) => {
    if (currency < art.craftCost) {
      addToast(`⚠️ Không đủ ${currencyLabel}! Cần ${art.craftCost} ${currencyLabel}.`);
      return;
    }
    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach -= art.craftCost;
      else inv.nguyen_thach -= art.craftCost;
      return modifyBreakthroughItem({ ...prev, inventory: inv }, art.id, 1);
    });
    addToast(`🔥 Luyện chế thành công +1 ${art.icon} [${art.name}]!`);
  };

  const handleUpgradeBreakthroughArtifact = (recipe: BreakthroughUpgradeRecipe) => {
    const ownedFrom = getOwnedBreakthroughItemCount(profile, recipe.from.id);
    const ownedCat = getOwnedBreakthroughItemCount(profile, upgradeCatalyst);
    const catName = upgradeCatalyst === 'tay_tuy_linh_dich' ? 'Tẩy Tủy Linh Dịch' : 'Huyết Tinh Ma Châu';
    if (ownedFrom < recipe.sourceQty) {
      addToast(`⚠️ Cần ${recipe.sourceQty} ${recipe.from.name} (Hiện có: ${ownedFrom})!`);
      return;
    }
    if (currency < recipe.stoneCost) {
      addToast(`⚠️ Cần ${recipe.stoneCost} ${currencyLabel} để hợp luyện!`);
      return;
    }
    if (ownedCat < recipe.catalystQty) {
      addToast(`⚠️ Cần ${recipe.catalystQty} ${catName} làm chất dẫn tăng tư chất (Hiện có: ${ownedCat})!`);
      return;
    }

    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach = Math.max(0, inv.linh_thach - recipe.stoneCost);
      else inv.nguyen_thach = Math.max(0, inv.nguyen_thach - recipe.stoneCost);
      let updated: PlayerProfile = { ...prev, inventory: inv };
      updated = modifyBreakthroughItem(updated, recipe.from.id, -recipe.sourceQty);
      updated = modifyBreakthroughItem(updated, upgradeCatalyst, -recipe.catalystQty);
      updated = modifyBreakthroughItem(updated, recipe.to.id, 1);
      return updated;
    });
    addToast(
      `✨ Hợp luyện thành công: ${recipe.sourceQty}x ${recipe.from.name} ➔ +1 ${recipe.to.icon} ${recipe.to.name}!`
    );
  };

  const handleBuyTickets = (qty: number, cost: number) => {
    if (currency < cost) {
      addToast(`⚠️ Cần ${cost} ${currencyLabel} để mua ${qty} Vé Triệu Hồi.`);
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
    addToast(`🎟️ Đã mua +${qty} Vé Triệu Hồi (-${cost} ${currencyLabel})!`);
  };

  const handleBuyFood = (foodId: string, foodName: string, qty: number, cost: number) => {
    if (currency < cost) {
      addToast(`⚠️ Cần ${cost} ${currencyLabel} để mua ${qty}x ${foodName}.`);
      return;
    }
    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach = Math.max(0, inv.linh_thach - cost);
      else inv.nguyen_thach = Math.max(0, inv.nguyen_thach - cost);

      if (prev.faction === 'NguThu') {
        const bag = {
          linh_thu_dan: prev.pet_food_bag?.linh_thu_dan ?? 3,
          chu_qua: prev.pet_food_bag?.chu_qua ?? 1,
          huyet_nhuc: prev.pet_food_bag?.huyet_nhuc ?? 0,
        };
        if (foodId === 'linh_thu_dan' || foodId === 'chu_qua' || foodId === 'huyet_nhuc') {
          bag[foodId] += qty;
        }
        return { ...prev, inventory: inv, pet_food_bag: bag };
      }

      const key = foodId as keyof Inventory;
      if (typeof inv[key] === 'number') {
        (inv[key] as number) += qty;
      }
      return { ...prev, inventory: inv };
    });
    addToast(`🛒 Đã mua +${qty} ${foodName} (-${cost} ${currencyLabel})!`);
  };

  const specialItems = [
    {
      id: ARENA_SKIP_ITEM_ID,
      name: 'Khiêu Chiến Lệnh',
      icon: '⚔️',
      count: getOwnedBreakthroughItemCount(profile, ARENA_SKIP_ITEM_ID),
      desc: 'Bỏ qua ngay thời gian chờ 5 phút khi thách đấu lại đối thủ trên Lôi Đài hoặc Cờ Tướng. Nhận miễn phí khi xong Pomodoro 25p hoặc mua tại Cửa Hàng.',
      craftCost: ARENA_SKIP_ITEM_COST,
      tag: 'Lôi Đài & Cờ Tướng',
    },
    {
      id: 'tay_tuy_linh_dich',
      name: 'Tẩy Tủy Linh Dịch',
      icon: '🌿',
      count: profile.breakthrough_items?.tay_tuy_linh_dich || 0,
      desc: 'Dùng Tẩy Tủy Cải Mệnh (Chính Đạo), Tịnh Tâm Trừ Ma (-15 Ma Tính) & Tiến Hóa Bậc 2.',
      craftCost: 280,
      tag: 'Tẩy Tủy • Tiến Hóa',
    },
    {
      id: 'huyet_tinh_ma_chau',
      name: 'Huyết Tinh Ma Châu',
      icon: '🩸',
      count: profile.breakthrough_items?.huyet_tinh_ma_chau || 0,
      desc: 'Ma châu từ Boss dùng cho Huyết Lệ Cấm Thuật Cải Mệnh (+25 Ma Tính) & Tiến Hóa Bậc 2.',
      craftCost: 280,
      tag: 'Cấm Thuật • Ma Đạo',
    },
  ];

  const consumables = isNguThu
    ? [
        {
          id: 'linh_thu_dan',
          name: 'Linh Thú Đan',
          icon: '💊',
          count: profile.pet_food_bag?.linh_thu_dan ?? 3,
          desc: 'Bồi bổ Linh Thú (+60 EXP) & nguyên liệu Tẩy Tủy.',
          shopQty: 3,
          shopCost: 90,
        },
        {
          id: 'chu_qua',
          name: 'Chu Quả Ngàn Năm',
          icon: '🍑',
          count: profile.pet_food_bag?.chu_qua ?? 1,
          desc: 'Linh quả thượng phẩm (+200 EXP cho Linh Thú).',
          shopQty: 1,
          shopCost: 110,
        },
        {
          id: 'huyet_nhuc',
          name: 'Yêu Vương Huyết',
          icon: '🍖',
          count: profile.pet_food_bag?.huyet_nhuc ?? 0,
          desc: 'Tinh huyết Yêu Vương (+540 EXP cho Linh Thú & Tiến Hóa Bậc 3).',
          shopQty: 1,
          shopCost: 240,
        },
      ]
    : [
        { id: 'food_nguyet_lan', name: 'Nguyệt Lan Diệp', icon: '🍃', count: inventory.food_nguyet_lan, desc: 'Thức ăn của Nguyệt Quang Cổ, Nguyệt Mang Cổ.', shopQty: 3, shopCost: 90 },
        { id: 'food_thanh_truc', name: 'Thanh Trúc Tửu', icon: '🍶', count: inventory.food_thanh_truc, desc: 'Thức ăn của Tửu Trùng, Túy Tiên Cổ.', shopQty: 3, shopCost: 90 },
        { id: 'food_hac_tru', name: 'Hắc Trư Nhục', icon: '🥩', count: inventory.food_hac_tru, desc: 'Thức ăn của Thiết Bì Cổ, Đồng Cốt Cổ.', shopQty: 3, shopCost: 90 },
        { id: 'food_bach_hoa', name: 'Bách Hoa Mật', icon: '🍯', count: inventory.food_bach_hoa, desc: 'Thức ăn của Hoa Ngọc Cổ, Điệp Cổ.', shopQty: 3, shopCost: 90 },
        { id: 'food_hoang_kim', name: 'Hoàng Kim Diệp', icon: '✨', count: inventory.food_hoang_kim, desc: 'Thức ăn của Toàn Lực Dĩ Phó Cổ.', shopQty: 3, shopCost: 90 },
        { id: 'food_lac_phach', name: 'Lạc Phách Tuyền', icon: '💧', count: inventory.food_lac_phach, desc: 'Thức ăn của Xuân Thu Thiền.', shopQty: 3, shopCost: 90 },
        { id: 'food_thien_nien_doc', name: 'Thiên Niên Độc', icon: '☠️', count: inventory.food_thien_nien_doc, desc: 'Thức ăn của Tiểu Xà Cổ, Bích Độc Cổ.', shopQty: 3, shopCost: 90 },
      ];

  const currencyHeader = (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {isNguThu ? (
        <div className="rounded-xl border border-cyan-500/35 bg-gradient-to-r from-[#0c2220] to-[#071614] p-3.5 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-800">
            <LinhThachIcon className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400">Linh Thạch Hiện Có</span>
            <h3 className="text-xl font-bold font-mono text-cyan-300">{inventory.linh_thach}</h3>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-500/40 bg-gradient-to-r from-[#221c0c] to-[#161207] p-3.5 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-950 border border-amber-800">
            <NguyenThachIcon className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400">Nguyên Thạch Hiện Có</span>
            <h3 className="text-xl font-bold font-mono text-amber-300">{inventory.nguyen_thach}</h3>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-purple-500/35 bg-gradient-to-r from-[#1a1026] to-[#0f0a17] p-3.5 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-purple-950 border border-purple-800 text-2xl leading-none flex items-center justify-center w-11 h-11">
            🎟️
          </div>
          <div>
            <span className="text-[11px] text-slate-400">Vé Triệu Hồi</span>
            <h3 className="text-xl font-bold font-mono text-purple-200">{profile.free_gacha_tickets || 0}</h3>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 block">Đạo Ý Kỳ Đạo</span>
          <span className="text-sm font-mono font-black text-amber-300">{profile.dao_y_points || 0} ✨</span>
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // 1. LUYỆN VẬT PHẨM (Luyện Đan / Xá Lợi Đột Phá & Nguyên Liệu Tiến Hóa)
  // =========================================================================
  if (mode === 'craft') {
    return (
      <div className="space-y-5">
        {currencyHeader}

        {/* Luyện Đan / Xá Lợi Đột Phá Đại Cảnh Giới */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400" />
              {isNguThu ? 'Lò Luyện Đan Dược Đột Phá' : 'Lò Luyện Xá Lợi Đột Phá'}
            </h3>
            <span className="text-[10px] text-slate-400">Rê chuột vào bảo vật để xem cảnh giới đột phá</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {artifacts.map((art) => {
              const owned = getOwnedBreakthroughItemCount(profile, art.id);
              const isNextNeeded = realmInfo.majorTier === art.fromMajorTier;
              return (
                <div
                  key={art.id}
                  title={`${art.name}\nĐột phá: ${art.targetRealmName}\n${art.desc}`}
                  className={`relative rounded-xl border p-2.5 flex flex-col items-center text-center gap-1.5 transition ${
                    isNextNeeded
                      ? 'border-amber-400/80 bg-gradient-to-b from-amber-950/40 to-[#091513] shadow-lg shadow-amber-500/10'
                      : 'border-slate-800 bg-[#091513] hover:border-amber-500/40'
                  }`}
                >
                  {isNextNeeded && (
                    <span className="absolute top-1 left-1.5 text-[9px] font-black text-amber-300">★ Cần</span>
                  )}
                  <div className="relative mt-1">
                    <ItemArtwork itemId={art.id} fallbackIcon={art.icon} className="w-12 h-12" />
                    <span className="absolute -bottom-1 -right-1.5 px-1.5 py-0.2 rounded-md bg-black/90 border border-slate-700 text-[10px] font-mono font-black text-emerald-300">
                      x{owned}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-amber-100 leading-tight line-clamp-1">{art.name}</div>
                  <div className="text-[9px] text-cyan-300/85 truncate w-full">{art.targetRealmName}</div>
                  <button
                    type="button"
                    onClick={() => handleCraftArtifact(art)}
                    disabled={currency < art.craftCost}
                    className="w-full py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-amber-200 text-[10px] font-bold disabled:opacity-40 transition"
                  >
                    🔥 Luyện ({art.craftCost})
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hợp Luyện Lên Đời Bảo Vật Đột Phá (Dùng vật phẩm cảnh giới thấp dư + Đá + Vật phẩm tăng tư chất) */}
        <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-[#071814] via-[#091214] to-[#110b19] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                Hợp Luyện Lên Đời Bảo Vật Đột Phá (Tái Chế Vật Phẩm Dư)
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Kết hợp <strong>2 vật phẩm cảnh giới thấp hơn</strong> + <strong>{currencyLabel}</strong> + <strong>vật phẩm tăng tư chất</strong> để lên đời bảo vật đột phá kế tiếp!
              </p>
            </div>

            {/* Chọn chất dẫn tăng tư chất */}
            <div className="flex items-center gap-1.5 bg-black/55 p-1 rounded-xl border border-slate-700">
              {(['tay_tuy_linh_dich', 'huyet_tinh_ma_chau'] as const).map((catId) => {
                const active = upgradeCatalyst === catId;
                const count = getOwnedBreakthroughItemCount(profile, catId);
                const label = catId === 'tay_tuy_linh_dich' ? '🌿 Tẩy Tủy' : '🩸 Huyết Châu';
                return (
                  <button
                    key={catId}
                    type="button"
                    onClick={() => setUpgradeCatalyst(catId)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                      active
                        ? 'bg-emerald-500 text-slate-950 font-black shadow'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {label} (x{count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {upgradeRecipes.map((rec) => {
              const ownedFrom = getOwnedBreakthroughItemCount(profile, rec.from.id);
              const ownedTo = getOwnedBreakthroughItemCount(profile, rec.to.id);
              const ownedCat = getOwnedBreakthroughItemCount(profile, upgradeCatalyst);
              const catShort = upgradeCatalyst === 'tay_tuy_linh_dich' ? '🌿 Tẩy Tủy' : '🩸 Huyết Châu';
              const isSurplusTier = rec.from.fromMajorTier < realmInfo.majorTier && ownedFrom > 0;
              const canUpgrade =
                ownedFrom >= rec.sourceQty && currency >= rec.stoneCost && ownedCat >= rec.catalystQty;

              return (
                <div
                  key={`${rec.from.id}-to-${rec.to.id}`}
                  className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition ${
                    canUpgrade
                      ? 'border-emerald-400/70 bg-emerald-950/25 shadow-lg shadow-emerald-500/10'
                      : isSurplusTier
                      ? 'border-amber-500/45 bg-amber-950/15'
                      : 'border-slate-800 bg-black/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="relative shrink-0">
                        <ItemArtwork itemId={rec.from.id} fallbackIcon={rec.from.icon} className="w-10 h-10" />
                        <span
                          className={`absolute -bottom-1 -right-1 px-1 rounded text-[9px] font-mono font-black border ${
                            ownedFrom >= rec.sourceQty
                              ? 'bg-emerald-950 border-emerald-400 text-emerald-200'
                              : 'bg-black/90 border-slate-700 text-slate-300'
                          }`}
                        >
                          {ownedFrom}/{rec.sourceQty}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-slate-200 truncate">{rec.from.name}</div>
                        {isSurplusTier && (
                          <span className="inline-block text-[8px] font-black px-1.5 py-0.2 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300">
                            Đang dư bậc cũ
                          </span>
                        )}
                      </div>
                    </div>

                    <ArrowRight className="w-4 h-4 text-amber-400 shrink-0" />

                    <div className="flex items-center gap-2 min-w-0 justify-end">
                      <div className="min-w-0 text-right">
                        <div className="text-[11px] font-black text-amber-200 truncate">{rec.to.name}</div>
                        <div className="text-[9px] text-cyan-300 truncate">{rec.to.targetRealmName}</div>
                      </div>
                      <div className="relative shrink-0">
                        <ItemArtwork itemId={rec.to.id} fallbackIcon={rec.to.icon} className="w-10 h-10" />
                        <span className="absolute -bottom-1 -right-1 px-1 rounded bg-black/90 border border-slate-700 text-[9px] font-mono font-bold text-emerald-300">
                          x{ownedTo}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="text-[10px] text-slate-300">
                      Cần: <strong className="text-white">{rec.sourceQty}x</strong> •{' '}
                      <strong className={currency >= rec.stoneCost ? 'text-cyan-300' : 'text-rose-300'}>
                        {rec.stoneCost} {currencyLabel}
                      </strong>{' '}
                      •{' '}
                      <strong className={ownedCat >= rec.catalystQty ? 'text-emerald-300' : 'text-rose-300'}>
                        {rec.catalystQty}x {catShort}
                      </strong>
                    </span>
                    <button
                      type="button"
                      disabled={!canUpgrade}
                      onClick={() => handleUpgradeBreakthroughArtifact(rec)}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500/80 to-cyan-500/80 hover:brightness-110 disabled:opacity-35 text-slate-950 font-black text-[10px] transition shrink-0"
                    >
                      ⬆️ Lên Đời +1
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Luyện Nguyên Liệu Tiến Hóa & Tẩy Tủy */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-purple-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Luyện Nguyên Liệu Tiến Hóa &amp; Cải Mệnh
            </h3>
            <span className="text-[10px] text-slate-400">Dùng để Tiến Hóa Bậc 2/3 &amp; Tẩy Tủy Linh Căn</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {EVO_MATERIALS.map((m) => {
              const owned = getOwnedBreakthroughItemCount(profile, m.id);
              return (
                <div
                  key={m.id}
                  title={`${m.name}\n${m.desc}`}
                  className="rounded-xl border border-purple-500/30 bg-[#110a1a]/90 hover:border-purple-400/70 p-3 flex flex-col items-center text-center gap-1.5 transition"
                >
                  <div className="relative">
                    <ItemArtwork itemId={m.id} fallbackIcon={m.icon} className="w-12 h-12" />
                    <span className="absolute -bottom-1 -right-1.5 px-1.5 py-0.2 rounded-md bg-black/90 border border-slate-700 text-[10px] font-mono font-black text-emerald-300">
                      x{owned}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-purple-100 leading-tight line-clamp-1">{m.name}</div>
                  <div className="text-[9px] text-slate-400 line-clamp-1">Tiến Hóa Đồng Hành</div>
                  <button
                    type="button"
                    onClick={() => handleCraftSpecial(m.id, m.name, m.craftCost)}
                    disabled={currency < m.craftCost}
                    className="w-full py-1.5 rounded-lg bg-purple-500/25 hover:bg-purple-500/40 border border-purple-400/50 text-purple-100 text-[10px] font-bold disabled:opacity-40 transition"
                  >
                    ⚗️ Luyện ({m.craftCost})
                  </button>
                </div>
              );
            })}

            {specialItems
              .filter((s) => s.id !== ARENA_SKIP_ITEM_ID)
              .map((it) => (
                <div
                  key={it.id}
                  title={`${it.name}\n${it.desc}`}
                  className="rounded-xl border border-emerald-500/30 bg-[#081713]/90 hover:border-emerald-400/65 p-3 flex flex-col items-center text-center gap-1.5 transition"
                >
                  <div className="relative">
                    <ItemArtwork itemId={it.id} fallbackIcon={it.icon} className="w-12 h-12" />
                    <span className="absolute -bottom-1 -right-1.5 px-1.5 py-0.2 rounded-md bg-black/90 border border-slate-700 text-[10px] font-mono font-black text-emerald-300">
                      x{it.count}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-emerald-100 leading-tight line-clamp-1">{it.name}</div>
                  <div className="text-[9px] text-slate-400 line-clamp-1">{it.tag}</div>
                  <button
                    type="button"
                    onClick={() => handleCraftSpecial(it.id, it.name, it.craftCost)}
                    disabled={currency < it.craftCost}
                    className="w-full py-1.5 rounded-lg bg-emerald-500/25 hover:bg-emerald-500/40 border border-emerald-400/50 text-emerald-100 text-[10px] font-bold disabled:opacity-40 transition"
                  >
                    ⚗️ Luyện ({it.craftCost})
                  </button>
                </div>
              ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. CỬA HÀNG (Tiên Bảo Các: Mua Vé Quay, Khiêu Chiến Lệnh & Thức Ăn)
  // =========================================================================
  if (mode === 'shop') {
    const skipItem = specialItems[0];
    return (
      <div className="space-y-5">
        {currencyHeader}

        {/* Quầy Vé Triệu Hồi & Lệnh Bài Đặc Biệt */}
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-amber-200 mb-2.5 flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            Tiên Bảo Các — Vé Triệu Hồi &amp; Lệnh Bài Đặc Biệt
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl border border-purple-500/35 bg-[#120b1c]/90 p-3.5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-xl bg-purple-950/90 border border-purple-500/45 flex items-center justify-center text-2xl shrink-0">
                  🎟️
                </div>
                <div>
                  <div className="text-xs font-black text-purple-100">1 Vé Triệu Hồi</div>
                  <div className="text-[10px] text-slate-400">Dùng quay Tụ Bảo Bồn</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleBuyTickets(1, 100)}
                disabled={currency < 100}
                className="w-full py-1.5 rounded-lg bg-purple-500/25 hover:bg-purple-500/40 border border-purple-400/50 text-purple-100 text-[11px] font-bold disabled:opacity-40 transition"
              >
                Mua • 100 {currencyLabel}
              </button>
            </div>

            <div className="rounded-xl border border-purple-500/45 bg-[#150d22]/90 p-3.5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-xl bg-purple-950/90 border border-purple-400/55 flex items-center justify-center text-2xl shrink-0">
                  🎫
                </div>
                <div>
                  <div className="text-xs font-black text-purple-100">5 Vé Triệu Hồi (-5%)</div>
                  <div className="text-[10px] text-emerald-300">Tiết kiệm 25 {currencyLabel}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleBuyTickets(5, 475)}
                disabled={currency < 475}
                className="w-full py-1.5 rounded-lg bg-purple-500/30 hover:bg-purple-500/45 border border-purple-400/55 text-purple-100 text-[11px] font-bold disabled:opacity-40 transition"
              >
                Mua • 475 {currencyLabel}
              </button>
            </div>

            <div className="rounded-xl border border-amber-400/50 bg-[#1a1308]/90 p-3.5 flex flex-col justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-xl bg-amber-950/90 border border-amber-400/60 flex items-center justify-center text-2xl shrink-0">
                  🌟
                </div>
                <div>
                  <div className="text-xs font-black text-amber-200">10 Vé Triệu Hồi (-10%)</div>
                  <div className="text-[10px] text-amber-300/90">Đảm bảo ≥1 SR+ khi Quay 10</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleBuyTickets(10, 900)}
                disabled={currency < 900}
                className="w-full py-1.5 rounded-lg bg-amber-500/30 hover:bg-amber-500/45 border border-amber-400/60 text-amber-100 text-[11px] font-black disabled:opacity-40 transition"
              >
                Mua • 900 {currencyLabel}
              </button>
            </div>

            <div
              title={skipItem.desc}
              className="rounded-xl border border-rose-500/40 bg-[#190b10]/90 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5">
                <div className="relative shrink-0">
                  <ItemArtwork itemId={skipItem.id} fallbackIcon={skipItem.icon} className="w-11 h-11" />
                  <span className="absolute -bottom-1 -right-1 px-1 rounded bg-black/90 border border-slate-700 text-[9px] font-mono font-bold text-emerald-300">
                    x{skipItem.count}
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-rose-200 truncate">{skipItem.name}</div>
                  <div className="text-[10px] text-slate-400 line-clamp-2">Bỏ chờ 5p Lôi Đài &amp; Cờ Tướng</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleCraftSpecial(skipItem.id, skipItem.name, skipItem.craftCost)}
                disabled={currency < skipItem.craftCost}
                className="w-full py-1.5 rounded-lg bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/50 text-rose-100 text-[11px] font-bold disabled:opacity-40 transition"
              >
                Mua • {skipItem.craftCost} {currencyLabel}
              </button>
            </div>
          </div>
        </div>

        {/* Quầy Thức Ăn Bồi Dưỡng */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              Quầy Linh Lương — {isNguThu ? 'Thức Ăn Linh Thú' : 'Thức Ăn Cổ Trùng'}
            </h3>
            <span className="text-[10px] text-slate-400">Rê chuột để xem công dụng từng món</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {consumables.map((item) => (
              <div
                key={item.id}
                title={`${item.name}\n${item.desc}`}
                className="rounded-xl border border-slate-800 bg-[#091513] hover:border-emerald-500/45 p-3 flex flex-col justify-between gap-2 transition"
              >
                <div className="flex items-center gap-2.5">
                  <div className="relative shrink-0">
                    <ItemArtwork itemId={item.id} fallbackIcon={item.icon} className="w-10 h-10" />
                    <span className="absolute -bottom-1 -right-1 px-1 rounded bg-black/90 border border-slate-700 text-[9px] font-mono font-bold text-emerald-300">
                      x{item.count}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-slate-100 truncate">{item.name}</div>
                    <div className="text-[9px] text-emerald-300/90">Gói x{item.shopQty}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleBuyFood(item.id, item.name, item.shopQty, item.shopCost)}
                  disabled={currency < item.shopCost}
                  className="w-full py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-100 text-[10px] font-bold disabled:opacity-40 transition"
                >
                  Mua x{item.shopQty} ({item.shopCost})
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. TÚI ĐỒ (Chế độ thuần quan sát vật phẩm đang sở hữu, gọn gàng + hover)
  // =========================================================================
  return (
    <div className="space-y-5">
      {currencyHeader}

      {/* Vật Phẩm Đặc Biệt & Tiến Hóa */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-black uppercase tracking-wider text-rose-200 flex items-center gap-1.5">
            <Swords className="w-4 h-4 text-rose-400" />
            Vật Phẩm Đặc Biệt &amp; Tiến Hóa <span className="text-[10px] font-normal text-slate-400">(Rê chuột xem chi tiết)</span>
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {specialItems.map((it) => (
            <div
              key={it.id}
              title={`${it.name}\n${it.desc}`}
              className="group relative rounded-xl border border-rose-500/30 bg-[#120b12]/90 hover:border-amber-400/70 p-2.5 flex flex-col items-center text-center gap-1.5 transition"
            >
              <div className="relative">
                <ItemArtwork itemId={it.id} fallbackIcon={it.icon} className="w-12 h-12" />
                <span className="absolute -bottom-1 -right-1.5 px-1.5 py-0.2 rounded-md bg-black/90 border border-slate-700 text-[10px] font-mono font-black text-emerald-300">
                  x{it.count}
                </span>
              </div>
              <div className="text-[11px] font-bold text-amber-100 leading-tight line-clamp-1">{it.name}</div>
              <span className="text-[9px] text-slate-400 truncate w-full">{it.tag}</span>
            </div>
          ))}

          {EVO_MATERIALS.map((m) => {
            const owned = getOwnedBreakthroughItemCount(profile, m.id);
            return (
              <div
                key={m.id}
                title={`${m.name}\n${m.desc}`}
                className="group relative rounded-xl border border-purple-500/30 bg-[#110a1a]/90 hover:border-purple-400/70 p-2.5 flex flex-col items-center text-center gap-1.5 transition"
              >
                <div className="relative">
                  <ItemArtwork itemId={m.id} fallbackIcon={m.icon} className="w-12 h-12" />
                  <span className="absolute -bottom-1 -right-1.5 px-1.5 py-0.2 rounded-md bg-black/90 border border-slate-700 text-[10px] font-mono font-black text-emerald-300">
                    x{owned}
                  </span>
                </div>
                <div className="text-[11px] font-bold text-purple-100 leading-tight line-clamp-1">{m.name}</div>
                <span className="text-[9px] text-purple-300/80">Nguyên Liệu Tiến Hóa</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bảo Vật Đột Phá Đại Cảnh Giới */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-black uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-400" />
            {isNguThu ? 'Đan Dược Đột Phá' : 'Xá Lợi Đột Phá'}
          </h3>
          <span className="text-[10px] text-slate-400">Vào mục Luyện Đồ để luyện chế thêm</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {artifacts.map((art) => {
            const owned = getOwnedBreakthroughItemCount(profile, art.id);
            const isNextNeeded = realmInfo.majorTier === art.fromMajorTier;
            return (
              <div
                key={art.id}
                title={`${art.name}\nĐột phá: ${art.targetRealmName}\n${art.desc}`}
                className={`relative rounded-xl border p-2.5 flex flex-col items-center text-center gap-1.5 transition ${
                  isNextNeeded
                    ? 'border-amber-400/80 bg-gradient-to-b from-amber-950/40 to-[#091513] shadow-lg shadow-amber-500/10'
                    : 'border-slate-800 bg-[#091513] hover:border-amber-500/40'
                }`}
              >
                {isNextNeeded && (
                  <span className="absolute top-1 left-1.5 text-[9px] font-black text-amber-300">★</span>
                )}
                <div className="relative">
                  <ItemArtwork itemId={art.id} fallbackIcon={art.icon} className="w-12 h-12" />
                  <span className="absolute -bottom-1 -right-1.5 px-1.5 py-0.2 rounded-md bg-black/90 border border-slate-700 text-[10px] font-mono font-black text-emerald-300">
                    x{owned}
                  </span>
                </div>
                <div className="text-[11px] font-bold text-amber-100 leading-tight line-clamp-1">{art.name}</div>
                <div className="text-[9px] text-cyan-300/85 truncate w-full">{art.targetRealmName}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Thức Ăn Theo Phái */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-emerald-200 mb-2.5 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          {isNguThu ? 'Thức Ăn Linh Thú' : 'Thức Ăn Cổ Trùng'}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {consumables.map((item) => (
            <div
              key={item.id}
              title={`${item.name}\n${item.desc}`}
              className="rounded-xl border border-slate-800 bg-[#091513] hover:border-emerald-500/40 p-2.5 flex items-center gap-2.5 transition"
            >
              <ItemArtwork itemId={item.id} fallbackIcon={item.icon} className="w-10 h-10" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-slate-100 truncate">{item.name}</div>
                <div className="text-xs font-mono font-black text-emerald-400 mt-0.5">x{item.count}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
