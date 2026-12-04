import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * 1. BẾ QUAN — Liên Hoa Thái Cực Tụ Linh Ấn (Lotus + Golden Taiji)
 */
export const BeQuanIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="bqGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#083344" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="bqGold" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="bqLotus" x1="24" y1="24" x2="24" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#67e8f9" />
        <stop offset="100%" stopColor="#0e7490" />
      </linearGradient>
    </defs>
    {/* Aura */}
    <circle cx="24" cy="24" r="22" fill="url(#bqGlow)" />
    {/* Outer Bagua Dashed Halo */}
    <circle cx="24" cy="21" r="16.5" stroke="url(#bqGold)" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
    {/* Lotus Petals Base */}
    <path d="M10 34C13 28 19 29 24 35C29 29 35 28 38 34C33 38 28 40 24 41C20 40 15 38 10 34Z" fill="url(#bqLotus)" stroke="#a5f3fc" strokeWidth="1" />
    <path d="M15 36C18 32 21 33 24 37C27 33 30 32 33 36C30 39 27 41 24 42C21 41 18 39 15 36Z" fill="#22d3ee" opacity="0.85" />
    {/* Taiji Core */}
    <circle cx="24" cy="20" r="11" fill="#082f49" stroke="url(#bqGold)" strokeWidth="2" />
    <path d="M24 9A11 11 0 0 1 24 31A5.5 5.5 0 0 1 24 20A5.5 5.5 0 0 0 24 9Z" fill="url(#bqGold)" />
    <circle cx="24" cy="14.5" r="2" fill="#082f49" />
    <circle cx="24" cy="25.5" r="2" fill="#fef08a" />
    {/* Floating Qi Sparks */}
    <circle cx="9" cy="14" r="1.5" fill="#67e8f9" />
    <circle cx="39" cy="14" r="1.5" fill="#fde047" />
  </svg>
);

/**
 * 2A. LINH THÚ — Thanh Long / Cửu Vĩ Linh Ấn (Spirit Beast Jade-Gold Crest)
 */
export const LinhThuIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="ltGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#34d399" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#064e3b" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ltBody" x1="12" y1="8" x2="36" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#a7f3d0" />
        <stop offset="50%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#065f46" />
      </linearGradient>
      <linearGradient id="ltGold" x1="10" y1="8" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill="url(#ltGlow)" />
    {/* Spirit Flame Tail Swirl */}
    <path d="M11 33C8 24 12 13 24 10C36 13 40 24 37 33" stroke="url(#ltGold)" strokeWidth="1.6" strokeLinecap="round" opacity="0.75" />
    {/* Fox / Spirit Beast Ears & Head */}
    <path d="M13 12L20 18H28L35 12L34 25C34 32 29 37 24 39C19 37 14 32 14 25L13 12Z" fill="url(#ltBody)" stroke="url(#ltGold)" strokeWidth="1.8" strokeLinejoin="round" />
    {/* Forehead Spirit Mark */}
    <path d="M24 16L26 20L24 23L22 20L24 16Z" fill="#fef08a" />
    {/* Glowing Eyes */}
    <path d="M17.5 24.5L21.5 26L18.5 27.5Z" fill="#fef08a" />
    <path d="M30.5 24.5L26.5 26L29.5 27.5Z" fill="#fef08a" />
    {/* Whisker / Cheek Markings */}
    <path d="M16 30L20 31.5M32 30L28 31.5" stroke="#a7f3d0" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="24" cy="32" r="1.4" fill="#fde047" />
  </svg>
);

/**
 * 2B. CỔ TRÙNG — Xuân Thu Thiền Ngọc Ấn (Mystical Cicada Gu Crest)
 */
