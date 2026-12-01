import React from 'react';
import { FiveElement, FIVE_ELEMENT_META } from '../data/combatSkills';

interface AnimatedUnitSpriteProps {
  name: string;
  artSrc: string;
  artFilter?: string;
  element: FiveElement;
  size?: 'sm' | 'md' | 'lg';
  state?: 'idle' | 'attack' | 'hit' | 'dead';
  isBoss?: boolean;
  hasShield?: boolean;
  isFrozen?: boolean;
  isStunned?: boolean;
  flipX?: boolean;
  evolutionStage?: 0 | 1 | 2;
}

function getArchetype(name: string): 'winged' | 'dragon' | 'fox' | 'cicada' | 'crystal' | 'beast' {
  const lower = name.toLowerCase();
  if (lower.includes('chu tước') || lower.includes('đại bằng') || lower.includes('loan')) return 'winged';
  if (lower.includes('long') || lower.includes('giao') || lower.includes('xà')) return 'dragon';
  if (lower.includes('hồ') || lower.includes('lang')) return 'fox';
  if (lower.includes('thiền') || lower.includes('điệp') || lower.includes('cổ')) return 'cicada';
  if (lower.includes('băng') || lower.includes('huyền quy') || lower.includes('cốt') || lower.includes('nguyệt')) return 'crystal';
  return 'beast';
}

