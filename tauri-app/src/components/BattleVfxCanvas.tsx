import React, { useEffect, useRef } from 'react';
import { VfxTheme } from '../data/combatSkills';

export type VfxStyle =
  | 'fire_phoenix'
  | 'thunder_dragon'
  | 'golden_slash'
  | 'ice_spear'
  | 'moon_time'
  | 'poison_blood'
  | 'meteor_earth'
  | 'petal_lotus'
  | 'shadow_void'
  | 'wind_tornado'
  | 'fate_strings'
  | 'chaos_eclipse'
  | 'samsara_wheel'
  | 'ancestral_dragon'
  | 'nirvana_supernova'
  | 'baize_bagua';

export interface VfxBurstEvent {
  id: string;
  style: VfxStyle;
  tier: 'basic' | 'skill' | 'ult' | 'combo';
  attackMode?: 'melee' | 'ranged' | 'support';
  fromX: number; // 0..100 (% of arena width)
  fromY: number; // 0..100 (% of arena height)
  toX: number;
  toY: number;
}

export function resolveUnitVfxStyle(unitName: string, theme: VfxTheme): VfxStyle {
  const lower = unitName.toLowerCase();
  // 3 Phong cách tấn công ĐỘC QUYỀN cho Cổ Trùng UR Chí Tôn
  if (lower.includes('túc mệnh')) return 'fate_strings';
  if (lower.includes('hỗn độn') && !lower.includes('bạch trạch')) return 'chaos_eclipse';
  if (lower.includes('đế hoàng')) return 'chaos_eclipse';
  if (lower.includes('luân hồi') || lower.includes('vĩnh hằng')) return 'samsara_wheel';
  // 3 Phong cách tấn công ĐỘC QUYỀN cho Linh Thú UR Chí Tôn
  if (lower.includes('tổ long')) return 'ancestral_dragon';
  if (lower.includes('phượng hoàng') || lower.includes('bất tử')) return 'nirvana_supernova';
  if (lower.includes('bạch trạch')) return 'baize_bagua';

  if (lower.includes('xuân thu') || lower.includes('nguyệt') || lower.includes('thời') || theme === 'time') {
    return 'moon_time';
  }
  if (lower.includes('ám ảnh') || lower.includes('u minh') || lower.includes('lang') || lower.includes('hư không')) {
    return 'shadow_void';
  }
  if (lower.includes('lộc') || lower.includes('thanh liên') || lower.includes('hoa ngọc') || lower.includes('điệp')) {
    return 'petal_lotus';
  }
  if (lower.includes('hùng') || lower.includes('thiết bì') || lower.includes('bạch cốt') || lower.includes('đồng cốt')) {
    return 'meteor_earth';
  }
  if (lower.includes('đại bằng') || lower.includes('kim sí') || lower.includes('lôi miêu')) {
    return 'wind_tornado';
  }
  if (lower.includes('độc') || lower.includes('huyết') || lower.includes('xà') || theme === 'blood') {
    return 'poison_blood';
  }
  if (lower.includes('chu tước') || lower.includes('hỏa') || lower.includes('kỳ lân') || lower.includes('xích giao') || theme === 'fire') {
    return 'fire_phoenix';
  }
  if (lower.includes('thanh long') || lower.includes('lôi') || theme === 'lightning') {
    return 'thunder_dragon';
  }
  if (lower.includes('băng') || lower.includes('huyền quy') || lower.includes('thủy') || theme === 'ice') {
    return 'ice_spear';
  }
  return 'golden_slash';
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity?: number;
  returnToX?: number;
  returnToY?: number;
}

interface ActiveAnim {
  ev: VfxBurstEvent;
  startTime: number;
  duration: number;
  particles: Particle[];
  seed: number;
}

interface BattleVfxCanvasProps {
  events: VfxBurstEvent[];
}