export const CoTrungIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="ctGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
        <stop offset="65%" stopColor="#7c3aed" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ctWing" x1="8" y1="12" x2="40" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6ee7b7" />
        <stop offset="55%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#6d28d9" />
      </linearGradient>
      <linearGradient id="ctGold" x1="20" y1="8" x2="28" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill="url(#ctGlow)" />
    {/* Arcane Halo */}
    <circle cx="24" cy="24" r="18" stroke="#34d399" strokeWidth="1" strokeDasharray="2 4" opacity="0.6" />
    {/* Left & Right Translucent Cicada Wings */}
    <path d="M22 18C14 14 7 19 9 28C11 34 17 34 22 28Z" fill="url(#ctWing)" fillOpacity="0.82" stroke="#a7f3d0" strokeWidth="1.3" />
    <path d="M26 18C34 14 41 19 39 28C37 34 31 34 26 28Z" fill="url(#ctWing)" fillOpacity="0.82" stroke="#a7f3d0" strokeWidth="1.3" />
    {/* Wing Veins */}
    <path d="M21 21L13 24M21 24L14 29M27 21L35 24M27 24L34 29" stroke="#fef08a" strokeWidth="0.9" opacity="0.7" />
    {/* Antennae */}
    <path d="M21 12C19 9 16 8 14 9M27 12C29 9 32 8 34 9" stroke="#fde047" strokeWidth="1.4" strokeLinecap="round" />
    {/* Central Golden-Jade Body */}
    <ellipse cx="24" cy="25" rx="4.5" ry="12.5" fill="url(#ctGold)" stroke="#fef9c3" strokeWidth="1.3" />
    <path d="M20.5 22H27.5M20.2 26H27.8M21 30H27" stroke="#064e3b" strokeWidth="1.3" strokeLinecap="round" />
    {/* Glowing Eyes */}
    <circle cx="21.5" cy="14.5" r="1.5" fill="#ef4444" />
    <circle cx="26.5" cy="14.5" r="1.5" fill="#ef4444" />
  </svg>
);

/**
 * 3. CỐT TRUYỆN — Thiên Thư Quyển Trục (Imperial Golden Scroll)
 */
export const CotTruyenIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="stGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fb923c" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#431407" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="stPaper" x1="12" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="55%" stopColor="#fcd34d" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id="stWood" x1="8" y1="10" x2="40" y2="14" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#b45309" />
        <stop offset="50%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill="url(#stGlow)" />
    {/* Scroll Body */}
    <rect x="12" y="11" width="24" height="26" rx="2" fill="url(#stPaper)" stroke="#78350f" strokeWidth="1.5" />
    {/* Top & Bottom Scroll Rollers */}
    <rect x="8" y="9" width="32" height="5" rx="2.5" fill="url(#stWood)" stroke="#451a03" strokeWidth="1.2" />
    <rect x="8" y="34" width="32" height="5" rx="2.5" fill="url(#stWood)" stroke="#451a03" strokeWidth="1.2" />
    {/* Calligraphy Strokes */}
    <path d="M17 19H31M17 24H28M17 29H24" stroke="#7c2d12" strokeWidth="1.8" strokeLinecap="round" />
    {/* Red Imperial Daoist Seal */}
    <rect x="26.5" y="25.5" width="6.5" height="6.5" rx="1.2" fill="#dc2626" stroke="#fef08a" strokeWidth="0.9" />
    <path d="M28.5 28.8H31M29.8 27.5V30" stroke="#fef08a" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

/**
 * 4. TỤ BẢO BỒN — Tụ Bảo Đỉnh (Golden Treasure Cauldron)
 */
export const TuBaoBonIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="tbGlow" cx="50%" cy="40%" r="55%">
        <stop offset="0%" stopColor="#fde047" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#451a03" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="tbPot" x1="12" y1="18" x2="36" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="45%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="22" r="22" fill="url(#tbGlow)" />
    {/* Floating Treasure Orbs */}
    <circle cx="24" cy="12" r="4.5" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.3" />
    <circle cx="17" cy="17" r="3" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1" />
    <circle cx="31" cy="17" r="3" fill="#34d399" stroke="#d1fae5" strokeWidth="1" />
    {/* Cauldron Handles */}
    <path d="M11 23C8 23 8 29 12 29M37 23C40 23 40 29 36 29" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" />
    {/* Cauldron Body */}
    <path d="M12 21H36C37 30 33 37 24 38C15 37 11 30 12 21Z" fill="url(#tbPot)" stroke="#fef3c7" strokeWidth="1.4" />
    {/* Rim */}
    <rect x="10" y="19" width="28" height="3.5" rx="1.75" fill="#fde047" stroke="#92400e" strokeWidth="1" />
    {/* Tripod Legs */}
    <path d="M16 36L14 41M32 36L34 41M24 38V42" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
    {/* Rune on Cauldron */}
    <path d="M24 25L27 29L24 33L21 29L24 25Z" fill="#78350f" stroke="#fef08a" strokeWidth="1" />
  </svg>
);

