import React from 'react';
import { Inventory } from '../types';
import { Sparkles, Diamond, Coins } from 'lucide-react';

interface InventoryViewProps {
  inventory: Inventory;
}

export const InventoryView: React.FC<InventoryViewProps> = ({ inventory }) => {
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
      {/* Currency Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-[#0c2220] to-[#071614] p-4 flex items-center gap-3">
          <div className="p-3 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-400">
            <Diamond className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Linh Thạch (Ngự Thú Phái)</span>
            <h3 className="text-xl font-bold font-mono text-cyan-300">{inventory.linh_thach}</h3>
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-gradient-to-r from-[#221c0c] to-[#161207] p-4 flex items-center gap-3">
          <div className="p-3 rounded-lg bg-amber-950 border border-amber-800 text-amber-400">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium">Nguyên Thạch (Cổ Sư Phái)</span>
            <h3 className="text-xl font-bold font-mono text-amber-300">{inventory.nguyen_thach}</h3>
          </div>
        </div>
      </div>

      {/* Foods Grid */}
      <div>
        <h3 className="text-sm font-bold text-slate-100 mb-3 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          Thức Ăn Đặc Thù Cổ Trùng (Thu Hoạch Từ Pomodoro)
        </h3>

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
      </div>
    </div>
  );
};
