import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Zap, Sparkles, AlertTriangle, UserX, Flame } from 'lucide-react';
import confetti from 'canvas-confetti';
import { PlayerProfile, AiFocusStatus } from '../types';
import {
  getAptitudeMeta,
  getAptitudeDisplayName,
  createInitialStoryState,
} from '../data/storyEngine';

interface PomodoroTimerProps {
  profile: PlayerProfile;
  setProfile: React.Dispatch<React.SetStateAction<PlayerProfile>>;
  aiStatus: AiFocusStatus;
  addToast: (msg: string) => void;
  onBreakthrough: () => void;
}

const AWAY_PENALTY_SECONDS = 15 * 60; // Rời ghế quá 15 phút bắt đầu bị phạt
const AWAY_ABORT_SECONDS = 30 * 60;   // Rời ghế quá 30 phút bị hủy phiên bế quan

function formatMMSS(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const PomodoroTimer: React.FC<PomodoroTimerProps> = ({
  profile,
  setProfile,
  aiStatus,
  addToast,
  onBreakthrough,
}) => {
  const [duration, setDuration] = useState<number>(25 * 60);
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [awaySeconds, setAwaySeconds] = useState<number>(0);
  const [penaltyCount, setPenaltyCount] = useState<number>(0);

  const prevStatusRef = useRef<AiFocusStatus>(aiStatus);
  const aptitude = getAptitudeMeta(profile.aptitude_tier);
  const aptitudeName = getAptitudeDisplayName(profile.faction, profile.aptitude_tier);

  useEffect(() => {
    if (isRunning && prevStatusRef.current === 'LyKhaiViTri' && aiStatus === 'NhapDinh') {
      if (awaySeconds > 0) {
        addToast('✅ Đạo hữu đã quay lại ghế! Tụ Linh Pháp Trận tiếp tục vận hành.');
      }
      setAwaySeconds(0);
    }
    prevStatusRef.current = aiStatus;
  }, [aiStatus, isRunning, awaySeconds, addToast]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      if (aiStatus === 'TamMaXamNhap') return;

      if (aiStatus === 'LyKhaiViTri') {
        setAwaySeconds((prevAway) => {
          const nextAway = prevAway + 1;

          if (nextAway >= AWAY_ABORT_SECONDS) {
            setIsRunning(false);
            setTimeLeft(duration);
            setPenaltyCount((c) => c + 1);
            setProfile((prev) => ({
              ...prev,
              tu_vi_exp: Math.max(0, prev.tu_vi_exp - 30),
              inventory: {
                ...prev.inventory,
                linh_thach: Math.max(0, prev.inventory.linh_thach - 25),
                nguyen_thach: Math.max(0, prev.inventory.nguyen_thach - 25),
              },
            }));
            addToast(
              '💀 BỎ BẾ QUAN QUÁ LÂU (30 phút)! Phiên Pomodoro bị hủy, phạt -30 Tu Vi EXP & -25 Linh/Nguyên Thạch!'
            );
            return 0;
          }

          if (nextAway > 0 && nextAway % AWAY_PENALTY_SECONDS === 0) {
            setPenaltyCount((c) => c + 1);
            setProfile((prev) => ({
              ...prev,
              tu_vi_exp: Math.max(0, prev.tu_vi_exp - 20),
              inventory: {
                ...prev.inventory,
                linh_thach: Math.max(0, prev.inventory.linh_thach - 15),
                nguyen_thach: Math.max(0, prev.inventory.nguyen_thach - 15),
              },
            }));
            addToast(
              `⚠️ PHẠT RỜI GHẾ QUÁ LÂU (${Math.floor(nextAway / 60)} phút)! Bị trừ -20 Tu Vi EXP & -15 Linh/Nguyên Thạch!`
            );
          }

          return nextAway;
        });
        return;
      }

      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, aiStatus, duration, setProfile, addToast]);

  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      setAwaySeconds(0);
      handleComplete();
    }
  }, [timeLeft, isRunning]);

  const handleComplete = () => {
    confetti({ particleCount: 130, spread: 85, origin: { y: 0.55 } });
    const mins = Math.floor(duration / 60);
    // Phẩm chất Linh Căn / Tư Chất ảnh hưởng trực tiếp tới Tu Vi nhận được!
    const expGain = Math.max(10, Math.round(mins * 10 * aptitude.multiplier));
    const linhThachGain = mins * 2;

    setProfile((prev) => {
      const updated = { ...prev };
      updated.total_focus_minutes += mins;
      updated.focus_sessions_completed += 1;
      updated.tu_vi_exp += expGain;
      updated.inventory = {
        ...prev.inventory,
        linh_thach: prev.inventory.linh_thach + linhThachGain,
        nguyen_thach: prev.inventory.nguyen_thach + linhThachGain,
      };

      // Cộng điểm Đạo Tâm & Điểm Hội Tụ Cốt Truyện khi học bài chăm chỉ
      const curStory = prev.story || createInitialStoryState();
      updated.story = {
        ...curStory,
        dao_tam: curStory.dao_tam + 6,
        destiny_points: Math.min(100, curStory.destiny_points + 8),
      };

      const roll = Math.floor(Math.random() * 4);
      if (roll === 0) updated.inventory.food_nguyet_lan += 2;
      else if (roll === 1) updated.inventory.food_thanh_truc += 2;
      else if (roll === 2) updated.inventory.food_hac_tru += 2;
      else updated.inventory.food_thien_nien_doc += 1;

      return updated;
    });

    addToast(
      `🎉 Bế quan viên mãn ${mins} phút (${aptitude.multiplier}x Linh Căn)! +${expGain} Tu Vi, +${linhThachGain} Linh Thạch & +8 Điểm Thiên Mệnh!`
    );
    setTimeLeft(duration);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progressPercent = ((duration - timeLeft) / duration) * 100;
  const canBreakthrough = profile.tu_vi_exp >= profile.tu_vi_max;

  const isPausedByAway = isRunning && aiStatus === 'LyKhaiViTri';
  const isPausedByPhone = isRunning && aiStatus === 'TamMaXamNhap';
  const secondsUntilNextPenalty = AWAY_PENALTY_SECONDS - (awaySeconds % AWAY_PENALTY_SECONDS);

  return (
    <div className="flex flex-col items-center justify-center space-y-5 relative">
      {/* Aptitude / Spirit Root Effect Bar */}
      <div className="w-full max-w-lg rounded-xl border border-amber-500/25 bg-black/45 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-amber-300/80 block font-semibold">
            {profile.faction === 'NguThu' ? 'Phẩm Chất Linh Căn' : 'Tư Chất Không Khiếu'}
          </span>
          <span className={`font-bold ${aptitude.colorClass}`}>{aptitudeName}</span>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 block">Tốc Độ Hấp Thụ</span>
          <span
            className={`font-mono font-extrabold text-sm ${
              aptitude.multiplier < 1
                ? 'text-rose-400'
                : aptitude.multiplier >= 1.5
                ? 'text-amber-300'
                : 'text-cyan-300'
            }`}
          >
            {aptitude.multiplier.toFixed(2)}x Tu Vi
          </span>
        </div>
      </div>

      {/* Away / Phone Warning Banners */}
      {isPausedByAway && (
        <div className="w-full max-w-lg rounded-xl border border-amber-500/70 bg-amber-950/50 p-3 text-xs space-y-1.5 animate-pulse">
          <div className="flex items-center justify-between text-amber-200 font-bold">
            <span className="flex items-center gap-1.5">
              <UserX className="w-4 h-4 text-amber-400" />
              ĐÃ RỜI GHẾ — PHÁP TRẬN TẠM DỪNG!
            </span>
            <span className="font-mono text-red-300">
              {formatMMSS(awaySeconds)} / {formatMMSS(AWAY_ABORT_SECONDS)}
            </span>
          </div>
          <p className="text-[11px] text-amber-300">
            Còn <strong className="text-white">{formatMMSS(secondsUntilNextPenalty)}</strong> nữa sẽ bị phạt{' '}
            <strong className="text-red-300">-20 Tu Vi & -15 Linh Thạch</strong> (Quá 30 phút sẽ hủy phiên)!
          </p>
        </div>
      )}

      {isPausedByPhone && (
        <div className="w-full max-w-lg rounded-xl border border-red-500/70 bg-red-950/50 p-3 text-xs flex items-center gap-2 text-red-200 font-semibold">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>Phát hiện điện thoại! Tụ Linh Pháp Trận đang bị Tâm Ma đóng băng.</span>
        </div>
      )}

      {/* ================================================================= */}
      {/* TỤ LINH PHÁP TRẬN BÁT QUÁI (XIANXIA ROTATING MEDITATION ARRAY)    */}
      {/* ================================================================= */}
      <div className="relative w-72 h-72 flex items-center justify-center my-1">
        {/* Ambient Celestial Glow */}
        <div
          className={`absolute inset-4 rounded-full blur-3xl pointer-events-none transition-colors duration-700 ${
            isPausedByPhone
              ? 'bg-red-600/25'
              : isPausedByAway
              ? 'bg-amber-500/20'
              : isRunning
              ? 'bg-amber-400/20'
              : 'bg-cyan-500/10'
          }`}
        />

        {/* Outer Rotating Bagua Rune Ring */}
        <div
          className={`absolute inset-0 rounded-full border border-dashed border-amber-500/35 flex items-center justify-center pointer-events-none ${
            isRunning && !isPausedByAway && !isPausedByPhone ? 'animate-spin' : ''
          }`}
          style={{ animationDuration: '28s' }}
        >
          <span className="absolute -top-2.5 text-xs text-amber-400/70">☰</span>
          <span className="absolute -bottom-2.5 text-xs text-amber-400/70">☷</span>
          <span className="absolute -left-2.5 text-xs text-amber-400/70">☲</span>
          <span className="absolute -right-2.5 text-xs text-amber-400/70">☵</span>
        </div>

        {/* Inner Counter-Rotating Halo */}
        <div
          className={`absolute inset-4 rounded-full border border-amber-400/20 pointer-events-none ${
            isRunning && !isPausedByAway && !isPausedByPhone ? 'animate-spin' : ''
          }`}
          style={{ animationDuration: '18s', animationDirection: 'reverse' }}
        >
          <div className="w-2 h-2 rounded-full bg-amber-300 shadow-[0_0_10px_#fbbf24] absolute -top-1 left-1/2 -translate-x-1/2" />
          <div className="w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee] absolute -bottom-1 left-1/2 -translate-x-1/2" />
        </div>

        {/* SVG Progress Ring */}
        <svg className="w-60 h-60 -rotate-90 relative z-10">
          <defs>
            <linearGradient id="qiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#22d3ee" />
            </linearGradient>
          </defs>
          <circle
            cx="120"
            cy="120"
            r="104"
            stroke="rgba(217,175,86,0.16)"
            strokeWidth="6"
            fill="rgba(5,12,11,0.75)"
          />
          <circle
            cx="120"
            cy="120"
            r="104"
            stroke={
              isPausedByPhone
                ? '#ef4444'
                : isPausedByAway
                ? '#f59e0b'
                : 'url(#qiGradient)'
            }
            strokeWidth="7"
            className="transition-all duration-1000 ease-linear"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 104}
            strokeDashoffset={2 * Math.PI * 104 * (1 - progressPercent / 100)}
            strokeLinecap="round"
          />
        </svg>

        {/* Center Time & Calligraphic Status */}
        <div className="absolute z-20 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] uppercase tracking-[0.22em] text-amber-300/80 font-semibold mb-1">
            Tụ Linh Pháp Trận
          </span>
          <span className="text-5xl font-mono font-black tracking-tight gold-text drop-shadow-[0_2px_12px_rgba(245,158,11,0.3)]">
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
          <span
            className={`text-xs mt-1.5 font-semibold ${
              isPausedByAway
                ? 'text-amber-300'
                : isPausedByPhone
                ? 'text-red-300'
                : isRunning
                ? 'text-cyan-300'
                : 'text-slate-400'
            }`}
          >
            {isPausedByAway
              ? '🪑 Rời Ghế • Tạm Dừng'
              : isPausedByPhone
              ? '📱 Tâm Ma • Đóng Băng'
              : isRunning
              ? '✨ Đang Vận Công Hấp Thụ'
              : 'Sẵn Sàng Nhập Định'}
          </span>
          {penaltyCount > 0 && (
            <span className="text-[10px] text-rose-400 mt-0.5">Phạt rời ghế: {penaltyCount} lần</span>
          )}
        </div>
      </div>

      {/* Imperial Action Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => {
            if (!isRunning) {
              setAwaySeconds(0);
              setPenaltyCount(0);
            }
            setIsRunning(!isRunning);
          }}
          className={`px-8 py-3 rounded-xl font-extrabold text-sm flex items-center gap-2 shadow-xl transition-all transform active:scale-95 border ${
            isRunning
              ? 'bg-gradient-to-r from-amber-700 to-orange-600 border-amber-400/60 text-white'
              : 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-yellow-200 text-slate-950 hover:brightness-110 shadow-amber-500/25'
          }`}
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-slate-950" />}
          <span>{isRunning ? 'Thu Công Tạm Dừng' : 'Vận Công Nhập Định'}</span>
        </button>

        <button
          onClick={() => {
            setIsRunning(false);
            setAwaySeconds(0);
            setPenaltyCount(0);
            setTimeLeft(duration);
          }}
          className="p-3 rounded-xl border border-amber-500/30 bg-black/60 hover:bg-slate-900 text-amber-200/80 hover:text-amber-200 transition"
          title="Đặt lại pháp trận"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Chu Thiên Presets */}
      <div className="flex flex-wrap justify-center gap-2">
        {[
          { label: 'Tiểu Chu Thiên (25p)', val: 25 },
          { label: 'Đại Chu Thiên (50p)', val: 50 },
          { label: 'Thử Nghiệm (5p)', val: 5 },
        ].map((p) => (
          <button
            key={p.val}
            onClick={() => {
              setIsRunning(false);
              setAwaySeconds(0);
              setDuration(p.val * 60);
              setTimeLeft(p.val * 60);
            }}
            className={`text-xs px-4 py-1.5 rounded-lg border transition ${
              duration === p.val * 60
                ? 'xianxia-tab-active font-bold'
                : 'border-slate-800 bg-black/40 text-slate-400 hover:text-amber-100 hover:border-amber-500/40'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Tu Vi Progress & Breakthrough */}
      <div className="w-full max-w-lg pt-3 border-t border-amber-500/20">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-amber-200/90 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Linh Khí Tích Tụ (Tu Vi)
          </span>
          <span className="font-mono text-amber-300 font-bold">
            {profile.tu_vi_exp} / {profile.tu_vi_max} EXP
          </span>
        </div>

        <div className="w-full h-2.5 rounded-full bg-black/70 border border-amber-500/30 overflow-hidden mb-3">
          <div
            className="h-full bg-gradient-to-r from-amber-600 via-yellow-400 to-cyan-300 transition-all duration-500 rounded-full"
            style={{ width: `${Math.min(100, (profile.tu_vi_exp / profile.tu_vi_max) * 100)}%` }}
          />
        </div>

        {canBreakthrough && (
          <button
            onClick={onBreakthrough}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/30 animate-pulse transition"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            ⚡ TU VI VIÊN MÃN — KHAI THÔNG KINH MẠCH ĐỘT PHÁ NGAY!
          </button>
        )}

        {aptitude.multiplier < 1 && (
          <p className="text-[11px] text-amber-300/80 text-center mt-2 flex items-center justify-center gap-1">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            Tư chất hiện tại thấp ({aptitude.multiplier}x)! Hãy vào <strong>Cốt Truyện</strong> để Tẩy Tủy hoặc dùng Cấm Thuật cải mệnh!
          </p>
        )}
      </div>
    </div>
  );
};