/**
 * 5. LÔI ĐÀI — Song Kiếm Phá Không (Crossed Immortal Spirit Swords)
 */
export const LoiDaiIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="ldGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#4c0519" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ldBlade" x1="10" y1="8" x2="38" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="50%" stopColor="#fda4af" />
        <stop offset="100%" stopColor="#e11d48" />
      </linearGradient>
      <linearGradient id="ldGold" x1="12" y1="30" x2="36" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill="url(#ldGlow)" />
    {/* Sword Qi Arc */}
    <path d="M10 16C16 8 32 8 38 16" stroke="#fda4af" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
    {/* Sword 1 (Top-Left to Bottom-Right) */}
    <path d="M11 10L16 11L34 29L30 33L12 15L11 10Z" fill="url(#ldBlade)" stroke="#fff1f2" strokeWidth="1" />
    <path d="M27 35L35 27" stroke="url(#ldGold)" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M32 32L37 37" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
    {/* Sword 2 (Top-Right to Bottom-Left) */}
    <path d="M37 10L32 11L14 29L18 33L36 15L37 10Z" fill="url(#ldBlade)" stroke="#fff1f2" strokeWidth="1" />
    <path d="M21 35L13 27" stroke="url(#ldGold)" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M16 32L11 37" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
    {/* Center Clash Spark */}
    <path d="M24 17L25.8 21.2L30 23L25.8 24.8L24 29L22.2 24.8L18 23L22.2 21.2L24 17Z" fill="#fef08a" />
  </svg>
);

/**
 * 6. PHONG THẦN — Phong Thần Kim Bảng (Imperial Dragon-Crowned Stele)
 */
export const PhongThanIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="ptGlow" cx="50%" cy="45%" r="52%">
        <stop offset="0%" stopColor="#facc15" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#422006" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ptGold" x1="14" y1="8" x2="34" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="45%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#a16207" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="22" fill="url(#ptGlow)" />
    {/* Celestial Rays */}
    <path d="M24 5V9M11 10L14 13M37 10L34 13" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />
    {/* Imperial Tablet / Stele */}
    <path d="M15 14L24 9L33 14V35L24 39L15 35V14Z" fill="url(#ptGold)" stroke="#fef9c3" strokeWidth="1.5" strokeLinejoin="round" />
    {/* Inner Jade Plaque */}
    <path d="M18.5 16.5L24 13.5L29.5 16.5V32.5L24 35L18.5 32.5V16.5Z" fill="#422006" stroke="#fde047" strokeWidth="1" />
    {/* Crown / Star Emblem */}
    <path d="M24 17.5L26 22L30.5 22.5L27 25.5L28 30L24 27.5L20 30L21 25.5L17.5 22.5L22 22L24 17.5Z" fill="#fde047" />
    {/* Base Pedestal */}
    <rect x="13" y="38.5" width="22" height="3.5" rx="1.5" fill="#ca8a04" stroke="#fef08a" strokeWidth="0.9" />
  </svg>
);

/**
 * 7. TÚI ĐỒ — Túi Càn Khôn Trữ Vật (Spatial Cultivation Pouch)
 */
