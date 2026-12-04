import React from 'react';

interface ItemArtworkProps {
  itemId: string;
  fallbackIcon?: string;
  className?: string;
}

const PHOTO_ART_MAP: Record<string, string> = {
  khieu_chien_lenh: '/assets/item-khieu-chien-lenh.jpg',
  tay_tuy_linh_dich: '/assets/item-tay-tuy.jpg',
  huyet_tinh_ma_chau: '/assets/item-huyet-tinh.jpg',
};

const SVG_PALETTE: Record<
  string,
  { bg: string; ring: string; core: string; glyph: string }
> = {
  // Đột phá Cổ Sư
  xich_thiet_xa_loi: { bg: '#2c0f14', ring: '#ef4444', core: '#fca5a5', glyph: '◆' },
  bach_ngan_xa_loi: { bg: '#16202a', ring: '#e2e8f0', core: '#f8fafc', glyph: '◇' },
  hoang_kim_xa_loi: { bg: '#2b1e08', ring: '#fbbf24', core: '#fef08a', glyph: '◈' },
  tu_tinh_xa_loi: { bg: '#241038', ring: '#c084fc', core: '#f3e8ff', glyph: '✦' },
  thang_tien_thien_kiep_an: { bg: '#1a1238', ring: '#818cf8', core: '#e0e7ff', glyph: '⚡' },
  hong_tao_tien_nguyen_tinh: { bg: '#2d110c', ring: '#f97316', core: '#fed7aa', glyph: '🔥' },
  bach_le_tien_nguyen_tinh: { bg: '#0c2330', ring: '#38bdf8', core: '#e0f2fe', glyph: '❄️' },
  cuu_chuyen_ton_gia_lenh: { bg: '#291b06', ring: '#f59e0b', core: '#fef3c7', glyph: '⚜️' },
  vinh_sinh_co_thai: { bg: '#2e0b16', ring: '#fb7185', core: '#ffe4e6', glyph: '👑' },
  // Đột phá Tu Tiên
  truc_co_dan: { bg: '#0b2620', ring: '#34d399', core: '#d1fae5', glyph: '💊' },
  kim_dan_dan: { bg: '#2b1d07', ring: '#fbbf24', core: '#fef08a', glyph: '☀️' },
  ket_anh_thao: { bg: '#161b38', ring: '#60a5fa', core: '#dbeafe', glyph: '💠' },
  hoa_than_ngoc_lo: { bg: '#0c292b', ring: '#2dd4bf', core: '#ccfbf1', glyph: '💧' },
  luyen_hu_tinh_thach: { bg: '#211338', ring: '#a855f7', core: '#f3e8ff', glyph: '🔮' },
  hop_the_linh_chau: { bg: '#0f272c', ring: '#22d3ee', core: '#cffafe', glyph: '🫧' },
  dai_thua_dao_qua: { bg: '#2b1b09', ring: '#fb923c', core: '#ffedd5', glyph: '🍑' },
  do_kiep_loi_an: { bg: '#1c1238', ring: '#c084fc', core: '#fde047', glyph: '⚡' },
  hong_mong_tien_chung: { bg: '#2e0b16', ring: '#f43f5e', core: '#fef08a', glyph: '👑' },
  // Tiến hóa 3 bậc
  thu_hon_tinh_thach: { bg: '#2b130c', ring: '#f97316', core: '#fdba74', glyph: '🔥' },
  thai_co_than_huyet: { bg: '#300b14', ring: '#f43f5e', core: '#fecdd3', glyph: '🩸' },
  co_nguyen_ket_tinh: { bg: '#231036', ring: '#c084fc', core: '#e9d5ff', glyph: '🔮' },
  tien_co_dao_ngan: { bg: '#2b1d08', ring: '#fbbf24', core: '#fef08a', glyph: '✨' },
  // Thức ăn
  linh_thu_dan: { bg: '#0c2620', ring: '#34d399', core: '#a7f3d0', glyph: '💊' },
  chu_qua: { bg: '#2d1118', ring: '#fb7185', core: '#fecdd3', glyph: '🍑' },
  huyet_nhuc: { bg: '#2b0f0e', ring: '#ef4444', core: '#fca5a5', glyph: '🍖' },
  food_nguyet_lan: { bg: '#0b2520', ring: '#2dd4bf', core: '#ccfbf1', glyph: '🍃' },
  food_thanh_truc: { bg: '#0e2618', ring: '#4ade80', core: '#dcfce7', glyph: '🍶' },
  food_hac_tru: { bg: '#261410', ring: '#f97316', core: '#fed7aa', glyph: '🥩' },
  food_bach_hoa: { bg: '#2a200a', ring: '#facc15', core: '#fef9c3', glyph: '🍯' },
  food_hoang_kim: { bg: '#2b1e08', ring: '#eab308', core: '#fef08a', glyph: '✨' },
  food_lac_phach: { bg: '#0b2232', ring: '#38bdf8', core: '#bae6fd', glyph: '💧' },
  food_thien_nien_doc: { bg: '#1e1033', ring: '#a855f7', core: '#e9d5ff', glyph: '☠️' },
};

export const ItemArtwork: React.FC<ItemArtworkProps> = ({
  itemId,
  fallbackIcon = '💎',
  className = 'w-12 h-12',
}) => {
  const photo =
    PHOTO_ART_MAP[itemId] ||
    (itemId.includes('xa_loi') ||
    itemId.includes('tien_nguyen') ||
    itemId.includes('ton_gia') ||
    itemId.includes('vinh_sinh') ||
    itemId.includes('hong_mong')
      ? '/assets/item-xa-loi.jpg'
      : undefined);

  if (photo && (itemId in PHOTO_ART_MAP || itemId.includes('xa_loi') || itemId.includes('vinh_sinh') || itemId.includes('hong_mong'))) {
    return (
      <div className={`${className} rounded-xl overflow-hidden border border-amber-400/45 bg-black shrink-0 shadow-md`}>
        <img src={photo} alt={itemId} className="w-full h-full object-cover" />
      </div>
    );
  }

  const pal = SVG_PALETTE[itemId] || {
    bg: '#101c1a',
    ring: '#38bdf8',
    core: '#e0f2fe',
    glyph: fallbackIcon,
  };

  return (
    <div
      className={`${className} relative rounded-xl overflow-hidden border shrink-0 flex items-center justify-center shadow-md`}
      style={{
        background: `radial-gradient(circle at 32% 28%, ${pal.ring}33, ${pal.bg} 78%)`,
        borderColor: `${pal.ring}88`,
      }}
    >
      <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full pointer-events-none">
        <circle cx="20" cy="20" r="15" fill="none" stroke={pal.ring} strokeWidth="0.9" strokeOpacity="0.45" strokeDasharray="3 2" />
        <circle cx="20" cy="20" r="10.5" fill={pal.ring} fillOpacity="0.14" stroke={pal.core} strokeWidth="0.6" strokeOpacity="0.5" />
      </svg>
      <span className="relative z-10 text-xl leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
        {pal.glyph || fallbackIcon}
      </span>
    </div>
  );
};