export const AnimatedUnitSprite: React.FC<AnimatedUnitSpriteProps> = ({
  name,
  artSrc,
  artFilter,
  element,
  size = 'md',
  state = 'idle',
  isBoss = false,
  hasShield = false,
  isFrozen = false,
  isStunned = false,
  flipX = false,
  evolutionStage = 0,
}) => {
  const archetype = getArchetype(name);
  const elMeta = FIVE_ELEMENT_META[element];

  const dim =
    size === 'lg'
      ? isBoss
        ? 'w-28 h-28'
        : 'w-24 h-24'
      : size === 'sm'
      ? 'w-16 h-16'
      : isBoss
      ? 'w-24 h-24'
      : 'w-20 h-20';

  const auraColor =
    element === 'Hoa'
      ? '#f97316'
      : element === 'Thuy'
      ? '#38bdf8'
      : element === 'Moc'
      ? '#34d399'
      : element === 'Tho'
      ? '#eab308'
      : '#fbbf24';

  return (
    <div
      className={`relative flex items-center justify-center select-none ${dim} ${
        state === 'dead'
          ? 'opacity-25 grayscale scale-75'
          : state === 'hit'
          ? 'animate-hit-recoil'
          : 'animate-unit-idle'
      }`}
      style={{ transform: flipX ? 'scaleX(-1)' : undefined }}
    >
      {/* Animated Archetype Back-Effects (Wings / Dragon Aura / Fox Tails / Cicada Wings) */}
      {state !== 'dead' && (
        <svg
          viewBox="0 0 120 120"
          className="absolute -inset-4 w-[calc(100%+2rem)] h-[calc(100%+2rem)] pointer-events-none"
        >
          {/* Winged Phoenix / Roc Flapping Wings */}
          {(archetype === 'winged' || archetype === 'cicada') && (
            <g className="animate-unit-wing">
              <path
                d="M42 58 C12 24, 2 44, 16 74 C24 84, 36 80, 44 68 Z"
                fill={auraColor}
                fillOpacity="0.38"
                stroke={auraColor}
                strokeWidth="1.6"
              />
              <path
                d="M78 58 C108 24, 118 44, 104 74 C96 84, 84 80, 76 68 Z"
                fill={auraColor}
                fillOpacity="0.38"
                stroke={auraColor}
                strokeWidth="1.6"
              />
            </g>
          )}

          {/* Fox Swaying Spirit Tails */}
          {archetype === 'fox' && (
            <g className="animate-unit-tail">
              <path
                d="M35 86 C8 74, 6 42, 26 28 C22 48, 30 66, 44 76 Z"
                fill={auraColor}
                fillOpacity="0.4"
                stroke="#fef08a"
                strokeWidth="1.3"
              />
              <path
                d="M85 86 C112 74, 114 42, 94 28 C98 48, 90 66, 76 76 Z"
                fill={auraColor}
                fillOpacity="0.4"
                stroke="#fef08a"
                strokeWidth="1.3"
              />
            </g>
          )}

          {/* Dragon / Crystal Orbiting Spirit Halo */}
          {(archetype === 'dragon' || archetype === 'crystal' || archetype === 'beast') && (
            <g className="animate-spin" style={{ transformOrigin: '60px 60px', animationDuration: '12s' }}>
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke={auraColor}
                strokeWidth="1.4"
                strokeDasharray="10 14"
                opacity="0.6"
              />
              <circle cx="60" cy="10" r="3.5" fill="#fef08a" />
              <circle cx="60" cy="110" r="3.5" fill={auraColor} />
            </g>
          )}
        </svg>
      )}

      {/* Main Standing Creature Medallion */}
      <div
        className={`relative w-full h-full rounded-2xl overflow-hidden border-2 bg-black shadow-2xl ${
          isFrozen
            ? 'border-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.8)]'
            : evolutionStage === 2
            ? 'border-yellow-300 ring-2 ring-amber-400/80 shadow-[0_0_32px_rgba(253,224,71,0.85)]'
            : evolutionStage === 1
            ? 'border-purple-400 ring-2 ring-purple-500/70 shadow-[0_0_24px_rgba(192,132,252,0.75)]'
            : isBoss
            ? 'border-rose-400 shadow-[0_0_26px_rgba(244,63,94,0.5)]'
            : 'border-amber-300/80 shadow-[0_6px_20px_rgba(0,0,0,0.75)]'
        }`}
      >
        {evolutionStage > 0 && (
          <span
            className={`absolute bottom-1 right-1 z-30 px-1.5 py-0.2 rounded text-[8px] font-black shadow ${
              evolutionStage === 2
                ? 'bg-gradient-to-r from-amber-400 to-yellow-200 text-slate-950'
                : 'bg-purple-600/95 text-white'
            }`}
            style={{ transform: flipX ? 'scaleX(-1)' : undefined }}
          >
            {evolutionStage === 2 ? '👑 B3' : '★ B2'}
          </span>
        )}
        <img
          src={artSrc}
          alt={name}
          className="w-full h-full object-cover"
          style={{ filter: isFrozen ? 'hue-rotate(155deg) saturate(1.4) brightness(1.15)' : artFilter }}
        />

        {/* Element Corner Emblem */}
        <span
          className={`absolute top-1 left-1 px-1 py-0.5 rounded-md border text-[9px] font-black leading-none shadow ${elMeta.badgeClass}`}
          style={{ transform: flipX ? 'scaleX(-1)' : undefined }}
          title={`Hệ ${elMeta.label}`}
        >
          {elMeta.icon}
        </span>

        {/* Frozen Overlay */}
        {isFrozen && state !== 'dead' && (
          <div className="absolute inset-0 bg-cyan-400/30 border-2 border-white/60 flex items-center justify-center">
            <span className="text-xl drop-shadow">❄️</span>
          </div>
        )}

        {/* Stunned Overlay */}
        {isStunned && !isFrozen && state !== 'dead' && (
          <div className="absolute top-1 right-1 px-1 rounded bg-amber-500/90 text-slate-950 text-[9px] font-black animate-bounce">
            💫
          </div>
        )}
      </div>

      {/* Shield Bubble */}
      {hasShield && state !== 'dead' && (
        <div className="absolute -inset-1.5 rounded-2xl border-2 border-cyan-300/85 bg-cyan-400/10 animate-pulse pointer-events-none" />
      )}
    </div>
  );
};