export const TuiDoIcon: React.FC<IconProps> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="tdGlow" cx="50%" cy="55%" r="50%">
        <stop offset="0%" stopColor="#c084fc" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#3b0764" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="tdPouch" x1="12" y1="16" x2="36" y2="41" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#d8b4fe" />
        <stop offset="45%" stopColor="#9333ea" />
        <stop offset="100%" stopColor="#4c1d95" />
      </linearGradient>
      <linearGradient id="tdGold" x1="14" y1="14" x2="34" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="25" r="22" fill="url(#tdGlow)" />
    {/* Top Ruffled Opening */}
    <path d="M17 10L21 15H27L31 10L28 16H20L17 10Z" fill="#c084fc" stroke="#fef08a" strokeWidth="1.2" strokeLinejoin="round" />
    {/* Pouch Body */}
    <path d="M18 17H30C36 21 38 30 34 36C31 40 17 40 14 36C10 30 12 21 18 17Z" fill="url(#tdPouch)" stroke="#e9d5ff" strokeWidth="1.4" />
    {/* Golden Drawstring Cord & Tassels */}
    <rect x="16" y="15.5" width="16" height="3.2" rx="1.6" fill="url(#tdGold)" />
    <path d="M29 18.5C32 20 34 22 33 25" stroke="#fde047" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="33" cy="26" r="1.6" fill="#fde047" />
    {/* Spatial Seal Emblem */}
    <circle cx="24" cy="29" r="5" fill="#2e1065" stroke="#fde047" strokeWidth="1.3" />
    <path d="M24 25.5V32.5M20.5 29H27.5" stroke="#e9d5ff" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

/**
 * 8A. LINH THẠCH — Tiên Giới Linh Tinh (Jade-Cyan Hexagonal Spirit Crystal — đồng nhất toàn game)
 */
export const LinhThachIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="lsGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#083344" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lsBody" x1="8" y1="4" x2="28" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#cffafe" />
        <stop offset="45%" stopColor="#22d3ee" />
        <stop offset="100%" stopColor="#0e7490" />
      </linearGradient>
    </defs>
    <circle cx="18" cy="18" r="16.5" fill="url(#lsGlow)" />
    <polygon
      points="18,3 28,11 26,26 18,33 10,26 8,11"
      fill="url(#lsBody)"
      stroke="#a5f3fc"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <polygon points="18,3 24,13 18,22 12,13" fill="#ecfeff" fillOpacity="0.65" />
    <path d="M18 3V33M8 11L18 22L28 11" stroke="#083344" strokeOpacity="0.35" strokeWidth="1" />
    <circle cx="26.5" cy="7.5" r="1.5" fill="#fef08a" />
  </svg>
);

/**
 * 8B. NGUYÊN THẠCH — Cổ Sư Nguyên Thạch (Primeval Essence Stone — đá tròn ánh vàng-ngọc đồng nhất toàn game)
 */
export const NguyenThachIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="nsGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#451a03" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="nsStone" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="38%" stopColor="#fbbf24" />
        <stop offset="78%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#78350f" />
      </radialGradient>
    </defs>
    <circle cx="18" cy="18" r="16.5" fill="url(#nsGlow)" />
    {/* Viên Nguyên Thạch bầu dục mài nhẵn óng ánh chân nguyên */}
    <ellipse
      cx="18"
      cy="18.5"
      rx="12.5"
      ry="10.5"
      transform="rotate(-14 18 18.5)"
      fill="url(#nsStone)"
      stroke="#fef08a"
      strokeWidth="1.5"
    />
    {/* Vân chân nguyên xoáy bên trong viên Nguyên Thạch */}
    <path
      d="M11 19C13.5 14.5 21 13.5 25 16.5C22.5 21.5 15 22.5 11 19Z"
      fill="#fef9c3"
      fillOpacity="0.45"
    />
    <ellipse cx="14.5" cy="13.5" rx="3.2" ry="1.6" transform="rotate(-22 14.5 13.5)" fill="#ffffff" fillOpacity="0.78" />
    <circle cx="27" cy="9" r="1.4" fill="#fde047" />
  </svg>
);

/** Thiên Cơ Kỳ Đạo — Quân Cờ Tướng Ngọc Bích Khắc Chữ 帥 */
export const KyDaoIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className}>
    <defs>
      <radialGradient id="kyDaoJade" cx="38%" cy="32%" r="70%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="55%" stopColor="#0f766e" />
        <stop offset="100%" stopColor="#042f2e" />
      </radialGradient>
    </defs>
    {/* Bàn cờ lưới tinh xảo nền */}
    <rect x="4" y="4" width="28" height="28" rx="4" stroke="#d97706" strokeWidth="1.2" strokeOpacity="0.45" fill="#061614" />
    <path d="M10 4V32M18 4V32M26 4V32M4 10H32M4 18H32M4 26H32" stroke="#2dd4bf" strokeWidth="0.6" strokeOpacity="0.28" />
    {/* Quân cờ ngọc bích chính giữa */}
    <circle cx="18" cy="18" r="10.5" fill="url(#kyDaoJade)" stroke="#fbbf24" strokeWidth="1.7" />
    <circle cx="18" cy="18" r="8" stroke="#fef08a" strokeWidth="0.7" strokeOpacity="0.6" />
    <text
      x="18"
      y="22.2"
      textAnchor="middle"
      fill="#fef3c7"
      fontSize="11.5"
      fontWeight="bold"
      fontFamily="serif"
    >
      帥
    </text>
    <circle cx="28" cy="8" r="1.3" fill="#22d3ee" />
  </svg>
);

