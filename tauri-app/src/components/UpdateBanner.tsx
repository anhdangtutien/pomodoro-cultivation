import React, { useEffect, useState } from 'react';
import { Download, Sparkles, X, ExternalLink } from 'lucide-react';
import { checkForGitHubUpdate, openUpdateDownload, UpdateInfo } from '../services/updateService';

export const UpdateBanner: React.FC = () => {
  const [update, setUpdate] = useState<UpdateInfo | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let active = true;
    // Kiểm tra ngay khi mở app (trễ nhẹ 2.5s để không ảnh hưởng khởi động)
    const timer = setTimeout(() => {
      checkForGitHubUpdate().then((info) => {
        if (active && info) {
          setUpdate(info);
        }
      });
    }, 2500);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  if (!update || dismissed) return null;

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
          onClick={() => setDismissed(true)}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition"
          title="Để sau"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-[11px] text-slate-300 mt-2.5 line-clamp-3 leading-relaxed bg-black/40 p-2.5 rounded-xl border border-slate-800">
        {update.releaseNotes}
      </p>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => openUpdateDownload(update.downloadUrl)}
          className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:brightness-110 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-lg transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{update.assetName ? 'Tải Bộ Cài Mới' : 'Mở Trang Cập Nhật'}</span>
        </button>

        <button
          type="button"
          onClick={() => openUpdateDownload(update.releasePageUrl)}
          className="p-2 rounded-xl border border-slate-700 bg-black/50 hover:bg-slate-800 text-slate-300 hover:text-white transition"
          title="Xem chi tiết trên GitHub Releases"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
