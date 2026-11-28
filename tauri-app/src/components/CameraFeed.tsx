import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  AlertTriangle,
  CheckCircle,
  ShieldAlert,
  Smartphone,
  Sparkles,
  UserX,
} from 'lucide-react';
import { AiFocusStatus } from '../types';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';

interface CameraFeedProps {
  status: AiFocusStatus;
  onStatusChange: (status: AiFocusStatus) => void;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({ status, onStatusChange }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const missingPersonFramesRef = useRef<number>(0);

  const [hasCamera, setHasCamera] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(true);
  const [modelLoading, setModelLoading] = useState<boolean>(true);
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [phoneConfidence, setPhoneConfidence] = useState<number>(0);
  const [manualOverride, setManualOverride] = useState<AiFocusStatus | null>(null);

  // 1. Tải Model COCO-SSD (Mobilenet V2 nhẹ ~5MB chạy cục bộ trên máy)
  useEffect(() => {
    let isMounted = true;
    cocoSsd
      .load({ base: 'mobilenet_v2' })
      .then((loadedModel) => {
        if (isMounted) {
          setModel(loadedModel);
          setModelLoading(false);
        }
      })
      .catch((err) => {
        console.error('Không thể tải model COCO-SSD:', err);
        if (isMounted) setModelLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Mở Camera Webcam
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (cameraActive) {
      navigator.mediaDevices
        ?.getUserMedia({
          video: { width: 480, height: 360, facingMode: 'user' },
        })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
          setHasCamera(true);
        })
        .catch(() => {
          setHasCamera(false);
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraActive]);

  // 3. Vòng lặp nhận diện vật thể thời gian thực (Điện thoại & Người ngồi tại ghế)
  useEffect(() => {
    if (!model || !cameraActive || !hasCamera || manualOverride !== null) return;

    let animFrame: number;
    let lastDetect = 0;

    const detectFrame = async (timestamp: number) => {
      // Quét mỗi 250ms để tiết kiệm CPU và chạy mượt
      if (timestamp - lastDetect > 250 && videoRef.current && videoRef.current.readyState === 4) {
        lastDetect = timestamp;
        try {
          const predictions = await model.detect(videoRef.current);

          const canvas = canvasRef.current;
          const video = videoRef.current;
          if (canvas && video) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);

              let phoneFound = false;
              let personFound = false;
              let bestPhoneScore = 0;

              for (const pred of predictions) {
                if (pred.class === 'person' && pred.score > 0.4) {
                  personFound = true;
                }

                if (pred.class === 'cell phone' && pred.score > 0.45) {
                  phoneFound = true;
                  bestPhoneScore = Math.max(bestPhoneScore, pred.score);

                  const [x, y, width, height] = pred.bbox;
                  ctx.strokeStyle = '#ef4444';
                  ctx.lineWidth = 3;
                  ctx.strokeRect(x, y, width, height);

                  ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
                  ctx.fillRect(x, Math.max(0, y - 24), 160, 24);
                  ctx.fillStyle = '#ffffff';
                  ctx.font = 'bold 12px sans-serif';
                  ctx.fillText(
                    `TÂM MA: ${(pred.score * 100).toFixed(0)}%`,
                    x + 6,
                    Math.max(16, y - 7)
                  );
                }
              }

              if (phoneFound) {
                missingPersonFramesRef.current = 0;
                setPhoneConfidence(bestPhoneScore);
                onStatusChange('TamMaXamNhap');
              } else if (!personFound) {
                setPhoneConfidence(0);
                missingPersonFramesRef.current += 1;
                // Cần 3 frame liên tiếp (~0.75s) không thấy người mới tính là Rời Ghế để tránh giật
                if (missingPersonFramesRef.current >= 3) {
                  onStatusChange('LyKhaiViTri');
                }
              } else {
                missingPersonFramesRef.current = 0;
                setPhoneConfidence(0);
                onStatusChange('NhapDinh');
              }
            }
          }
        } catch {
          // Bỏ qua frame lỗi
        }
      }

      animFrame = requestAnimationFrame(detectFrame);
    };

    animFrame = requestAnimationFrame(detectFrame);
    return () => cancelAnimationFrame(animFrame);
  }, [model, cameraActive, hasCamera, onStatusChange, manualOverride]);

  const isTamMa = status === 'TamMaXamNhap';
  const isAway = status === 'LyKhaiViTri';

  return (
    <div
      className={`rounded-2xl border transition-all duration-300 p-4 ${
        isTamMa
          ? 'border-red-500/70 bg-red-950/20 shadow-xl shadow-red-950/60'
          : isAway
          ? 'border-amber-500/70 bg-amber-950/20 shadow-xl shadow-amber-950/40'
          : 'border-slate-800 bg-[#0c1412]/80 backdrop-blur-md'
      }`}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-2.5 h-2.5 rounded-full ${
              isTamMa
                ? 'bg-red-500 animate-ping'
                : isAway
                ? 'bg-amber-400 animate-pulse'
                : 'bg-emerald-400'
            }`}
          />
          <span className="text-xs font-semibold text-slate-200">Thiên Nhãn AI</span>
          <span className="text-[10px] text-cyan-300 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-800/80">
            {modelLoading ? 'Đang Nạp AI...' : 'COCO-SSD'}
          </span>
        </div>

        <button
          onClick={() => setCameraActive(!cameraActive)}
          className="text-xs px-2.5 py-1 rounded-md text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-700/80 border border-slate-700 transition flex items-center gap-1.5"
          title={cameraActive ? 'Tắt camera' : 'Bật camera'}
        >
          {cameraActive ? (
            <Camera className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <CameraOff className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span>{cameraActive ? 'Webcam Bật' : 'Đang Tắt'}</span>
        </button>
      </div>

      {/* Camera Video with Overlay Canvas */}
      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black/80 border border-slate-800 flex items-center justify-center">
        {hasCamera && cameraActive ? (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
              style={{ transform: 'scaleX(-1)' }}
            />
          </>
        ) : (
          <div className="text-center p-4">
            <div className="w-10 h-10 mx-auto rounded-full border border-slate-700 flex items-center justify-center mb-2">
              <Camera className="w-5 h-5 text-slate-500" />
            </div>
            <p className="text-xs text-slate-400">Chưa cấp quyền Camera hoặc đã tắt</p>
          </div>
        )}

        {/* Warning overlay if Tam Ma */}
        {isTamMa && (
          <div className="absolute top-2 left-2 right-2 p-2 rounded-lg bg-red-950/90 border border-red-700 backdrop-blur-sm flex items-center gap-2 animate-bounce">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            <div className="text-left">
              <span className="text-xs font-bold text-red-200 block">⚠️ PHÁT HIỆN ĐIỆN THOẠI!</span>
              <span className="text-[10px] text-red-300">
                Độ tin cậy: {(phoneConfidence * 100).toFixed(0)}% • Mau cất đi!
              </span>
            </div>
          </div>
        )}

        {/* Warning overlay if Away from seat */}
        {isAway && (
          <div className="absolute inset-0 bg-amber-950/75 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-center">
            <UserX className="w-9 h-9 text-amber-400 mb-1 animate-pulse" />
            <span className="text-xs font-bold text-amber-200">🪑 RỜI KHỎI GHẾ!</span>
            <span className="text-[10px] text-amber-300 mt-0.5">
              Thời gian Pomodoro đã tạm dừng. Quay lại ghế kẻo bị phạt!
            </span>
          </div>
        )}

        {modelLoading && (
          <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-cyan-300 text-xs gap-2">
            <Sparkles className="w-5 h-5 animate-spin" />
            <span>Đang nạp AI Nhận Diện Vật Thể...</span>
          </div>
        )}
      </div>

      {/* Focus Status Indicator */}
      <div className="mt-3">
        {status === 'NhapDinh' && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 text-xs">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>🟢 [Nhập Định] Đang ngồi học bài, không có điện thoại</span>
          </div>
        )}
        {status === 'TamMaXamNhap' && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-red-950/60 border border-red-700 text-red-200 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <span>🔴 [Tâm Ma] Phát hiện điện thoại trên tay!</span>
          </div>
        )}
        {status === 'LyKhaiViTri' && (
          <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-950/60 border border-amber-700 text-amber-200 text-xs font-semibold">
            <UserX className="w-4 h-4 text-amber-400 shrink-0" />
            <span>🪑 [Rời Ghế] Đã tạm dừng Pomodoro! Quay lại ngay!</span>
          </div>
        )}
      </div>

      {/* Manual Test Buttons */}
      <div className="mt-3 pt-2.5 border-t border-slate-800/80 grid grid-cols-3 gap-1.5">
        <button
          onClick={() => {
            setManualOverride('TamMaXamNhap');
            setPhoneConfidence(0.95);
            onStatusChange('TamMaXamNhap');
          }}
          className="py-1.5 px-1.5 rounded-md bg-red-950/40 hover:bg-red-900/60 border border-red-800/60 text-red-300 text-[10px] font-medium flex items-center justify-center gap-1 transition"
        >
          <Smartphone className="w-3 h-3" />
          Lướt ĐT
        </button>
        <button
          onClick={() => {
            setManualOverride('LyKhaiViTri');
            setPhoneConfidence(0);
            onStatusChange('LyKhaiViTri');
          }}
          className="py-1.5 px-1.5 rounded-md bg-amber-950/40 hover:bg-amber-900/60 border border-amber-800/60 text-amber-300 text-[10px] font-medium flex items-center justify-center gap-1 transition"
        >
          <UserX className="w-3 h-3" />
          Rời Ghế
        </button>
        <button
          onClick={() => {
            setManualOverride(null);
            missingPersonFramesRef.current = 0;
            setPhoneConfidence(0);
            onStatusChange('NhapDinh');
          }}
          className="py-1.5 px-1.5 rounded-md bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-800/60 text-emerald-300 text-[10px] font-medium flex items-center justify-center gap-1 transition"
        >
          <CheckCircle className="w-3 h-3" />
          Tự Động
        </button>
      </div>
    </div>
  );
};
