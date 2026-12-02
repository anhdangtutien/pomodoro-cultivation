import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Zap, Sparkles, Crown } from 'lucide-react';
import confetti from 'canvas-confetti';
import { sfx } from '../utils/soundEngine';

interface TribulationOverlayProps {
  targetRealmLabel: string;
  artifactName: string;
  artifactIcon: string;
  isLegendary: boolean;
  succeeded?: boolean;
  successChancePct?: number;
  onComplete: () => void;
}

const BOLT_STEPS = [
  {
    num: 1,
    title: '⚡ NHẤT ĐẠO THIÊN LÔI',
    subtitle: 'Tẩy Tủy Kinh Mạch — Phá Tan Bình Cảnh!',
    color: '#38bdf8',
  },
  {
    num: 2,
    title: '🌩️ NHỊ ĐẠO THIÊN LÔI',
    subtitle: 'Ngưng Luyện Đạo Cơ — Củng Cố Bản Nguyên!',
    color: '#c084fc',
  },
  {
    num: 3,
    title: '👑 TAM ĐẠO CỬU THIÊN THẦN LÔI',
    subtitle: 'Nghịch Thiên Cải Mệnh — Chứng Đạo Thành Công!',
    color: '#facc15',
  },
];

export const TribulationOverlay: React.FC<TribulationOverlayProps> = ({
  targetRealmLabel,
  artifactName,
  artifactIcon,
  isLegendary,
  succeeded = true,
  successChancePct,
  onComplete,
}) => {
  const [boltIndex, setBoltIndex] = useState<number>(0); // 0 = chuẩn bị, 1..3 = đang đánh sét, 4 = thành công/thất bại
  const [flash, setFlash] = useState<boolean>(false);
  const [shake, setShake] = useState<boolean>(false);

  useEffect(() => {
    const triggerBolt = (idx: number) => {
      setBoltIndex(idx);
      setFlash(true);
      setShake(true);
      if (idx === 3) sfx.playUltimate();
      else sfx.playThunder();

      window.setTimeout(() => setFlash(false), 160);
      window.setTimeout(() => setShake(false), 380);
    };

    const t1 = window.setTimeout(() => triggerBolt(1), 450);
    const t2 = window.setTimeout(() => triggerBolt(2), 1500);
    const t3 = window.setTimeout(() => triggerBolt(3), 2550);
    const t4 = window.setTimeout(() => {
      setBoltIndex(4);
      if (succeeded) {
        sfx.playVictory();
        confetti({
          particleCount: isLegendary ? 260 : 180,
          spread: 115,
          origin: { y: 0.45 },
        });
      } else {
        setShake(true);
        sfx.playThunder();
        window.setTimeout(() => setShake(false), 450);
      }
    }, 3350);
    const t5 = window.setTimeout(() => {
      onComplete();
    }, 4500);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [isLegendary, onComplete, succeeded]);

  const currentStep = boltIndex >= 1 && boltIndex <= 3 ? BOLT_STEPS[boltIndex - 1] : null;

  return createPortal(
    <div
      className={`fixed inset-0 z-[120] w-screen h-screen flex flex-col items-center justify-center bg-[#040711]/95 backdrop-blur-md text-slate-100 select-none overflow-hidden ${
        shake ? 'animate-arena-shake' : ''
      }`}
    >
      {/* Impact Frame Flash khi Thiên Lôi giáng xuống */}
      {flash && (
        <div className="fixed inset-0 z-[130] pointer-events-none bg-white mix-blend-difference animate-impact-ink" />
      )}

      {/* Nền mây giông sấm sét */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.32)_0%,_rgba(4,7,17,0.92)_65%)] pointer-events-none" />

      {/* Tia Sét SVG khổng lồ đánh từ đỉnh trời xuống */}
      {currentStep && (
        <svg
          viewBox="0 0 400 500"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-90"
          preserveAspectRatio="xMidYMin slice"
        >
          <polyline
            points="200,0 178,95 224,140 168,245 220,290 192,430"
            fill="none"
            stroke={currentStep.color}
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.38"
          />
          <polyline
            points="200,0 178,95 224,140 168,245 220,290 192,430"
            fill="none"
            stroke="#ffffff"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {/* Nội dung trung tâm */}
      <div className="relative z-10 max-w-xl w-full px-6 text-center space-y-5">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-950/80 border border-amber-400/50 text-amber-200 text-xs font-extrabold shadow-xl">
          <span>{artifactIcon}</span>
          <span>
            Đang hấp thu {artifactName} • Độ Kiếp Đại Cảnh Giới
            {typeof successChancePct === 'number' ? ` (${successChancePct}%)` : ''}
          </span>
        </div>

        {/* Vòng Trận Độ Kiếp */}
        <div
          className={`relative mx-auto w-40 h-40 rounded-full flex items-center justify-center border-2 bg-black/70 ${
            boltIndex === 4 && !succeeded
              ? 'border-rose-500/80 shadow-[0_0_60px_rgba(244,63,94,0.55)]'
              : 'border-amber-400/70 shadow-[0_0_60px_rgba(251,191,36,0.45)]'
          }`}
        >
          <div className="absolute inset-2 rounded-full border border-dashed border-cyan-400/50 animate-spin" style={{ animationDuration: '8s' }} />
          {boltIndex === 4 ? (
            succeeded ? (
              <Crown className="w-16 h-16 text-yellow-300 animate-bounce" />
            ) : (
              <span className="text-5xl animate-pulse">💥</span>
            )
          ) : (
            <Zap
              className="w-16 h-16 transition-transform duration-150"
              style={{
                color: currentStep ? currentStep.color : '#fbbf24',
                transform: flash ? 'scale(1.35)' : 'scale(1)',
              }}
            />
          )}
        </div>

        {/* Tiêu đề từng đạo Thiên Lôi */}
        {boltIndex === 0 && (
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-amber-200 font-xianxia tracking-wide">
              ☁️ MÂY ĐEN VẦN VŨ — THIÊN KIẾP GIÁNG LÂM!
            </h2>
            <p className="text-xs text-slate-300">
              Vận chuyển toàn bộ linh khí đón nhận 3 đạo Thiên Lôi đột phá lên <strong className="text-amber-300">{targetRealmLabel}</strong>!
            </p>
          </div>
        )}

        {currentStep && (
          <div className="space-y-1">
            <h2
              className="text-2xl sm:text-3xl font-black font-xianxia tracking-wide drop-shadow"
              style={{ color: currentStep.color }}
            >
              {currentStep.title} ({currentStep.num}/3)
            </h2>
            <p className="text-sm text-slate-200 font-semibold">{currentStep.subtitle}</p>
          </div>
        )}

        {boltIndex === 4 && (
          succeeded ? (
            <div className="space-y-1.5 animate-fade-in">
              <div className="inline-flex items-center gap-1.5 text-emerald-300 text-xs font-extrabold uppercase tracking-widest">
                <Sparkles className="w-4 h-4" /> ĐỘ KIẾP VIÊN MÃN
              </div>
              <h2 className="text-3xl font-black bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 bg-clip-text text-transparent font-xianxia">
                {targetRealmLabel}
              </h2>
              <p className="text-xs text-amber-100/90">
                Kinh mạch toàn thân rực sáng, chiến lực tăng vọt!
              </p>
            </div>
          ) : (
            <div className="space-y-1.5 animate-fade-in">
              <div className="inline-flex items-center gap-1.5 text-rose-400 text-xs font-extrabold uppercase tracking-widest">
                💀 THIÊN KIẾP PHẢN PHỆ • ĐỘ KIẾP THẤT BẠI!
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-rose-300 font-xianxia">
                Chưa Thể Phá Cảnh {targetRealmLabel}
              </h2>
              <p className="text-xs text-rose-200/90">
                Đạo cơ bị chấn động (-25% thanh Tu Vi, giữ nguyên cảnh giới). Hãy tích lũy thêm vật phẩm đột phá để tăng tỉ lệ thành công!
              </p>
            </div>
          )
        )}

        {/* 3 Mốc Đạo Thiên Lôi */}
        <div className="flex items-center justify-center gap-3 pt-2">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className={`px-3.5 py-1.5 rounded-xl border text-xs font-extrabold transition-all ${
                boltIndex >= n
                  ? 'border-amber-400 bg-amber-500/25 text-amber-200 scale-105 shadow-lg shadow-amber-500/25'
                  : 'border-slate-800 bg-black/50 text-slate-500'
              }`}
            >
              ⚡ Đạo {n}
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
};
