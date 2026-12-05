import React, { useEffect, useState } from 'react';
import { Download, Sparkles, X, ExternalLink, RefreshCw } from 'lucide-react';
import {
  canAutoInstallInApp,
  checkForGitHubUpdate,
  installUpdateInApp,
  openUpdateDownload,
  UpdateInfo,
  UpdateProgress,
} from '../services/updateService';

export const UpdateBanner: React.FC = () => {
  const [update, setUpdate] = useState<UpdateInfo | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [progress, setProgress] = useState<UpdateProgress | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    // Kiểm tra ngay khi mở app (trễ nhẹ 2.5s để không ảnh hưởng khởi động)
    const timer = setTimeout(() => {
      checkForGitHubUpdate().then((info) => {
        if (!active || !info) return;
        setUpdate(info);
        // Nếu bản Release mới vừa tạo nhưng bộ cài .exe đang build trên CI (chưa có assetName), tự kiểm tra lại mỗi 30s
        if (canAutoInstallInApp() && !info.assetName) {
          pollTimer = setInterval(() => {
            checkForGitHubUpdate().then((nextInfo) => {
              if (!active || !nextInfo) return;
              setUpdate(nextInfo);
              if (nextInfo.assetName && pollTimer) {
                clearInterval(pollTimer);
                pollTimer = null;
              }
            });
          }, 30000);
        }
      });
    }, 2500);

    return () => {
      active = false;
      clearTimeout(timer);
      if (pollTimer) clearInterval(pollTimer);
    };
  }, []);

  if (!update || dismissed) return null;

  const autoInstallSupported = canAutoInstallInApp() && Boolean(update.assetName);

  const handlePrimaryUpdate = async () => {
    if (!autoInstallSupported) {
      await openUpdateDownload(update.downloadUrl);
      return;
    }
    setErrorMsg(null);
    setInstalling(true);
    setProgress({ downloaded: 0, total: 0, percent: 0, stage: 'downloading' });
    try {
      await installUpdateInApp(update, (p) => setProgress(p));
    } catch (err) {
      setInstalling(false);
      setErrorMsg(err instanceof Error ? err.message : String(err));
    }
  };

  return (
    <div className="fixed bottom-12 right-4 z-50 w-80 sm:w-96 rounded-2xl border border-amber-400/60 bg-[#081311]/95 backdrop-blur-xl shadow-[0_0_35px_rgba(245,158,11,0.3)] p-4 text-slate-100">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider font-extrabold text-amber-300 block">
              Có Phiên Bản Mới!
            </span>
            <h3 className="text-xs font-black text-white leading-tight">
              v{update.currentVersion} ➔ v{update.latestVersion}
            </h3>
          </div>
        </div>

        <button
          type="button"
          disabled={installing}
          onClick={() => setDismissed(true)}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition"
          title="Để sau"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-[11px] text-slate-300 mt-2.5 line-clamp-3 leading-relaxed bg-black/40 p-2.5 rounded-xl border border-slate-800">
        {update.releaseNotes}
      </p>

      {canAutoInstallInApp() && !update.assetName && (
        <div className="mt-2 text-[10px] text-amber-200/90 bg-amber-950/40 border border-amber-500/35 rounded-xl px-2.5 py-1.5">
          ⏳ Bộ cài tự động đang được build trên server, sẽ tự bật nút <strong>Tự Động Cập Nhật Ngay</strong> khi hoàn tất...
        </div>
      )}

      {installing && (
        <div className="mt-2.5 space-y-1.5 bg-black/50 p-2.5 rounded-xl border border-amber-500/35">
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-200">
            <span className="flex items-center gap-1.5">
              <RefreshCw className="w-3 h-3 animate-spin" />
              {progress?.stage === 'installing'
                ? 'Đang tự động cài đặt & khởi động lại...'
                : `Đang tải v${update.latestVersion}...`}
            </span>
            <span className="font-mono text-amber-300">{progress?.percent ?? 0}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-200"
              style={{ width: `${Math.max(4, progress?.percent ?? 0)}%` }}
            />
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mt-2 text-[11px] text-rose-300 bg-rose-950/50 border border-rose-500/40 rounded-xl px-2.5 py-2">
          Lỗi tự động cập nhật: {errorMsg}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          disabled={installing}
          onClick={handlePrimaryUpdate}
          className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg transition"
        >
          {installing ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          <span>
            {installing
              ? 'Đang Cập Nhật...'
              : autoInstallSupported
              ? '⚡ Tự Động Cập Nhật Ngay'
              : update.assetName
              ? 'Tải Bộ Cài Mới'
              : 'Mở Trang Cập Nhật'}
          </span>
        </button>

        <button
          type="button"
          disabled={installing}
          onClick={() => openUpdateDownload(update.releasePageUrl)}
          className="p-2 rounded-xl border border-slate-700 bg-black/50 hover:bg-slate-800 disabled:opacity-40 text-slate-300 hover:text-white transition"
          title="Xem chi tiết trên GitHub Releases"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