/** Luyện Vật Phẩm — Đan Lô Đạo Hỏa Luyện Bảo */
export const LuyenDoIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className}>
    <defs>
      <radialGradient id="forgeFlame" cx="50%" cy="55%" r="55%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="45%" stopColor="#f97316" />
        <stop offset="100%" stopColor="#991b1b" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="cauldronBody" x1="8" y1="12" x2="28" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="50%" stopColor="#b45309" />
        <stop offset="100%" stopColor="#451a03" />
      </linearGradient>
    </defs>
    <circle cx="18" cy="14" r="12" fill="url(#forgeFlame)" />
    {/* Chân lò */}
    <path d="M12 27L10.5 32.5M24 27L25.5 32.5M18 28V32.5" stroke="#fbbf24" strokeWidth="2.1" strokeLinecap="round" />
    {/* Thân đỉnh luyện đan */}
    <ellipse cx="18" cy="21.5" rx="9.5" ry="7" fill="url(#cauldronBody)" stroke="#fde68a" strokeWidth="1.4" />
    <ellipse cx="18" cy="15.5" rx="7.2" ry="2.2" fill="#78350f" stroke="#fcd34d" strokeWidth="1.2" />
    {/* Tai lò */}
    <path d="M8.5 18C6.5 17.5 6 20.5 8.5 21.5M27.5 18C29.5 17.5 30 20.5 27.5 21.5" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
    {/* Ngọn Đạo Hỏa bay lên */}
    <path
      d="M18 5C20 8 22 10 20.5 13C19.8 14.3 18.8 15 18 15C16.7 15 15.6 13.8 15.8 11.8C16 9.5 17 8 18 5Z"
      fill="#fef08a"
      stroke="#f97316"
      strokeWidth="0.9"
    />
  </svg>
);

/** Cửa Hàng — Tiên Bảo Các Đèn Lồng & Ngọc Bích */
export const CuaHangIcon: React.FC<IconProps> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className}>
    <defs>
      <linearGradient id="pavilionRoof" x1="4" y1="8" x2="32" y2="16" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fbbf24" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <radialGradient id="shopOrb" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="65%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#78350f" />
      </radialGradient>
    </defs>
    {/* Mái Tiên Bảo Các */}
    <path
      d="M4 14.5C9 12.5 13.5 9.5 18 6C22.5 9.5 27 12.5 32 14.5L29 17.5H7L4 14.5Z"
      fill="url(#pavilionRoof)"
      stroke="#fef3c7"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Trụ các & bệ */}
    <path d="M9.5 17.5V28M26.5 17.5V28" stroke="#fcd34d" strokeWidth="2" strokeLinecap="round" />
    <rect x="6.5" y="28" width="23" height="3.2" rx="1.2" fill="#92400e" stroke="#fde68a" strokeWidth="1" />
    {/* Đồng tiền / bảo châu ở giữa */}
    <circle cx="18" cy="22.8" r="5" fill="url(#shopOrb)" stroke="#fef08a" strokeWidth="1.3" />
    <rect x="16.3" y="21.1" width="3.4" height="3.4" rx="0.5" fill="#78350f" stroke="#fde68a" strokeWidth="0.7" />
  </svg>
);

export const CurrencyIcon: React.FC<{ faction: 'NguThu' | 'CoSu'; className?: string }> = ({
  faction,
  className = 'w-4 h-4',
}) => (faction === 'NguThu' ? <LinhThachIcon className={className} /> : <NguyenThachIcon className={className} />);
