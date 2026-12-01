import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  AlertTriangle,
  CheckCircle,
  ShieldAlert,
  Sparkles,
  UserX,
  Eye,
} from 'lucide-react';
import { AiFocusStatus } from '../types';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';

interface CameraFeedProps {
  status: AiFocusStatus;
  onStatusChange: (status: AiFocusStatus) => void;
  onCameraReadyChange?: (ready: boolean) => void;
}

export const CameraFeed: React.FC<CameraFeedProps> = ({ status, onStatusChange, onCameraReadyChange }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const missingPersonFramesRef = useRef<number>(0);
  const phoneConfirmFramesRef = useRef<number>(0);
  const phoneHoldFramesRef = useRef<number>(0);

  const [hasCamera, setHasCamera] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(true);
  const [highSensitivity, setHighSensitivity] = useState<boolean>(true);
  const [modelLoading, setModelLoading] = useState<boolean>(true);
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [phoneConfidence, setPhoneConfidence] = useState<number>(0);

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

  // Báo trạng thái Camera đang bật & có tín hiệu về App để bắt buộc bật Cam khi Bế Quan Pomodoro
  useEffect(() => {
    onCameraReadyChange?.(cameraActive && hasCamera);
  }, [cameraActive, hasCamera, onCameraReadyChange]);

  // 2. Mở Camera Webcam (640x480 nét hơn để nhận diện điện thoại chính xác hơn)
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (cameraActive) {
      navigator.mediaDevices
        ?.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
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

  // 3. Vòng lặp nhận diện vật thể thời gian thực (tăng sáng/tương phản + hạ minScore + bắt cả 'cell phone' & 'remote')
  useEffect(() => {
    if (!model || !cameraActive || !hasCamera) return;

    let animFrame: number;
    let lastDetect = 0;

    // CHỈ bắt đúng nhãn 'cell phone' (bỏ 'remote' & lọc bỏ vật thể trùng khung với chai/lon nước/cốc!)
    const phoneThreshold = highSensitivity ? 0.32 : 0.44;

    const computeIoU = (
      a: [number, number, number, number],
      b: [number, number, number, number]
    ): number => {
      const x1 = Math.max(a[0], b[0]);
      const y1 = Math.max(a[1], b[1]);
      const x2 = Math.min(a[0] + a[2], b[0] + b[2]);
      const y2 = Math.min(a[1] + a[3], b[1] + b[3]);
      const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
      const union = a[2] * a[3] + b[2] * b[3] - inter;
      return union > 0 ? inter / union : 0;
    };

    const detectFrame = async (timestamp: number) => {
      // Quét mỗi 180ms để phản hồi nhanh và mượt
      if (timestamp - lastDetect > 180 && videoRef.current && videoRef.current.readyState === 4) {
        lastDetect = timestamp;
        try {
          const video = videoRef.current;
          // Tạo khung hình offscreen tăng nhẹ độ sáng & tương phản giúp AI nhìn rõ trong phòng tối
          if (!offscreenCanvasRef.current) {
            offscreenCanvasRef.current = document.createElement('canvas');
          }
          const off = offscreenCanvasRef.current;
          off.width = video.videoWidth || 640;
          off.height = video.videoHeight || 480;
          const offCtx = off.getContext('2d');
          let detectSource: HTMLVideoElement | HTMLCanvasElement = video;
          if (offCtx) {
            offCtx.filter = 'brightness(1.22) contrast(1.18)';
            offCtx.drawImage(video, 0, 0, off.width, off.height);
            detectSource = off;
          }

          // Truyền minScore = 0.25 để bắt được điện thoại thật nhưng hạn chế nhiễu
          const predictions = await model.detect(detectSource, 20, 0.25);

          const canvas = canvasRef.current;
          if (canvas && video) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, canvas.width, canvas.height);

              let phoneFound = false;
              let personFound = false;
              let bestPhoneScore = 0;

              // Thu thập các vật thể dễ gây nhầm (lon nước / chai / cốc / remote / sách) để loại trừ trùng khung!
              const nonPhoneBoxes = predictions.filter(
                (p) =>
                  (p.class === 'bottle' ||
                    p.class === 'cup' ||
                    p.class === 'wine glass' ||
                    p.class === 'remote' ||
                    p.class === 'book') &&
                  p.score >= 0.28
              );

              for (const pred of predictions) {
                if (pred.class === 'person' && pred.score > 0.35) {
                  personFound = true;
                }

                if (pred.class === 'cell phone' && pred.score >= phoneThreshold) {
                  // Nếu khung này trùng mạnh (IoU > 0.35) với lon nước / cốc / remote có điểm tương đương -> bỏ qua!
                  const overlapsNonPhone = nonPhoneBoxes.some(
                    (np) =>
                      computeIoU(pred.bbox, np.bbox) > 0.35 && np.score >= pred.score * 0.75
                  );
                  if (overlapsNonPhone) continue;

                  phoneFound = true;
                  bestPhoneScore = Math.max(bestPhoneScore, pred.score);

                  const [x, y, width, height] = pred.bbox;
                  ctx.strokeStyle = '#ef4444';
                  ctx.lineWidth = 3;
                  ctx.strokeRect(x, y, width, height);

                  ctx.fillStyle = 'rgba(239, 68, 68, 0.88)';
                  ctx.fillRect(x, Math.max(0, y - 24), 175, 24);
                  ctx.fillStyle = '#ffffff';
                  ctx.font = 'bold 12px sans-serif';
                  ctx.fillText(
                    `📱 TÂM MA: ${(pred.score * 100).toFixed(0)}%`,
                    x + 6,
                    Math.max(16, y - 7)
                  );
                }
              }

              if (phoneFound) {
                missingPersonFramesRef.current = 0;
                phoneConfirmFramesRef.current += 1;
                // Cần 2 frame liên tiếp (~0.36s) xác nhận đúng điện thoại mới báo Tâm Ma (loại bỏ nhận nhầm thoáng qua!)
                if (phoneConfirmFramesRef.current >= 2) {
                  phoneHoldFramesRef.current = 3;
                  setPhoneConfidence(bestPhoneScore);
                  onStatusChange('TamMaXamNhap');
                }
              } else if (phoneHoldFramesRef.current > 0) {
                phoneConfirmFramesRef.current = 0;
                phoneHoldFramesRef.current -= 1;
                onStatusChange('TamMaXamNhap');
              } else if (!personFound) {
                phoneConfirmFramesRef.current = 0;
                setPhoneConfidence(0);
                missingPersonFramesRef.current += 1;
                // Cần 4 frame liên tiếp (~0.75s) không thấy người mới tính là Rời Ghế để tránh giật
                if (missingPersonFramesRef.current >= 4) {
                  onStatusChange('LyKhaiViTri');
                }
              } else {
                phoneConfirmFramesRef.current = 0;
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
  }, [model, cameraActive, hasCamera, highSensitivity, onStatusChange]);

  const isTamMa = status === 'TamMaXamNhap';
  const isAway = status === 'LyKhaiViTri';

  return (
    <div
      className={`rounded-2xl border transition-all duration-300 p-4 space-y-3 ${
        isTamMa
          ? 'border-red-500/75 bg-gradient-to-b from-red-950/35 to-[#0b1210]/95 shadow-xl shadow-red-950/60'
          : isAway
          ? 'border-amber-500/75 bg-gradient-to-b from-amber-950/35 to-[#0b1210]/95 shadow-xl shadow-amber-950/40'
          : 'border-amber-500/25 bg-gradient-to-b from-[#0f1c19]/90 to-[#08100e]/95 backdrop-blur-md shadow-xl'
      }`}
    >
      {/* Header bar — gọn gàng trên 1 hàng, không gãy chữ */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-400/35 flex items-center justify-center shrink-0">
            <Eye className="w-4 h-4 text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold text-amber-100 whitespace-nowrap">
                Thiên Nhãn AI
              </span>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isTamMa
                    ? 'bg-red-500 animate-ping'
                    : isAway
                    ? 'bg-amber-400 animate-pulse'
                    : cameraActive && hasCamera
                    ? 'bg-emerald-400'
                    : 'bg-slate-500'
                }`}
              />
            </div>
            <p className="text-[10px] text-slate-400 truncate">
              {modelLoading ? 'Đang khai mở linh nhãn...' : 'Giám sát tập trung thời gian thực'}
            </p>
          </div>
        </div>

        <button
          onClick={() => setCameraActive(!cameraActive)}
          className={`shrink-0 whitespace-nowrap text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition flex items-center gap-1.5 ${
            cameraActive
              ? 'bg-emerald-950/60 hover:bg-emerald-900/70 border-emerald-500/45 text-emerald-200'
              : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700 text-slate-300'
          }`}
          title={cameraActive ? 'Tắt camera' : 'Bật camera'}
        >
          {cameraActive ? (
            <Camera className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <CameraOff className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span>{cameraActive ? 'Đang Bật' : 'Đang Tắt'}</span>
        </button>
      </div>

      {/* Camera Video with Overlay Canvas */}
      <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black/85 border border-amber-500/20 flex items-center justify-center shadow-inner">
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
            {/* Live indicator pill */}
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/65 border border-white/10 backdrop-blur-sm flex items-center gap-1.5 text-[10px] font-semibold text-slate-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>TRỰC TIẾP</span>
            </div>
            {/* Nút chỉnh độ nhạy đặt gọn góc trên phải khung video (không che tiêu đề Thiên Nhãn AI) */}
            <button
              type="button"
              onClick={() => setHighSensitivity((v) => !v)}
              className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur-sm transition ${
                highSensitivity
                  ? 'bg-amber-950/80 border-amber-400/60 text-amber-200'
                  : 'bg-black/70 border-slate-600 text-slate-300'
              }`}
              title="Đổi độ nhạy nhận diện điện thoại (chỉ bắt cell phone, lọc lon nước & remote)"
            >
              {highSensitivity ? '⚡ Nhạy Cao' : '⚖️ Cân Bằng'}
            </button>
          </>
        ) : (
          <div className="text-center p-5 space-y-2">
            <div className="w-11 h-11 mx-auto rounded-full bg-slate-900/90 border border-slate-700 flex items-center justify-center">
              <CameraOff className="w-5 h-5 text-slate-500" />
            </div>
            <p className="text-xs text-slate-400">
              {cameraActive ? 'Chưa cấp quyền Webcam' : 'Thiên Nhãn đang tạm đóng'}
            </p>
          </div>
        )}

        {/* Warning overlay if Tam Ma */}
        {isTamMa && (
          <div className="absolute inset-x-2 bottom-2 p-2.5 rounded-lg bg-red-950/90 border border-red-500/80 backdrop-blur-sm flex items-center gap-2 animate-bounce">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            <div className="text-left min-w-0">
              <span className="text-xs font-bold text-red-100 block">⚠️ PHÁT HIỆN ĐIỆN THOẠI!</span>
              <span className="text-[10px] text-red-300">
                Độ chính xác {(phoneConfidence * 100).toFixed(0)}% • Mau đặt xuống để tiếp tục!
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
              Pháp trận tạm dừng • Quay lại ghế để tiếp tục hấp thụ linh khí!
            </span>
          </div>
        )}

        {modelLoading && (
          <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-cyan-300 text-xs gap-2">
            <Sparkles className="w-5 h-5 animate-spin" />
            <span>Đang nạp Thiên Nhãn AI...</span>
          </div>
        )}
      </div>

      {/* Focus Status Indicator */}
      <div>
        {status === 'NhapDinh' && (
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-emerald-950/45 border border-emerald-500/35 text-emerald-200 text-xs">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <span className="font-bold text-emerald-300 block leading-tight">Trạng thái: Nhập Định</span>
              <span className="text-[11px] text-emerald-200/80">Đang ngồi học ổn định, không có Tâm Ma</span>
            </div>
          </div>
        )}
        {status === 'TamMaXamNhap' && (
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-red-950/65 border border-red-500/60 text-red-100 text-xs">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <div className="min-w-0">
              <span className="font-bold text-red-200 block leading-tight">Cảnh báo: Tâm Ma Xâm Nhập</span>
              <span className="text-[11px] text-red-200/85">Phát hiện điện thoại — Pháp trận đã đóng băng!</span>
            </div>
          </div>
        )}
        {status === 'LyKhaiViTri' && (
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-amber-950/65 border border-amber-500/60 text-amber-100 text-xs">
            <UserX className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <span className="font-bold text-amber-200 block leading-tight">Cảnh báo: Ly Khai Vị Trí</span>
              <span className="text-[11px] text-amber-200/85">Đã tạm dừng Pomodoro — Quay lại ghế ngay!</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