export const BattleVfxCanvas: React.FC<BattleVfxCanvasProps> = ({ events }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animsRef = useRef<ActiveAnim[]>([]);
  const seenIdsRef = useRef<Set<string>>(new Set());

  // Nạp các sự kiện VFX mới vào hàng đợi 60fps
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = canvas.width || 1280;
    const H = canvas.height || 640;

    for (const ev of events) {
      if (seenIdsRef.current.has(ev.id)) continue;
      seenIdsRef.current.add(ev.id);

      const isGrand = ev.tier === 'ult' || ev.tier === 'combo';
      const duration = ev.tier === 'combo' ? 1150 : ev.tier === 'ult' ? 980 : ev.tier === 'skill' ? 760 : 580;
      const fx = (ev.fromX / 100) * W;
      const fy = (ev.fromY / 100) * H;
      const tx = (ev.toX / 100) * W;
      const ty = (ev.toY / 100) * H;

      const count = isGrand ? 65 : ev.tier === 'skill' ? 38 : 22;
      const particles: Particle[] = [];

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (isGrand ? 2.5 : 1.6) + Math.random() * (isGrand ? 6.5 : 4.2);

        if (ev.style === 'fire_phoenix') {
          particles.push({
            x: tx + (Math.random() - 0.5) * 60,
            y: ty + (Math.random() - 0.5) * 40,
            vx: (Math.random() - 0.5) * 3.8,
            vy: -2.2 - Math.random() * 5.2,
            size: 3 + Math.random() * (isGrand ? 9 : 6),
            color: i % 3 === 0 ? '#fef08a' : i % 2 === 0 ? '#fb923c' : '#ef4444',
            alpha: 1,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.45,
            gravity: -0.05,
          });
        } else if (ev.style === 'thunder_dragon') {
          particles.push({
            x: tx + (Math.random() - 0.5) * 35,
            y: ty + (Math.random() - 0.5) * 35,
            vx: Math.cos(angle) * speed * 1.35,
            vy: Math.sin(angle) * speed * 1.35,
            size: 2 + Math.random() * 5,
            color: i % 2 === 0 ? '#e0f2fe' : '#38bdf8',
            alpha: 1,
            life: 0,
            maxLife: 0.4 + Math.random() * 0.4,
          });
        } else if (ev.style === 'ice_spear') {
          particles.push({
            x: tx + (Math.random() - 0.5) * 70,
            y: ty + (Math.random() - 0.5) * 40,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 1.5,
            size: 3 + Math.random() * 7,
            color: i % 2 === 0 ? '#ecfeff' : '#22d3ee',
            alpha: 1,
            life: 0,
            maxLife: 0.6 + Math.random() * 0.35,
            gravity: 0.12,
          });
        } else if (ev.style === 'moon_time') {
          particles.push({
            x: tx + Math.cos(angle) * (35 + Math.random() * 55),
            y: ty + Math.sin(angle) * (35 + Math.random() * 55),
            vx: -Math.sin(angle) * 2.8,
            vy: Math.cos(angle) * 2.8,
            size: 2.5 + Math.random() * 6,
            color: i % 2 === 0 ? '#f5d0fe' : '#fde047',
            alpha: 1,
            life: 0,
            maxLife: 0.65 + Math.random() * 0.35,
          });
        } else if (ev.style === 'poison_blood') {
          const isOrbBack = i % 3 === 0;
          particles.push({
            x: tx + (Math.random() - 0.5) * 50,
            y: ty + (Math.random() - 0.5) * 50,
            vx: Math.cos(angle) * speed * 0.8,
            vy: Math.sin(angle) * speed * 0.8 - 1,
            size: 3.5 + Math.random() * 7,
            color: isOrbBack ? '#fb7185' : i % 2 === 0 ? '#c084fc' : '#4ade80',
            alpha: 1,
            life: 0,
            maxLife: 0.7 + Math.random() * 0.3,
            returnToX: isOrbBack ? fx : undefined,
            returnToY: isOrbBack ? fy : undefined,
          });
        } else {
          // golden_slash
          particles.push({
            x: tx + (Math.random() - 0.5) * 40,
            y: ty + (Math.random() - 0.5) * 40,
            vx: Math.cos(angle) * speed * 1.25,
            vy: Math.sin(angle) * speed * 1.25,
            size: 2.5 + Math.random() * 6,
            color: i % 2 === 0 ? '#fef08a' : '#f59e0b',
            alpha: 1,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.4,
          });
        }
      }

      animsRef.current.push({
        ev,
        startTime: performance.now(),
        duration,
        particles,
        seed: Math.random() * 100,
      });
    }
  }, [events]);

  // Vòng lặp vẽ Canvas 60fps
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth || 1280;
      canvas.height = parent.clientHeight || 640;
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;

    const drawLightningBolt = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      color: string,
      width: number,
      jitter: number
    ) => {
      const steps = 9;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const mx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
        const my = y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter * 0.4;
        ctx.lineTo(mx, my);
      }
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    };

    const drawSlashArc = (
      cx: number,
      cy: number,
      radius: number,
      rot: number,
      progress: number,
      color: string,
      thick: number
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(1.6, 0.45);
      const startA = -Math.PI * 0.85;
      const endA = startA + Math.PI * 1.7 * Math.min(1, progress * 1.8);
      ctx.beginPath();
      ctx.arc(0, 0, radius, startA, endA);
      ctx.strokeStyle = color;
      ctx.lineWidth = thick * (1 - progress * 0.65);
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    };

    const render = (now: number) => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      animsRef.current = animsRef.current.filter((a) => now - a.startTime < a.duration);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      for (const anim of animsRef.current) {
        const p = Math.min(1, (now - anim.startTime) / anim.duration);
        const fade = p < 0.7 ? 1 : (1 - p) / 0.3;
        const { ev } = anim;
        const isGrand = ev.tier === 'ult' || ev.tier === 'combo';
        const scale = isGrand ? 1.45 : ev.tier === 'skill' ? 1.15 : 0.85;

        const fx = (ev.fromX / 100) * W;
        const fy = (ev.fromY / 100) * H;
        const tx = (ev.toX / 100) * W;
        const ty = (ev.toY / 100) * H;

        // 0. HIỆU ỨNG ĐÁNH XA (VIỄN KÍCH / HỖ TRỢ): Pháp trận tụ linh + đạn đạo / linh phù bay tới mục tiêu
        if (ev.attackMode === 'ranged' || ev.attackMode === 'support') {
          const isSupport = ev.attackMode === 'support';
          const projPalette = isSupport
            ? { core: '220, 252, 231', glow: '52, 211, 153', accent: '253, 224, 71' }
            : ev.style === 'fire_phoenix' || ev.style === 'nirvana_supernova'
            ? { core: '254, 240, 138', glow: '249, 115, 22', accent: '239, 68, 68' }
            : ev.style === 'ice_spear'
            ? { core: '236, 254, 255', glow: '34, 211, 238', accent: '56, 189, 248' }
            : ev.style === 'thunder_dragon' || ev.style === 'ancestral_dragon'
            ? { core: '224, 242, 254', glow: '56, 189, 248', accent: '250, 204, 21' }
            : ev.style === 'poison_blood' || ev.style === 'shadow_void'
            ? { core: '245, 208, 254', glow: '192, 132, 252', accent: '244, 63, 94' }
            : ev.style === 'fate_strings' || ev.style === 'samsara_wheel'
            ? { core: '254, 249, 195', glow: '250, 204, 21', accent: '244, 63, 94' }
            : { core: '243, 232, 255', glow: '167, 139, 250', accent: '56, 189, 248' };

          // Pháp trận tụ khí tại chân / trước mặt đơn vị đánh xa
          if (p < 0.62) {
            const castFade = p < 0.4 ? 1 : (0.62 - p) / 0.22;
            const castR = (isSupport ? 34 : 38) * scale * (0.7 + Math.min(0.5, p * 1.4));
            ctx.save();
            ctx.translate(fx, fy);
            ctx.rotate(p * (isSupport ? 3.2 : -4.5));
            ctx.beginPath();
            ctx.arc(0, 0, castR, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${projPalette.glow}, ${0.85 * castFade})`;
            ctx.lineWidth = 2.6;
            ctx.setLineDash([8, 6]);
            ctx.stroke();
            ctx.setLineDash([]);

            // Khung bát giác / phù chú xoay ngược
            ctx.rotate(-p * 6);
            const sides = isSupport ? 6 : 4;
            ctx.beginPath();
            for (let sIdx = 0; sIdx <= sides; sIdx++) {
              const a = (sIdx / sides) * Math.PI * 2;
              const rx = Math.cos(a) * castR * 0.72;
              const ry = Math.sin(a) * castR * 0.72;
              if (sIdx === 0) ctx.moveTo(rx, ry);
              else ctx.lineTo(rx, ry);
            }
            ctx.strokeStyle = `rgba(${projPalette.accent}, ${0.75 * castFade})`;
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.restore();
          }

          // Đạn đạo bay từ (fx, fy) -> (tx, ty)
          const flightWindow = isSupport ? 0.56 : 0.45;
          if (p <= flightWindow + 0.08) {
            const tFlight = Math.min(1, p / flightWindow);
            const easeFlight = 1 - Math.pow(1 - tFlight, 2);
            const dx = tx - fx;
            const dy = ty - fy;
            const dist = Math.hypot(dx, dy) || 1;
            const nx = -dy / dist;
            const ny = dx / dist;
            const boltOffsets = isSupport
              ? [0]
              : isGrand || ev.tier === 'skill'
              ? [-22 * scale, 0, 22 * scale]
              : [0];

            boltOffsets.forEach((arcAmp, bIdx) => {
              const curveFactor = isSupport ? -48 * Math.sin(easeFlight * Math.PI) : arcAmp * Math.sin(easeFlight * Math.PI);
              const px = fx + dx * easeFlight + nx * curveFactor;
              const py = fy + dy * easeFlight + ny * curveFactor;

              const tailFlight = Math.max(0, easeFlight - 0.24);
              const tailCurve = isSupport ? -48 * Math.sin(tailFlight * Math.PI) : arcAmp * Math.sin(tailFlight * Math.PI);
              const tailX = fx + dx * tailFlight + nx * tailCurve;
              const tailY = fy + dy * tailFlight + ny * tailCurve;

              // Vệt sáng đuôi tên / linh phù
              const beamGrad = ctx.createLinearGradient(tailX, tailY, px, py);
              beamGrad.addColorStop(0, `rgba(${projPalette.glow}, 0)`);
              beamGrad.addColorStop(0.55, `rgba(${projPalette.glow}, ${0.78 * fade})`);
              beamGrad.addColorStop(1, `rgba(${projPalette.core}, ${0.98 * fade})`);
              ctx.beginPath();
              ctx.moveTo(tailX, tailY);
              ctx.lineTo(px, py);
              ctx.strokeStyle = beamGrad;
              ctx.lineWidth = (isGrand ? 11 : ev.tier === 'skill' ? 8 : 6) * (bIdx === 1 || boltOffsets.length === 1 ? 1 : 0.72);
              ctx.lineCap = 'round';
              ctx.stroke();

              // Đầu phi kiếm / linh châu rực sáng
              const headAngle = Math.atan2(py - tailY, px - tailX);
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate(headAngle);
              const headGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 18 * scale);
              headGlow.addColorStop(0, `rgba(${projPalette.core}, ${fade})`);
              headGlow.addColorStop(0.45, `rgba(${projPalette.glow}, ${0.72 * fade})`);
              headGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
              ctx.fillStyle = headGlow;
              ctx.beginPath();
              ctx.arc(0, 0, 18 * scale, 0, Math.PI * 2);
              ctx.fill();

              if (!isSupport) {
                // Mũi phi kiếm / linh tiễn nhọn lao tới mục tiêu
                ctx.beginPath();
                ctx.moveTo(16 * scale, 0);
                ctx.lineTo(-8 * scale, -4.5 * scale);
                ctx.lineTo(-4 * scale, 0);
                ctx.lineTo(-8 * scale, 4.5 * scale);
                ctx.closePath();
                ctx.fillStyle = `rgba(${projPalette.core}, ${0.98 * fade})`;
                ctx.fill();
              } else {
                // Ngọc phù xoay tròn cho Hỗ Trợ
                ctx.beginPath();
                ctx.arc(0, 0, 7.5 * scale, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${projPalette.core}, ${0.95 * fade})`;
                ctx.fill();
              }
              ctx.restore();
            });
          }
        }

        // 1. HIỆU ỨNG ĐỘC QUYỀN THEO HỆ SSR
        if (ev.style === 'fire_phoenix') {
          // Cánh Phượng Hoàng lửa & cột lửa Niết Bàn
          const r = (45 + p * 125) * scale;
          const grad = ctx.createRadialGradient(tx, ty, 5, tx, ty, r);
          grad.addColorStop(0, `rgba(254, 240, 138, ${0.85 * fade})`);
          grad.addColorStop(0.45, `rgba(249, 115, 22, ${0.65 * fade})`);
          grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(tx, ty, r, 0, Math.PI * 2);
          ctx.fill();

          // Cột lửa bốc thẳng lên trời khi dùng Skill / Ulti
          if (isGrand || ev.tier === 'skill') {
            const colW = (48 + Math.sin(p * 18) * 14) * scale;
            const colGrad = ctx.createLinearGradient(tx, ty + 40, tx, ty - 260 * scale);
            colGrad.addColorStop(0, `rgba(254, 240, 138, ${0.8 * fade})`);
            colGrad.addColorStop(0.5, `rgba(239, 68, 68, ${0.55 * fade})`);
            colGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
            ctx.fillStyle = colGrad;
            ctx.fillRect(tx - colW / 2, ty - 260 * scale * Math.min(1, p * 2.5), colW, 280 * scale);
          }

          // Hai cánh lửa quét qua
          drawSlashArc(tx, ty, 78 * scale, -0.5, p, `rgba(251, 146, 60, ${0.9 * fade})`, 14 * scale);
          drawSlashArc(tx, ty, 78 * scale, 0.5, p, `rgba(254, 240, 138, ${0.85 * fade})`, 8 * scale);
        } else if (ev.style === 'thunder_dragon') {
          // Cột Thiên Lôi giáng từ đỉnh trời xuống mục tiêu
          if (p < 0.72) {
            drawLightningBolt(tx + (Math.random() - 0.5) * 40, 0, tx, ty, `rgba(56, 189, 248, ${0.65 * fade})`, 18 * scale, 48);
            drawLightningBolt(tx, 0, tx, ty, `rgba(255, 255, 255, ${0.95 * fade})`, 5 * scale, 34);
            if (isGrand) {
              drawLightningBolt(fx, fy, tx, ty, `rgba(250, 204, 21, ${0.8 * fade})`, 7, 30);
            }
          }
          // Vòng điện giật quanh mục tiêu
          ctx.beginPath();
          ctx.arc(tx, ty, (30 + p * 110) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(125, 211, 252, ${0.85 * fade})`;
          ctx.lineWidth = 4 * scale * fade;
          ctx.stroke();
        } else if (ev.style === 'golden_slash') {
          // 3–5 Vết chém chữ X Canh Kim sắc lẹm
          const angles = isGrand ? [-0.7, 0.7, -0.15, 1.35, -1.35] : [-0.65, 0.65, 0.05];
          angles.forEach((ang, idx) => {
            const subP = Math.max(0, Math.min(1, (p - idx * 0.07) * 1.45));
            if (subP > 0) {
              drawSlashArc(tx, ty, (70 + idx * 12) * scale, ang, subP, `rgba(251, 191, 36, ${0.85 * fade})`, 13 * scale);
              drawSlashArc(tx, ty, (70 + idx * 12) * scale, ang, subP, `rgba(255, 255, 255, ${0.95 * fade})`, 4.5 * scale);
            }
          });
          // Sóng xung kích vàng
          ctx.beginPath();
          ctx.arc(tx, ty, (25 + p * 120) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(253, 224, 71, ${0.7 * fade})`;
          ctx.lineWidth = 5 * fade;
          ctx.stroke();
        } else if (ev.style === 'ice_spear') {
          // Pháp trận băng dưới chân + 3 mũi giáo băng đâm trồi từ dưới đất lên
          ctx.save();
          ctx.translate(tx, ty + 20);
          ctx.scale(1, 0.42);
          ctx.beginPath();
          ctx.arc(0, 0, (70 + p * 45) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(34, 211, 238, ${0.85 * fade})`;
          ctx.lineWidth = 5;
          ctx.stroke();
          ctx.restore();

          const spikeGrowth = Math.min(1, p * 3.2);
          [-38, 0, 38].forEach((ox, idx) => {
            const h = (idx === 1 ? 155 : 115) * scale * spikeGrowth;
            const w = (idx === 1 ? 26 : 19) * scale;
            ctx.beginPath();
            ctx.moveTo(tx + ox - w / 2, ty + 32);
            ctx.lineTo(tx + ox, ty + 32 - h);
            ctx.lineTo(tx + ox + w / 2, ty + 32);
            ctx.closePath();
            ctx.fillStyle = `rgba(103, 232, 249, ${0.72 * fade})`;
            ctx.fill();
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * fade})`;
            ctx.lineWidth = 2;
            ctx.stroke();
          });
        } else if (ev.style === 'moon_time') {
          // Pháp trận Đồng Hồ Thời Gian xoay ngược + Nguyệt Nhận lưỡi liềm khổng lồ
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(-p * Math.PI * 2.4);
          const dialR = (68 + p * 30) * scale;
          ctx.beginPath();
          ctx.arc(0, 0, dialR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(216, 180, 254, ${0.85 * fade})`;
          ctx.lineWidth = 4;
          ctx.stroke();

          // 12 vạch cổ ngữ thời gian
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (dialR - 10), Math.sin(a) * (dialR - 10));
            ctx.lineTo(Math.cos(a) * dialR, Math.sin(a) * dialR);
            ctx.strokeStyle = `rgba(253, 224, 71, ${0.9 * fade})`;
            ctx.lineWidth = 2.5;
            ctx.stroke();
          }
          // Kim đồng hồ quay ngược
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -dialR * 0.75);
          ctx.moveTo(0, 0);
          ctx.lineTo(dialR * 0.45, 0);
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.95 * fade})`;
          ctx.lineWidth = 3.5;
          ctx.stroke();
          ctx.restore();

          // Lưỡi liềm Nguyệt Nhận chém ngang
          drawSlashArc(tx, ty, 95 * scale, -0.35, p, `rgba(232, 121, 249, ${0.95 * fade})`, 16 * scale);
          drawSlashArc(tx, ty, 95 * scale, -0.35, p, `rgba(255, 255, 255, ${0.95 * fade})`, 5 * scale);
        } else if (ev.style === 'poison_blood') {
          // Lốc xoáy Độc Vụ + Huyết Ảnh
          for (let ring = 0; ring < 3; ring++) {
            ctx.save();
            ctx.translate(tx, ty);
            ctx.rotate(p * 6 + ring * 2.1);
            ctx.beginPath();
            ctx.arc(0, 0, (35 + ring * 26 + p * 35) * scale, 0, Math.PI * 1.4);
            ctx.strokeStyle =
              ring % 2 === 0
                ? `rgba(192, 132, 252, ${0.85 * fade})`
                : `rgba(74, 222, 128, ${0.8 * fade})`;
            ctx.lineWidth = 7 * scale * fade;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }
        } else if (ev.style === 'meteor_earth') {
          // Thiên Thạch Phá Sơn — địa chấn & vòng xung kích đất đá vỡ vụn
          ctx.save();
          ctx.translate(tx, ty + 18);
          ctx.scale(1, 0.45);
          ctx.beginPath();
          ctx.arc(0, 0, (40 + p * 115) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(245, 158, 11, ${0.9 * fade})`;
          ctx.lineWidth = 9 * fade;
          ctx.stroke();
          ctx.restore();

          // 6 đường nứt địa chấn tỏa ra
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + 0.3;
            const len = (50 + p * 85) * scale;
            ctx.beginPath();
            ctx.moveTo(tx, ty + 12);
            ctx.lineTo(tx + Math.cos(a) * len, ty + 12 + Math.sin(a) * len * 0.5);
            ctx.strokeStyle = `rgba(251, 191, 36, ${0.85 * fade})`;
            ctx.lineWidth = 4 * fade;
            ctx.stroke();
          }
        } else if (ev.style === 'petal_lotus') {
          // Thanh Liên Bách Hoa — đài sen phát sáng & 8 cánh hoa xoay bung nở
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(p * 2.5);
          const petalR = (30 + p * 68) * scale;
          for (let k = 0; k < 8; k++) {
            ctx.save();
            ctx.rotate((k / 8) * Math.PI * 2);
            ctx.beginPath();
            ctx.ellipse(petalR * 0.65, 0, petalR * 0.45, petalR * 0.18, 0, 0, Math.PI * 2);
            ctx.fillStyle = k % 2 === 0 ? `rgba(52, 211, 153, ${0.55 * fade})` : `rgba(244, 114, 182, ${0.55 * fade})`;
            ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        } else if (ev.style === 'shadow_void') {
          // Hư Không Ám Ảnh — vết nứt không gian tím đen + song nhận ám sát
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(-0.4);
          ctx.beginPath();
          ctx.ellipse(0, 0, (16 + p * 22) * scale, (75 + p * 45) * scale, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(126, 34, 206, ${0.65 * fade})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(232, 121, 249, ${0.95 * fade})`;
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
          drawSlashArc(tx, ty, 85 * scale, -0.8, p, `rgba(192, 132, 252, ${0.95 * fade})`, 12 * scale);
          drawSlashArc(tx, ty, 85 * scale, 0.8, p, `rgba(255, 255, 255, ${0.9 * fade})`, 4 * scale);
        } else if (ev.style === 'wind_tornado') {
          // Cuồng Phong Đại Bằng — lốc xoáy phong nhận vàng-lục bốc lên trời
          for (let layer = 0; layer < 5; layer++) {
            const ly = ty + 35 - layer * 32 * scale;
            const rw = (28 + layer * 16 + Math.sin(p * 16 + layer) * 8) * scale;
            ctx.save();
            ctx.translate(tx, ly);
            ctx.scale(1, 0.35);
            ctx.beginPath();
            ctx.arc(0, 0, rw, p * 8 + layer, p * 8 + layer + Math.PI * 1.45);
            ctx.strokeStyle =
              layer % 2 === 0
                ? `rgba(253, 224, 71, ${0.85 * fade})`
                : `rgba(56, 189, 248, ${0.8 * fade})`;
            ctx.lineWidth = 7 * fade;
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.restore();
          }
        } else if (ev.style === 'fate_strings') {
          // UR ĐỘC QUYỀN: Túc Mệnh Tiên Cổ — Mạng Lưới Tơ Đỏ Thiên Mệnh trói sân + Đường Cắt Nhân Quả X-Cross
          const anchorPts = [
            [0, 0],
            [W, 0],
            [0, H],
            [W, H],
            [W * 0.5, 0],
            [W * 0.5, H],
            [fx, fy],
            [tx, 0],
          ];
          // 8 sợi tơ đỏ huyết kim giăng khắp chiến trường hội tụ về mục tiêu
          for (let k = 0; k < anchorPts.length; k++) {
            const [ax, ay] = anchorPts[k];
            const taut = Math.min(1, p * 2.2);
            const mx = ax + (tx - ax) * taut;
            const my = ay + (ty - ay) * taut;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(mx, my);
            ctx.strokeStyle =
              k % 2 === 0
                ? `rgba(239, 68, 68, ${0.85 * fade})`
                : `rgba(253, 224, 71, ${0.72 * fade})`;
            ctx.lineWidth = (isGrand ? 3.5 : 2.2) * fade;
            ctx.stroke();
          }
          // Trận pháp Túc Mệnh xoay tròn + đường cắt X-Cross huyết sắc
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(p * 3.8);
          ctx.beginPath();
          ctx.arc(0, 0, (48 + p * 68) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(248, 113, 113, ${0.9 * fade})`;
          ctx.lineWidth = 4 * fade;
          ctx.setLineDash([12, 8]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();

          if (p > 0.25) {
            const sp = (p - 0.25) / 0.75;
            drawSlashArc(tx, ty, 115 * scale, -0.78, sp, `rgba(220, 38, 38, ${0.98 * fade})`, 16 * scale);
            drawSlashArc(tx, ty, 115 * scale, 0.78, sp, `rgba(254, 240, 138, ${0.95 * fade})`, 8 * scale);
          }
        } else if (ev.style === 'chaos_eclipse') {
          // UR ĐỘC QUYỀN: Hỗn Độn Đế Hoàng Cổ — Hắc Động Hỗn Độn + Vòng Đạo Ngân Đỏ + Siêu Tân Tinh
          const coreR = (26 + Math.sin(p * Math.PI) * 52) * scale;
          // Quầng nhật thực đỏ rực bên ngoài
          const grad = ctx.createRadialGradient(tx, ty, coreR * 0.4, tx, ty, coreR * 2.7);
          grad.addColorStop(0, `rgba(10, 5, 16, ${0.95 * fade})`);
          grad.addColorStop(0.42, `rgba(185, 28, 28, ${0.85 * fade})`);
          grad.addColorStop(0.7, `rgba(251, 146, 60, ${0.55 * fade})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(tx, ty, coreR * 2.7, 0, Math.PI * 2);
          ctx.fill();

          // Lõi Hắc Động đen tuyệt đối
          ctx.beginPath();
          ctx.arc(tx, ty, coreR * 0.78, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(5, 3, 10, ${0.95 * fade})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(254, 202, 202, ${0.95 * fade})`;
          ctx.lineWidth = 3.5 * fade;
          ctx.stroke();

          // 3 vòng Đạo Ngân Hỗn Độn nghiêng 3D xoay quanh Hắc Động
          for (let ring = 0; ring < 3; ring++) {
            ctx.save();
            ctx.translate(tx, ty);
            ctx.rotate(ring * 1.05 + p * (ring % 2 === 0 ? 5 : -4.5));
            ctx.scale(1, 0.36);
            ctx.beginPath();
            ctx.arc(0, 0, (68 + ring * 26 + p * 34) * scale, 0, Math.PI * 2);
            ctx.strokeStyle =
              ring === 0
                ? `rgba(239, 68, 68, ${0.92 * fade})`
                : ring === 1
                ? `rgba(251, 191, 36, ${0.85 * fade})`
                : `rgba(168, 85, 247, ${0.78 * fade})`;
            ctx.lineWidth = 5 * fade;
            ctx.stroke();
            ctx.restore();
          }
        } else if (ev.style === 'samsara_wheel') {
          // UR ĐỘC QUYỀN: Vĩnh Hằng Luân Hồi Cổ — Bánh Xe Lục Đạo Luân Hồi Đa Sắc + 6 Tia Quang Âm
          const wheelR = (68 + p * 52) * scale;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(p * 3.2);

          // Vòng ngoài Bánh Xe Luân Hồi
          ctx.beginPath();
          ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.92 * fade})`;
          ctx.lineWidth = 6 * fade;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, wheelR * 0.68, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(253, 224, 71, ${0.85 * fade})`;
          ctx.lineWidth = 3 * fade;
          ctx.stroke();

          // 6 Nan Hoa Lục Đạo đa sắc (Hồng - Vàng - Lục - Lam - Tím - Đỏ)
          const spokeColors = [
            `rgba(239, 68, 68, ${0.9 * fade})`,
            `rgba(251, 191, 36, ${0.9 * fade})`,
            `rgba(52, 211, 153, ${0.9 * fade})`,
            `rgba(56, 189, 248, ${0.9 * fade})`,
            `rgba(192, 132, 252, ${0.9 * fade})`,
            `rgba(244, 114, 182, ${0.9 * fade})`,
          ];
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const ex = Math.cos(a) * wheelR;
            const ey = Math.sin(a) * wheelR;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(ex, ey);
            ctx.strokeStyle = spokeColors[k];
            ctx.lineWidth = 4.5 * fade;
            ctx.stroke();

            // Bảo châu Lục Đạo ở đầu mỗi nan hoa
            ctx.beginPath();
            ctx.arc(ex, ey, 8 * scale * fade, 0, Math.PI * 2);
            ctx.fillStyle = spokeColors[k];
            ctx.fill();
          }
          ctx.restore();

          // Sóng thời gian lan tỏa từ tâm
          ctx.beginPath();
          ctx.arc(tx, ty, (25 + p * 145) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${0.75 * fade})`;
          ctx.lineWidth = 3 * fade;
          ctx.stroke();
        } else if (ev.style === 'ancestral_dragon') {
          // UR ĐỘC QUYỀN: Thái Cổ Tổ Long — Song Trụ Huyết Kim Thần Lôi giáng thiên + Vòng Long Uy 3D
          for (let pillar = -1; pillar <= 1; pillar += 2) {
            const px = tx + pillar * (32 * (1 - p * 0.5)) * scale;
            const grad = ctx.createLinearGradient(px, 0, px, ty + 40);
            grad.addColorStop(0, `rgba(253, 224, 71, ${0.95 * fade})`);
            grad.addColorStop(0.5, `rgba(239, 68, 68, ${0.9 * fade})`);
            grad.addColorStop(1, `rgba(254, 240, 138, ${0.2 * fade})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = (isGrand ? 22 : 13) * fade;
            ctx.beginPath();
            ctx.moveTo(px, 0);
            for (let step = 1; step <= 8; step++) {
              const sy = (ty + 25) * (step / 8);
              const sx = px + Math.sin(step * 1.9 + p * 22 + pillar) * 24 * scale;
              ctx.lineTo(sx, sy);
            }
            ctx.stroke();
          }
          // Vòng Thái Dương Kim Long xoay quanh mục tiêu
          ctx.save();
          ctx.translate(tx, ty + 14);
          ctx.scale(1, 0.42);
          ctx.beginPath();
          ctx.arc(0, 0, (48 + p * 120) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.92 * fade})`;
          ctx.lineWidth = 8 * fade;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, (30 + p * 85) * scale, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(253, 224, 71, ${0.9 * fade})`;
          ctx.lineWidth = 4 * fade;
          ctx.stroke();
          ctx.restore();
        } else if (ev.style === 'nirvana_supernova') {
          // UR ĐỘC QUYỀN: Bất Tử Phượng Hoàng — Song Dực Phượng Hỏa + Siêu Tân Tinh Niết Bàn
          const r = (45 + p * 98) * scale;
          const sunGrad = ctx.createRadialGradient(tx, ty, r * 0.15, tx, ty, r * 1.65);
          sunGrad.addColorStop(0, `rgba(255, 255, 255, ${0.95 * fade})`);
          sunGrad.addColorStop(0.35, `rgba(251, 191, 36, ${0.88 * fade})`);
          sunGrad.addColorStop(0.68, `rgba(220, 38, 38, ${0.75 * fade})`);
          sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = sunGrad;
          ctx.beginPath();
          ctx.arc(tx, ty, r * 1.65, 0, Math.PI * 2);
          ctx.fill();

          // Đôi cánh Phượng Hoàng đỏ rực bung mở 2 bên mục tiêu
          for (let side = -1; side <= 1; side += 2) {
            ctx.save();
            ctx.translate(tx, ty);
            ctx.scale(side, 1);
            for (let feather = 0; feather < 4; feather++) {
              ctx.beginPath();
              ctx.moveTo(10, 0);
              const fx1 = (68 + feather * 24 + p * 42) * scale;
              const fy1 = (-55 + feather * 26 - p * 18) * scale;
              ctx.quadraticCurveTo(fx1 * 0.6, fy1 - 28 * scale, fx1, fy1);
              ctx.strokeStyle =
                feather % 2 === 0
                  ? `rgba(239, 68, 68, ${0.95 * fade})`
                  : `rgba(253, 224, 71, ${0.9 * fade})`;
              ctx.lineWidth = (9 - feather * 1.5) * fade;
              ctx.lineCap = 'round';
              ctx.stroke();
            }
            ctx.restore();
          }
        } else if (ev.style === 'baize_bagua') {
          // UR ĐỘC QUYỀN: Hỗn Độn Bạch Trạch — Bát Quái Thiên Cơ Tinh Trận + 8 Tia Đa Sắc Hội Tụ
          const baguaR = (76 + p * 54) * scale;
          ctx.save();
          ctx.translate(tx, ty);
          ctx.rotate(-p * 2.8);

          // Khung Bát Giác (8 cạnh Bát Quái)
          ctx.beginPath();
          for (let k = 0; k <= 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            const bx = Math.cos(a) * baguaR;
            const by = Math.sin(a) * baguaR;
            if (k === 0) ctx.moveTo(bx, by);
            else ctx.lineTo(bx, by);
          }
          ctx.strokeStyle = `rgba(248, 113, 113, ${0.92 * fade})`;
          ctx.lineWidth = 4.5 * fade;
          ctx.stroke();

          // 8 tia Thiên Cơ từ 8 đỉnh hội tụ về tâm
          const rayColors = [
            `rgba(239, 68, 68, ${0.88 * fade})`,
            `rgba(56, 189, 248, ${0.88 * fade})`,
            `rgba(253, 224, 71, ${0.88 * fade})`,
            `rgba(192, 132, 252, ${0.88 * fade})`,
          ];
          for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * baguaR, Math.sin(a) * baguaR);
            ctx.lineTo(0, 0);
            ctx.strokeStyle = rayColors[k % rayColors.length];
            ctx.lineWidth = 3.2 * fade;
            ctx.stroke();
          }

          // Thần Nhãn Đỏ Rực ở chính giữa Bát Quái
          ctx.beginPath();
          ctx.ellipse(0, 0, 26 * scale * fade, 13 * scale * fade, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(220, 38, 38, ${0.85 * fade})`;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(0, 0, 6 * scale * fade, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(254, 249, 195, ${0.98 * fade})`;
          ctx.fill();
          ctx.restore();
        }

        // 2. CẬP NHẬT & VẼ HẠT PARTICLE 60FPS
        for (const pt of anim.particles) {
          pt.life += 0.018;
          if (pt.life >= pt.maxLife) continue;
          const ptAlpha = (1 - pt.life / pt.maxLife) * fade;

          if (pt.returnToX !== undefined && pt.returnToY !== undefined && pt.life > 0.2) {
            pt.x += (pt.returnToX - pt.x) * 0.14;
            pt.y += (pt.returnToY - pt.y) * 0.14;
          } else {
            pt.x += pt.vx;
            pt.y += pt.vy;
            if (pt.gravity) pt.vy += pt.gravity;
          }

          ctx.globalAlpha = Math.max(0, ptAlpha);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size * (1 - pt.life / pt.maxLife * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-30"
    />
  );
};
