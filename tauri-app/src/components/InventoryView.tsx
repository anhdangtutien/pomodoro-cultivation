import React from 'react';
import { Inventory, PlayerProfile } from '../types';
import { Sparkles, Flame } from 'lucide-react';
import { LinhThachIcon, NguyenThachIcon } from './XianxiaIcons';
import {
  getFactionBreakthroughArtifacts,
  getOwnedBreakthroughItemCount,
  modifyBreakthroughItem,
  getRealmInfo,
  BreakthroughArtifact,
} from '../data/realmSystem';

interface InventoryViewProps {
  inventory: Inventory;
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  addToast: (msg: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  profile,
  setProfile,
  addToast,
}) => {
  const isNguThu = profile.faction === 'NguThu';
  const currency = isNguThu ? inventory.linh_thach : inventory.nguyen_thach;
  const currencyLabel = isNguThu ? 'Linh Thạch' : 'Nguyên Thạch';
  const artifacts = getFactionBreakthroughArtifacts(profile.faction);
  const realmInfo = getRealmInfo(profile);

  const EVO_MATERIALS = isNguThu
    ? [
        { id: 'thu_hon_tinh_thach', name: '🔥 Thú Hồn Tinh Thạch', desc: 'Nguyên liệu bắt buộc để Tiến Hóa Linh Thú lên Bậc 2 (Giác Tỉnh) & Bậc 3.', craftCost: 350 },
        { id: 'thai_co_than_huyet', name: '👑 Thái Cổ Thần Huyết', desc: 'Thánh huyết thượng cổ để Tiến Hóa Linh Thú lên Bậc 3 (Thần Hóa Tối Thượng).', craftCost: 900 },
      ]
    : [
        { id: 'co_nguyen_ket_tinh', name: '🔮 Cổ Nguyên Kết Tinh', desc: 'Nguyên liệu bắt buộc để Tiến Hóa Cổ Trùng lên Bậc 2 (Cổ Vương) & Bậc 3.', craftCost: 350 },
        { id: 'tien_co_dao_ngan', name: '👑 Tiên Cổ Đạo Ngân', desc: 'Đạo ngân tiên giới để Tiến Hóa Cổ Trùng lên Bậc 3 (Tiên Cổ Thăng Hoa).', craftCost: 900 },
      ];

  const handleCraftEvoMat = (matId: string, matName: string, cost: number) => {
    if (currency < cost) {
      addToast(`⚠️ Cần ${cost} ${currencyLabel} để luyện chế ${matName}!`);
      return;
    }
    setProfile((prev) => {
      const inv = { ...prev.inventory };
      if (prev.faction === 'NguThu') inv.linh_thach -= cost;
      else inv.nguyen_thach -= cost;
      return modifyBreakthroughItem({ ...prev, inventory: inv }, matId, 1);
    });
    addToast(`✨ Luyện chế thành công +1 ${matName}!`);
  };
  const handleCraftArtifact = (art: BreakthroughArtifact) => {
    if (currency < art.craftCost) {
      addToast(`⚠️ Không đủ ${currencyLabel}! Cần ${art.craftCost} ${currencyLabel} để luyện chế ${art.name}.`);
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
    addToast(`🎟️ Đã mua +${qty} Vé Triệu Hồi (-${cost} ${currencyLabel})!`);
  };
  const foods = [
    {
      name: '🍃 Nguyệt Lan Diệp',
      desc: 'Lá hoa lan ánh trăng, thức ăn yêu thích của Nguyệt Quang Cổ, Nguyệt Mang Cổ',
      count: inventory.food_nguyet_lan,
      badge: 'Phàm Phẩm',
    },
    {
      name: '🍶 Thanh Trúc Tửu',
      desc: 'Rượu trúc xanh thơm nồng, thức ăn yêu thích của Tửu Trùng, Túy Tiên Cổ',
      count: inventory.food_thanh_truc,
      badge: 'Phàm Phẩm',
    },
    {
      name: '🥩 Hắc Trư Nhục',
      desc: 'Thịt lợn rừng vằn đen dẻo dai, thức ăn yêu thích của Thiết Bì Cổ, Đồng Cốt Cổ',
      count: inventory.food_hac_tru,
      badge: 'Phàm Phẩm',
    },
    {
      name: '🍯 Bách Hoa Mật',
      desc: 'Mật ngọt trăm loài hoa, thức ăn yêu thích của Hoa Ngọc Cổ, Điệp Cổ',
      count: inventory.food_bach_hoa,
      badge: 'Phàm Phẩm',
    },
    {
      name: '✨ Hoàng Kim Diệp',
      desc: 'Lá cây vàng ròng, thức ăn của Toàn Lực Dĩ Phó Cổ',
      count: inventory.food_hoang_kim,
      badge: 'Thượng Phẩm',
    },
    {
      name: '💧 Lạc Phách Sơn Tuyền',
      desc: 'Nước suối thiêng núi Lạc Phách, thức ăn của Xuân Thu Thiền',
      count: inventory.food_lac_phach,
      badge: 'Tiên Phẩm',
    },
    {
      name: '☠️ Thiên Niên Độc Thảo',
      desc: 'Cỏ độc ngàn năm hấp thu chướng khí, thức ăn của Tiểu Xà Cổ, Bích Độc Cổ',
      count: inventory.food_thien_nien_doc,
      badge: 'Độc Dị Phẩm',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Currency Card (chỉ hiển thị đúng loại tiền của phái + Vé Quay Miễn Phí) */}
      <div className="grid grid-cols-2 gap-4">
        {isNguThu ? (
          <div className="rounded-xl border border-cyan-500/35 bg-gradient-to-r from-[#0c2220] to-[#071614] p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-cyan-950 border border-cyan-800">
              <LinhThachIcon className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium">Linh Thạch (Tu Sĩ)</span>
              <h3 className="text-xl font-bold font-mono text-cyan-300">{inventory.linh_thach}</h3>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-500/40 bg-gradient-to-r from-[#221c0c] to-[#161207] p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-950 border border-amber-800">
              <NguyenThachIcon className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium">Nguyên Thạch (Cổ Sư)</span>
              <h3 className="text-xl font-bold font-mono text-amber-300">{inventory.nguyen_thach}</h3>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-purple-500/35 bg-gradient-to-r from-[#1a1026] to-[#0f0a17] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-purple-950 border border-purple-800 text-2xl leading-none flex items-center justify-center w-12 h-12">
              🎟️
            </div>
            <div>
              <span className="text-xs text-slate-400 font-medium">Vé Triệu Hồi</span>
              <h3 className="text-xl font-bold font-mono text-purple-200">{profile.free_gacha_tickets || 0}</h3>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleBuyTickets(1, 100)}
              disabled={currency < 100}
              className="px-2.5 py-1 rounded-lg bg-purple-500/20 hover:bg-purple-500/35 border border-purple-400/45 text-purple-100 text-[10px] font-bold disabled:opacity-40 transition"
            >
              +1 Vé (100 {currencyLabel})
            </button>
            <button
              type="button"
              onClick={() => handleBuyTickets(10, 900)}
              disabled={currency < 900}
              className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-100 text-[10px] font-bold disabled:opacity-40 transition"
            >
              +10 Vé (900 {currencyLabel})
            </button>
          </div>
        </div>
      </div>

      {/* Lò Luyện Đan & Bảo Vật Đột Phá Đại Cảnh Giới */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-amber-200 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-400" />
            {isNguThu
              ? 'Lò Luyện Đan & Bảo Vật Đột Phá (Tu Tiên)'
              : 'Luyện Cổ Đàn & Xá Lợi Đột Phá (Cổ Sư 1–10 Chuyển)'}
          </h3>
          <span className="text-[11px] text-slate-400">
            Rớt miễn phí khi Bế Quan 25p/50p+ hoặc Luyện Chế trực tiếp bằng {currencyLabel}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {artifacts.map((art) => {
            const owned = getOwnedBreakthroughItemCount(profile, art.id);
            const isNextNeeded = realmInfo.majorTier === art.fromMajorTier;
            return (
              <div
                key={art.id}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2.5 transition ${
                  isNextNeeded
                    ? 'border-amber-400/70 bg-gradient-to-b from-amber-950/35 to-[#091513] shadow-lg shadow-amber-500/10'
                    : 'border-slate-800 bg-[#091513]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold text-amber-100 flex items-center gap-1.5">
                      <span>{art.icon}</span>
                      <span>{art.name}</span>
                    </span>
                    <span className="text-xs font-mono font-black text-emerald-400">x{owned}</span>
                  </div>
                  <div className="text-[10px] font-bold text-cyan-300 mt-0.5">
                    Dùng đột phá: {art.targetRealmName}
                    {isNextNeeded && <span className="ml-1.5 text-amber-300">★ Kế tiếp</span>}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-snug">{art.desc}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCraftArtifact(art)}
                  disabled={currency < art.craftCost}
                  className="w-full py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/45 text-amber-200 text-[11px] font-bold disabled:opacity-40 transition"
                >
                  🔥 Luyện Chế ({art.craftCost} {currencyLabel})
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Nguyên Liệu Tiến Hóa 3 Bậc Linh Thú / Cổ Trùng */}
      <div>
        <h3 className="text-sm font-bold text-purple-200 mb-3 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-purple-400" />
          Bảo Vật Tiến Hóa 3 Bậc ({isNguThu ? 'Linh Thú Giác Tỉnh / Thần Hóa' : 'Cổ Vương / Tiên Cổ Thăng Hoa'})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {EVO_MATERIALS.map((m) => {
            const owned = getOwnedBreakthroughItemCount(profile, m.id);
            return (
              <div
                key={m.id}
                className="rounded-xl border border-purple-500/35 bg-gradient-to-r from-[#120b1c] to-[#091214] p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-extrabold text-purple-200 flex items-center gap-2">
                    <span>{m.name}</span>
                    <span className="font-mono text-emerald-400">x{owned}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{m.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCraftEvoMat(m.id, m.name, m.craftCost)}
                  disabled={currency < m.craftCost}
                  className="px-3 py-1.5 rounded-lg bg-purple-500/25 hover:bg-purple-500/40 border border-purple-400/50 text-purple-100 text-[11px] font-bold shrink-0 disabled:opacity-40 transition"
                >
                  Luyện ({m.craftCost} {currencyLabel})
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Thức Ăn & Linh Dược Riêng Theo Phái (Tu Sĩ hiện Thức Ăn Linh Thú, Cổ Sư hiện Thức Ăn Cổ Trùng) */}
      <div>
        <h3 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          {isNguThu
            ? 'Thức Ăn Linh Thú & Linh Dược Tẩy Tủy (Thu Hoạch Từ Vượt Ải & Pomodoro)'
            : 'Thức Ăn Đặc Thù Cổ Trùng & Bảo Vật (Thu Hoạch Từ Vượt Ải & Pomodoro)'}
        </h3>

        {isNguThu ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              {
                name: '💊 Linh Thú Đan',
                desc: 'Linh đan bồi bổ linh khí cho Linh Thú (+65 EXP). Dùng nuôi Linh Thú & luyện Tẩy Tủy Linh Dịch.',
                count: profile.pet_food_bag?.linh_thu_dan ?? 3,
                badge: 'Thức Ăn Linh Thú',
              },
              {
                name: '🍑 Chu Quả Ngàn Năm',
                desc: 'Linh quả đỏ mọng kết tinh ngàn năm (+120 EXP cho Linh Thú). Rớt từ Vượt Ải & Đại Thưởng 25p.',
                count: profile.pet_food_bag?.chu_qua ?? 1,
                badge: 'Thượng Phẩm',
              },
              {
                name: '🍖 Yêu Vương Huyết Nhục',
                desc: 'Tinh huyết Yêu Vương đại bổ (+200 EXP cho Linh Thú). Nguyên liệu bắt buộc để Tiến Hóa Bậc 3.',
                count: profile.pet_food_bag?.huyet_nhuc ?? 0,
                badge: 'Cực Phẩm',
              },
              {
                name: '🌿 Tẩy Tủy Linh Dịch',
                desc: 'Thiên tài địa bảo dùng để Tẩy Tủy Cải Mệnh (Chính Đạo), Tịnh Tâm Trừ Ma & Tiến Hóa Bậc 2.',
                count: profile.breakthrough_items?.tay_tuy_linh_dich || 0,
                badge: 'Bảo Vật Cải Mệnh',
              },
              {
                name: '🩸 Huyết Tinh Ma Châu',
                desc: 'Ma châu ngưng tụ từ Boss Ải dùng cho Huyết Lệ Cấm Thuật Cải Mệnh (+25 Ma Tính).',
                count: profile.breakthrough_items?.huyet_tinh_ma_chau || 0,
                badge: 'Ma Đạo Cấm Vật',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-800 bg-[#091513] p-3 flex items-start justify-between hover:border-cyan-500/40 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-200">{item.name}</h4>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950/70 text-cyan-300 border border-cyan-800">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-sm">{item.desc}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold font-mono text-emerald-400">
                    x{item.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {foods.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-800 bg-[#091513] p-3 flex items-start justify-between hover:border-slate-700 transition"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-200">{item.name}</h4>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-sm">{item.desc}</p>
                </div>

                <div className="text-right">
                  <span className="text-sm font-bold font-mono text-emerald-400">
                    x{item.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
