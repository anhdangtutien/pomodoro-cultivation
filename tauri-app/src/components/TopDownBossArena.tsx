import React, { useEffect, useRef, useState } from 'react';
import { PlayerProfile } from '../types';
import { StoryBoss } from '../data/storyEngine';
import { getPetArt, getGuArt } from '../utils/petAssets';
import { Swords, Shield, Zap, Bot, Hand, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

interface TopDownBossArenaProps {
  profile: PlayerProfile;
  boss: StoryBoss;
  onVictory: () => void;
  onDefeat: () => void;
  onExit: () => void;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  from: 'player' | 'boss';
  dmg: number;
  color: string;
  pierce?: boolean;
}

interface AoeZone {
  x: number;
  y: number;
  r: number;
  elapsed: number;
  duration: number;
  dmg: number;
  detonated: boolean;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  big?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: string;
  life: number;
}

const ARENA_W = 760;
const ARENA_H = 420;
const PAD = 34;

export const TopDownBossArena: React.FC<TopDownBossArenaProps> = ({
  profile,
  boss,
  onVictory,
  onDefeat,
  onExit,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isNguThu = profile.faction === 'NguThu';

  // Tính chỉ số người chơi từ Tu Vi + Linh Thú / Cổ Trùng
  const pet = profile.active_pets[0];
  const gu = profile.active_gus[0];
  const playerMaxHp = isNguThu
    ? Math.max(220, (pet ? pet.hp : 140) * 2 + profile.current_streak_days * 12)
    : Math.max(210, 150 + (gu ? gu.hp_bonus : 60) * 2 + profile.current_streak_days * 12);
  const playerAtk = isNguThu
    ? Math.max(28, (pet ? pet.atk : 22) + Math.floor(profile.tu_vi_exp / 35))
    : Math.max(32, 22 + (gu ? gu.atk_bonus : 16) + Math.floor(profile.tu_vi_exp / 30));
  const playerDef = isNguThu
    ? Math.max(12, pet ? pet.def : 10)
    : Math.max(10, 8 + (gu ? gu.def_bonus : 8));

  const bossArt =
    boss.faction === 'NguThu' ? getPetArt(boss.unitName) : getGuArt(boss.unitName);

  const [hud, setHud] = useState({
    playerHp: playerMaxHp,
    playerShield: 0,
    bossHp: boss.maxHp,
    cd1: 0,
    cd2: 0,
    cd3: 0,
    phase: 'fighting' as 'fighting' | 'won' | 'lost',
  });
  const [autoMode, setAutoMode] = useState(false);
  const autoModeRef = useRef(false);
  autoModeRef.current = autoMode;

  // Refs cho điều khiển
  const keysRef = useRef<Record<string, boolean>>({});
  const mouseTargetRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const skillTriggerRef = useRef<number | null>(null);
  const bossImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = bossArt.src;
    img.onload = () => {
      bossImgRef.current = img;
    };
  }, [bossArt.src]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current[k] = true;
      if (k === '1') skillTriggerRef.current = 1;
      if (k === '2' || k === ' ') {
        if (k === ' ') e.preventDefault();
        skillTriggerRef.current = 2;
      }
      if (k === '3') skillTriggerRef.current = 3;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Trạng thái game loop 60FPS
    const player = {
      x: 150,
      y: ARENA_H / 2,
      r: 18,
      hp: playerMaxHp,
      shield: 0,
      speed: 225,
      invuln: 0,
      hitFlash: 0,
      autoAtkCd: 0.4,
      cd1: 0,
      cd2: 0,
      cd3: 0,
      facing: 0,
      orbitAngle: 0,
    };

    const enemy = {
      x: ARENA_W - 150,
      y: ARENA_H / 2,
      r: 28,
      hp: boss.maxHp,
      speed: 82 + Math.min(48, boss.stageNumber * 10),
      hitFlash: 0,
      stun: 0,
      atkTimer: 1.2,
      aoeTimer: 2.6,
      ringTimer: 5.0,
      angle: Math.PI,
    };

    let projectiles: Projectile[] = [];
    let aoes: AoeZone[] = [];
    let floats: FloatingText[] = [];
    let particles: Particle[] = [];
    let shakeTime = 0;
    let gameOver: 'fighting' | 'won' | 'lost' = 'fighting';
    let lastTime = performance.now();
    let hudSyncAcc = 0;
    let rafId = 0;

    const spawnParticles = (x: number, y: number, color: string, count = 10) => {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 140;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2 + Math.random() * 3.5,
          color,
          life: 0.35 + Math.random() * 0.25,
        });
      }
    };

    const addFloat = (x: number, y: number, text: string, color: string, big = false) => {
      floats.push({ x, y, text, color, life: 0.85, maxLife: 0.85, big });
    };

    const damageBoss = (rawDmg: number, labelColor = '#fde047', isCrit = false) => {
      const reduced = Math.max(8, Math.round(rawDmg - boss.def * 0.32));
      enemy.hp = Math.max(0, enemy.hp - reduced);
      enemy.hitFlash = 0.14;
      addFloat(
        enemy.x + (Math.random() - 0.5) * 24,
        enemy.y - 32,
        isCrit ? `💥 -${reduced}!` : `-${reduced}`,
        labelColor,
        isCrit
      );
      spawnParticles(enemy.x, enemy.y, labelColor, isCrit ? 18 : 8);
      if (enemy.hp <= 0 && gameOver === 'fighting') {
        gameOver = 'won';
        shakeTime = 0.35;
        spawnParticles(enemy.x, enemy.y, '#fbbf24', 36);
        confetti({ particleCount: 150, spread: 95, origin: { y: 0.5 } });
        setHud({
          playerHp: player.hp,
          playerShield: player.shield,
          bossHp: 0,
          cd1: player.cd1,
          cd2: player.cd2,
          cd3: player.cd3,
          phase: 'won',
        });
        setTimeout(onVictory, 900);
      }
    };

    const damagePlayer = (rawDmg: number) => {
      if (player.invuln > 0 || gameOver !== 'fighting') {
        addFloat(player.x, player.y - 26, 'NÉ ĐÒN!', '#67e8f9', false);
        return;
      }
      const dmgAfterDef = Math.max(10, Math.round(rawDmg - playerDef * 0.35));
      let remaining = dmgAfterDef;
      if (player.shield > 0) {
        const absorbed = Math.min(player.shield, remaining);
        player.shield -= absorbed;
        remaining -= absorbed;
      }
      if (remaining > 0) {
        player.hp = Math.max(0, player.hp - remaining);
        player.hitFlash = 0.2;
        shakeTime = 0.16;
        addFloat(player.x, player.y - 28, `-${remaining}`, '#fb7185', true);
        spawnParticles(player.x, player.y, '#f43f5e', 12);
      } else {
        addFloat(player.x, player.y - 28, '🛡️ CHẶN!', '#38bdf8', false);
      }

      if (player.hp <= 0 && gameOver === 'fighting') {
        gameOver = 'lost';
        shakeTime = 0.3;
        spawnParticles(player.x, player.y, '#ef4444', 28);
        setHud({
          playerHp: 0,
          playerShield: 0,
          bossHp: enemy.hp,
          cd1: player.cd1,
          cd2: player.cd2,
          cd3: player.cd3,
          phase: 'lost',
        });
        setTimeout(onDefeat, 950);
      }
    };

    const castSkill = (skillId: number) => {
      if (gameOver !== 'fighting') return;
      const angToBoss = Math.atan2(enemy.y - player.y, enemy.x - player.x);

      if (skillId === 1 && player.cd1 <= 0) {
        player.cd1 = 3.5;
        // 3 tia kiếm khí / cổ quang
        [-0.22, 0, 0.22].forEach((offset) => {
          const a = angToBoss + offset;
          projectiles.push({
            x: player.x + Math.cos(a) * 20,
            y: player.y + Math.sin(a) * 20,
            vx: Math.cos(a) * 440,
            vy: Math.sin(a) * 440,
            r: 7,
            from: 'player',
            dmg: Math.round(playerAtk * 1.45),
            color: isNguThu ? '#38bdf8' : '#c084fc',
          });
        });
        addFloat(player.x, player.y - 30, isNguThu ? '⚡ Tam Kiếm Trảm!' : '🦗 Tam Cổ Quang!', '#67e8f9');
      } else if (skillId === 2 && player.cd2 <= 0) {
        player.cd2 = 4.5;
        player.invuln = 0.7;
        player.shield = Math.round(playerMaxHp * 0.24);
        // Lướt theo hướng đang bấm hoặc né ngang Boss
        let dx = 0;
        let dy = 0;
        if (keysRef.current['w'] || keysRef.current['arrowup']) dy -= 1;
        if (keysRef.current['s'] || keysRef.current['arrowdown']) dy += 1;
        if (keysRef.current['a'] || keysRef.current['arrowleft']) dx -= 1;
        if (keysRef.current['d'] || keysRef.current['arrowright']) dx += 1;
        if (dx === 0 && dy === 0) {
          dx = -Math.sin(angToBoss);
          dy = Math.cos(angToBoss);
        }
        const len = Math.hypot(dx, dy) || 1;
        player.x = Math.max(PAD, Math.min(ARENA_W - PAD, player.x + (dx / len) * 95));
        player.y = Math.max(PAD, Math.min(ARENA_H - PAD, player.y + (dy / len) * 95));
        spawnParticles(player.x, player.y, '#38bdf8', 16);
        addFloat(player.x, player.y - 30, '🛡️ Thân Pháp + Khiên!', '#38bdf8');
      } else if (skillId === 3 && player.cd3 <= 0) {
        player.cd3 = 9.0;
        enemy.stun = 1.25;
        shakeTime = 0.25;
        damageBoss(Math.round(playerAtk * 3.1), '#facc15', true);
        spawnParticles(enemy.x, enemy.y, '#fde047', 26);
        addFloat(enemy.x, enemy.y - 52, '⚡ THIÊN LÔI GIÁNG THẾ!', '#fef08a', true);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (gameOver === 'fighting') {
        // Giảm hồi chiêu
        player.cd1 = Math.max(0, player.cd1 - dt);
        player.cd2 = Math.max(0, player.cd2 - dt);
        player.cd3 = Math.max(0, player.cd3 - dt);
        player.invuln = Math.max(0, player.invuln - dt);
        player.hitFlash = Math.max(0, player.hitFlash - dt);
        player.orbitAngle += dt * 3.2;

        enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
        enemy.stun = Math.max(0, enemy.stun - dt);
        enemy.angle += dt * 1.4;

        // Kích hoạt kỹ năng từ nút hoặc bàn phím
        if (skillTriggerRef.current !== null) {
          castSkill(skillTriggerRef.current);
          skillTriggerRef.current = null;
        }

        // Di chuyển người chơi (WASD / Mũi tên / Chuột / Tự động)
        let mx = 0;
        let my = 0;
        if (keysRef.current['w'] || keysRef.current['arrowup']) my -= 1;
        if (keysRef.current['s'] || keysRef.current['arrowdown']) my += 1;
        if (keysRef.current['a'] || keysRef.current['arrowleft']) mx -= 1;
        if (keysRef.current['d'] || keysRef.current['arrowright']) mx += 1;

        if (mx === 0 && my === 0 && mouseTargetRef.current.active) {
          const dmx = mouseTargetRef.current.x - player.x;
          const dmy = mouseTargetRef.current.y - player.y;
          if (Math.hypot(dmx, dmy) > 10) {
            mx = dmx;
            my = dmy;
          }
        } else if (mx === 0 && my === 0 && autoModeRef.current) {
          // AI tự động giữ khoảng cách & né vòng đỏ AoE
          const dangerAoe = aoes.find((a) => !a.detonated && Math.hypot(player.x - a.x, player.y - a.y) < a.r + 24);
          if (dangerAoe) {
            mx = player.x - dangerAoe.x || 1;
            my = player.y - dangerAoe.y || 1;
          } else {
            const dist = Math.hypot(enemy.x - player.x, enemy.y - player.y);
            const ang = Math.atan2(enemy.y - player.y, enemy.x - player.x);
            if (dist < 175) {
              mx = -Math.cos(ang);
              my = -Math.sin(ang);
            } else if (dist > 255) {
              mx = Math.cos(ang);
              my = Math.sin(ang);
            } else {
              // Đi vòng quanh Boss
              mx = -Math.sin(ang);
              my = Math.cos(ang);
            }
          }
          if (player.cd3 <= 0) castSkill(3);
          else if (player.cd1 <= 0) castSkill(1);
          else if (player.cd2 <= 0 && player.hp < playerMaxHp * 0.7) castSkill(2);
        }

        if (mx !== 0 || my !== 0) {
          const len = Math.hypot(mx, my) || 1;
          player.x = Math.max(PAD, Math.min(ARENA_W - PAD, player.x + (mx / len) * player.speed * dt));
          player.y = Math.max(PAD, Math.min(ARENA_H - PAD, player.y + (my / len) * player.speed * dt));
        }
        player.facing = Math.atan2(enemy.y - player.y, enemy.x - player.x);

        // Tự động bắn đòn thường về phía Boss
        player.autoAtkCd -= dt;
        if (player.autoAtkCd <= 0) {
          player.autoAtkCd = 0.56;
          const a = player.facing;
          projectiles.push({
            x: player.x + Math.cos(a) * 18,
            y: player.y + Math.sin(a) * 18,
            vx: Math.cos(a) * 390,
            vy: Math.sin(a) * 390,
            r: 5.5,
            from: 'player',
            dmg: playerAtk,
            color: isNguThu ? '#67e8f9' : '#d8b4fe',
          });
        }

        // Boss AI di chuyển & tung chiêu theo độ khó từng ải
        if (enemy.stun <= 0) {
          const ang = Math.atan2(player.y - enemy.y, player.x - enemy.x);
          const dist = Math.hypot(player.x - enemy.x, player.y - enemy.y);
          if (dist > 110) {
            enemy.x = Math.max(PAD + 12, Math.min(ARENA_W - PAD - 12, enemy.x + Math.cos(ang) * enemy.speed * dt));
            enemy.y = Math.max(PAD + 12, Math.min(ARENA_H - PAD - 12, enemy.y + Math.sin(ang) * enemy.speed * dt));
          }

          // Chiêu 1: Bắn cầu linh lực / ma đạn
          enemy.atkTimer -= dt;
          if (enemy.atkTimer <= 0) {
            enemy.atkTimer = Math.max(0.95, 1.85 - boss.stageNumber * 0.14);
            const spreadCount = boss.stageNumber >= 3 ? 5 : boss.stageNumber === 2 ? 3 : 1;
            const half = Math.floor(spreadCount / 2);
            for (let i = -half; i <= half; i++) {
              const a = ang + i * 0.24;
              projectiles.push({
                x: enemy.x + Math.cos(a) * 26,
                y: enemy.y + Math.sin(a) * 26,
                vx: Math.cos(a) * (195 + boss.stageNumber * 18),
                vy: Math.sin(a) * (195 + boss.stageNumber * 18),
                r: 7,
                from: 'boss',
                dmg: boss.atk,
                color: '#f43f5e',
              });
            }
          }

          // Chiêu 2: Vòng đỏ cảnh báo AoE dưới chân người chơi (né được!)
          enemy.aoeTimer -= dt;
          if (enemy.aoeTimer <= 0) {
            enemy.aoeTimer = Math.max(2.2, 3.6 - boss.stageNumber * 0.22);
            aoes.push({
              x: player.x,
              y: player.y,
              r: 56 + Math.min(20, boss.stageNumber * 4),
              elapsed: 0,
              duration: Math.max(0.85, 1.25 - boss.stageNumber * 0.06),
              dmg: Math.round(boss.atk * 1.45),
              detonated: false,
            });
          }

          // Chiêu 3 (Ải 2+): Đạn tỏa vòng tròn 8-12 hướng
          if (boss.stageNumber >= 2) {
            enemy.ringTimer -= dt;
            if (enemy.ringTimer <= 0) {
              enemy.ringTimer = Math.max(3.6, 5.8 - boss.stageNumber * 0.35);
              const count = 6 + Math.min(8, boss.stageNumber * 2);
              for (let i = 0; i < count; i++) {
                const a = (Math.PI * 2 * i) / count + enemy.angle;
                projectiles.push({
                  x: enemy.x,
                  y: enemy.y,
                  vx: Math.cos(a) * 165,
                  vy: Math.sin(a) * 165,
                  r: 6,
                  from: 'boss',
                  dmg: Math.round(boss.atk * 0.9),
                  color: '#fb923c',
                });
              }
            }
          }
        }
      }

      // Cập nhật đạn
      projectiles = projectiles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < -20 || p.x > ARENA_W + 20 || p.y < -20 || p.y > ARENA_H + 20) return false;

        if (p.from === 'player' && gameOver === 'fighting') {
          if (Math.hypot(p.x - enemy.x, p.y - enemy.y) < p.r + enemy.r) {
            const isCrit = Math.random() < 0.18;
            damageBoss(isCrit ? Math.round(p.dmg * 1.5) : p.dmg, isCrit ? '#fde047' : '#a5f3fc', isCrit);
            return false;
          }
        } else if (p.from === 'boss' && gameOver === 'fighting') {
          if (Math.hypot(p.x - player.x, p.y - player.y) < p.r + player.r - 2) {
            damagePlayer(p.dmg);
            return false;
          }
        }
        return true;
      });

      // Cập nhật vòng đỏ AoE
      aoes = aoes.filter((a) => {
        a.elapsed += dt;
        if (!a.detonated && a.elapsed >= a.duration) {
          a.detonated = true;
          spawnParticles(a.x, a.y, '#ef4444', 18);
          if (gameOver === 'fighting' && Math.hypot(player.x - a.x, player.y - a.y) <= a.r + player.r * 0.6) {
            damagePlayer(a.dmg);
          }
        }
        return a.elapsed < a.duration + 0.22;
      });

      // Cập nhật hạt & chữ sát thương
      particles = particles.filter((pt) => {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        return pt.life > 0;
      });

      floats = floats.filter((fl) => {
        fl.y -= 32 * dt;
        fl.life -= dt;
        return fl.life > 0;
      });

      shakeTime = Math.max(0, shakeTime - dt);

      // Đồng bộ HUD mỗi ~80ms
      hudSyncAcc += dt;
      if (hudSyncAcc >= 0.08 && gameOver === 'fighting') {
        hudSyncAcc = 0;
        setHud({
          playerHp: player.hp,
          playerShield: player.shield,
          bossHp: enemy.hp,
          cd1: player.cd1,
          cd2: player.cd2,
          cd3: player.cd3,
          phase: gameOver,
        });
      }

      // =========================================================
      // RENDER TOP-DOWN XIANXIA ARENA
      // =========================================================
      ctx.save();
      if (shakeTime > 0) {
        ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
      }

      // Nền sân đá cổ ngọc bích tối
      const bgGrad = ctx.createRadialGradient(ARENA_W / 2, ARENA_H / 2, 30, ARENA_W / 2, ARENA_H / 2, 420);
      bgGrad.addColorStop(0, '#0f2420');
      bgGrad.addColorStop(0.65, '#081513');
      bgGrad.addColorStop(1, '#040a09');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);

      // Gạch lát lưới top-down mờ
      ctx.strokeStyle = 'rgba(217, 175, 86, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < ARENA_W; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, ARENA_H);
        ctx.stroke();
      }
      for (let gy = 40; gy < ARENA_H; gy += 48) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(ARENA_W, gy);
        ctx.stroke();
      }

      // Vòng Trận Pháp Bát Quái ở trung tâm sân
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ARENA_W / 2, ARENA_H / 2, 130, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(ARENA_W / 2, ARENA_H / 2, 155, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Viền sân đấu
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, ARENA_W - 28, ARENA_H - 28);

      // 4 trụ đá góc sân (Top-Down)
      [
        [24, 24],
        [ARENA_W - 24, 24],
        [24, ARENA_H - 24],
        [ARENA_W - 24, ARENA_H - 24],
      ].forEach(([px, py]) => {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Vẽ vòng đỏ cảnh báo AoE của Boss
      aoes.forEach((a) => {
        const pct = Math.min(1, a.elapsed / a.duration);
        ctx.save();
        if (a.detonated) {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
          ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Vòng tiến độ lan từ tâm ra viền
          ctx.fillStyle = 'rgba(239, 68, 68, 0.32)';
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r * pct, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      // Vẽ Boss Thủ Ải (Top-Down Token + Hào quang ma khí)
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      // Bóng đổ dưới chân
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 22, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Vòng ma khí xoay
      ctx.strokeStyle = enemy.stun > 0 ? '#fde047' : 'rgba(244, 63, 94, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, enemy.r + 7, enemy.angle, enemy.angle + Math.PI * 1.45);
      ctx.stroke();

      // Ảnh Boss bo tròn
      ctx.beginPath();
      ctx.arc(0, 0, enemy.r, 0, Math.PI * 2);
      ctx.clip();
      if (bossImgRef.current) {
        ctx.drawImage(bossImgRef.current, -enemy.r, -enemy.r, enemy.r * 2, enemy.r * 2);
      } else {
        ctx.fillStyle = '#7f1d1d';
        ctx.fill();
      }
      if (enemy.hitFlash > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fillRect(-enemy.r, -enemy.r, enemy.r * 2, enemy.r * 2);
      }
      ctx.restore();

      // Viền vàng/đỏ quanh Boss
      ctx.strokeStyle = enemy.stun > 0 ? '#facc15' : '#fb7185';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.r, 0, Math.PI * 2);
      ctx.stroke();

      // Vẽ Người Chơi (Top-Down Tu Sĩ / Cổ Sư + Linh Thú/Cổ Trùng bay quanh)
      ctx.save();
      ctx.translate(player.x, player.y);
      // Bóng
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 16, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Khiên hộ thể nếu có
      if (player.shield > 0 || player.invuln > 0) {
        ctx.strokeStyle = '#38bdf8';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, player.r + 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Thân đạo sĩ góc nhìn từ trên xuống
      ctx.fillStyle = player.hitFlash > 0 ? '#ffffff' : isNguThu ? '#0e7490' : '#6b21a8';
      ctx.strokeStyle = isNguThu ? '#67e8f9' : '#e9d5ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, player.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Mũ / Búi tóc trung tâm (Top-Down)
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
      ctx.fill();

      // Mũi tên hướng kiếm chỉ về Boss
      ctx.rotate(player.facing);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(player.r + 9, 0);
      ctx.lineTo(player.r + 1, -5);
      ctx.lineTo(player.r + 1, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Linh Thú / Cổ Trùng bay vệ tinh quanh người chơi
      const orbX = player.x + Math.cos(player.orbitAngle) * 30;
      const orbY = player.y + Math.sin(player.orbitAngle) * 30;
      ctx.fillStyle = isNguThu ? '#34d399' : '#c084fc';
      ctx.beginPath();
      ctx.arc(orbX, orbY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Vẽ đạn bay
      projectiles.forEach((p) => {
        ctx.save();
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Vẽ hạt nổ
      particles.forEach((pt) => {
        ctx.globalAlpha = Math.max(0, pt.life * 2);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Vẽ số sát thương bay lên
      floats.forEach((fl) => {
        ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
        ctx.font = fl.big ? 'bold 16px sans-serif' : 'bold 12px sans-serif';
        ctx.fillStyle = fl.color;
        ctx.textAlign = 'center';
        ctx.fillText(fl.text, fl.x, fl.y);
      });
      ctx.globalAlpha = 1;
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [boss, playerMaxHp, playerAtk, playerDef, isNguThu, onVictory, onDefeat]);

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>, active: boolean) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = ARENA_W / rect.width;
    const scaleY = ARENA_H / rect.height;
    mouseTargetRef.current = {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      active,
    };
  };

  return (
    <div className="rounded-2xl border border-amber-500/40 bg-[#050c0b] overflow-hidden shadow-2xl">
      {/* Top Boss HP Bar */}
      <div className="px-4 py-3 bg-gradient-to-r from-red-950/80 via-[#12090d] to-black border-b border-red-500/30 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="p-1.5 rounded-lg bg-black/50 hover:bg-slate-800 border border-slate-700 text-slate-300"
            title="Rút lui về bản đồ ải"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] px-2 py-0.5 rounded bg-red-600/30 border border-red-400/50 text-red-200 font-bold">
                ẢI {boss.stageNumber} • BOSS
              </span>
              <span className="text-sm font-extrabold text-amber-100">{boss.bossName}</span>
              <span className="text-xs text-rose-300">({boss.bossRealm})</span>
            </div>
            <div className="w-64 sm:w-80 h-2.5 rounded-full bg-black/80 border border-red-500/40 overflow-hidden mt-1.5">
              <div
                className="h-full bg-gradient-to-r from-red-600 via-rose-500 to-amber-400 transition-all duration-100"
                style={{ width: `${Math.max(0, (hud.bossHp / boss.maxHp) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-rose-300">
            HP {hud.bossHp} / {boss.maxHp}
          </span>
          <button
            type="button"
            onClick={() => setAutoMode(!autoMode)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 transition ${
              autoMode
                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400/50'
            }`}
          >
            {autoMode ? <Bot className="w-3.5 h-3.5" /> : <Hand className="w-3.5 h-3.5" />}
            {autoMode ? 'Tự Động: BẬT' : 'Điều Khiển Tay'}
          </button>
        </div>
      </div>

      {/* Top-Down Interactive Canvas */}
      <div className="relative bg-black flex justify-center">
        <canvas
          ref={canvasRef}
          width={ARENA_W}
          height={ARENA_H}
          onPointerDown={(e) => handlePointer(e, true)}
          onPointerMove={(e) => {
            if (mouseTargetRef.current.active) handlePointer(e, true);
          }}
          onPointerUp={(e) => handlePointer(e, false)}
          onPointerLeave={(e) => handlePointer(e, false)}
          className="w-full max-w-[760px] aspect-[760/420] cursor-crosshair touch-none block"
        />

        {/* Controls Hint Pill */}
        <div className="absolute top-2.5 left-3 px-2.5 py-1 rounded-lg bg-black/65 border border-amber-500/25 text-[10px] text-amber-200/90 pointer-events-none">
          Di chuyển: <strong>WASD / Giữ Chuột</strong> • Kỹ năng: <strong>1 / Space / 3</strong> • Né vòng đỏ!
        </div>

        {/* Overlay Thắng / Thua */}
        {hud.phase === 'won' && (
          <div className="absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center text-center animate-fade-in">
            <span className="text-3xl font-black text-amber-300 drop-shadow-lg">
              🏆 PHÁ ẢI {boss.stageNumber} THÀNH CÔNG!
            </span>
            <span className="text-xs text-emerald-300 mt-1">
              Đang mở khóa Quyển Trục Cốt Truyện...
            </span>
          </div>
        )}
        {hud.phase === 'lost' && (
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-black text-rose-400">💀 BẠI TRẬN TRƯỚC {boss.bossName.toUpperCase()}</span>
            <span className="text-xs text-slate-300 mt-1">
              Đạo hữu cần Bế Quan Pomodoro hoặc nâng cấp Linh Thú/Cổ Trùng để tăng chiến lực!
            </span>
          </div>
        )}
      </div>

      {/* Bottom Player HP + 3 Active Skills Bar */}
      <div className="px-4 py-3 bg-[#07110f] border-t border-amber-500/25 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-[180px]">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="font-bold text-cyan-200">
              {isNguThu ? '☯️ Tu Sĩ' : '🦗 Cổ Sư'} ({profile.username})
            </span>
            <span className="font-mono text-emerald-300 font-bold">
              {hud.playerHp}/{playerMaxHp}
              {hud.playerShield > 0 && <span className="text-cyan-300"> (+{hud.playerShield})</span>}
            </span>
          </div>
          <div className="w-52 h-2.5 rounded-full bg-black border border-cyan-500/35 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-100"
              style={{ width: `${Math.max(0, (hud.playerHp / playerMaxHp) * 100)}%` }}
            />
          </div>
        </div>

        {/* 3 Active Skill Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={hud.cd1 > 0 || hud.phase !== 'fighting'}
            onClick={() => (skillTriggerRef.current = 1)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
              hud.cd1 > 0
                ? 'bg-slate-900/70 border-slate-800 text-slate-500'
                : 'bg-cyan-950/70 hover:bg-cyan-900/80 border-cyan-400/60 text-cyan-100'
            }`}
          >
            <Swords className="w-3.5 h-3.5 text-cyan-300" />
            <span>[1] Tam Trảm</span>
            {hud.cd1 > 0 && <span className="font-mono text-[10px]">({hud.cd1.toFixed(1)}s)</span>}
          </button>

          <button
            type="button"
            disabled={hud.cd2 > 0 || hud.phase !== 'fighting'}
            onClick={() => (skillTriggerRef.current = 2)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
              hud.cd2 > 0
                ? 'bg-slate-900/70 border-slate-800 text-slate-500'
                : 'bg-emerald-950/70 hover:bg-emerald-900/80 border-emerald-400/60 text-emerald-100'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-emerald-300" />
            <span>[Space] Né + Khiên</span>
            {hud.cd2 > 0 && <span className="font-mono text-[10px]">({hud.cd2.toFixed(1)}s)</span>}
          </button>

          <button
            type="button"
            disabled={hud.cd3 > 0 || hud.phase !== 'fighting'}
            onClick={() => (skillTriggerRef.current = 3)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
              hud.cd3 > 0
                ? 'bg-slate-900/70 border-slate-800 text-slate-500'
                : 'bg-amber-950/80 hover:bg-amber-900/90 border-amber-400/70 text-amber-100'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>[3] Thiên Lôi</span>
            {hud.cd3 > 0 && <span className="font-mono text-[10px]">({hud.cd3.toFixed(1)}s)</span>}
          </button>
        </div>
      </div>
    </div>
  );
};
