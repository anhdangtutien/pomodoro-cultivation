import { getVersion } from '@tauri-apps/api/app';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { openUrl } from '@tauri-apps/plugin-opener';

const GITHUB_REPO = 'anhdangtutien/pomodoro-cultivation';
const FALLBACK_VERSION = '1.0.4';

export interface UpdateProgress {
  downloaded: number;
  total: number;
  percent: number;
  stage: 'downloading' | 'installing';
}

export interface UpdateInfo {
  currentVersion: string;
  latestVersion: string;
  releaseName: string;
  releaseNotes: string;
  downloadUrl: string;
  releasePageUrl: string;
  assetName?: string;
}

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export async function getCurrentAppVersion(): Promise<string> {
  if (isTauriRuntime()) {
    try {
      return await getVersion();
    } catch {
      return FALLBACK_VERSION;
    }
  }
  return FALLBACK_VERSION;
}

function parseSemver(v: string): [number, number, number] {
  const clean = v.trim().replace(/^v/i, '').split('-')[0];
  const parts = clean.split('.').map((n) => parseInt(n, 10) || 0);
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

export function isNewerVersion(latest: string, current: string): boolean {
  const [lMaj, lMin, lPat] = parseSemver(latest);
  const [cMaj, cMin, cPat] = parseSemver(current);
  if (lMaj !== cMaj) return lMaj > cMaj;
  if (lMin !== cMin) return lMin > cMin;
  return lPat > cPat;
}

function detectPlatformHint(): 'windows' | 'macos-arm' | 'macos-intel' | 'other' {
  const ua = navigator.userAgent.toLowerCase();
  const plat = (navigator.platform || '').toLowerCase();
  if (ua.includes('win') || plat.includes('win')) return 'windows';
  if (ua.includes('mac') || plat.includes('mac')) {
    // Apple Silicon thường không còn báo Intel, ưu tiên aarch64 làm mặc định macOS mới
    return ua.includes('intel') ? 'macos-intel' : 'macos-arm';
  }
  return 'other';
}

function pickBestAsset(
  assets: Array<{ name: string; browser_download_url: string }>
): { name: string; url: string } | null {
  if (!assets || assets.length === 0) return null;
  const os = detectPlatformHint();

  if (os === 'windows') {
    const exe = assets.find((a) => a.name.toLowerCase().endsWith('-setup.exe'))
      || assets.find((a) => a.name.toLowerCase().endsWith('.exe'))
      || assets.find((a) => a.name.toLowerCase().endsWith('.msi'));
    if (exe) return { name: exe.name, url: exe.browser_download_url };
  }

  if (os === 'macos-arm') {
    const dmg = assets.find((a) => a.name.toLowerCase().includes('aarch64') && a.name.toLowerCase().endsWith('.dmg'))
      || assets.find((a) => a.name.toLowerCase().endsWith('.dmg'));
    if (dmg) return { name: dmg.name, url: dmg.browser_download_url };
  }

  if (os === 'macos-intel') {
    const dmg = assets.find((a) => a.name.toLowerCase().includes('x64') && a.name.toLowerCase().endsWith('.dmg'))
      || assets.find((a) => a.name.toLowerCase().endsWith('.dmg'));
    if (dmg) return { name: dmg.name, url: dmg.browser_download_url };
  }

  return null;
}

/**
 * Kiểm tra phiên bản Release mới nhất trên GitHub repo anhdangtutien/pomodoro-cultivation
 */
export async function checkForGitHubUpdate(): Promise<UpdateInfo | null> {
  try {
    const currentVersion = await getCurrentAppVersion();
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    if (!res.ok) return null;
    const data = await res.json();
    const latestTag = String(data.tag_name || '').trim();
    if (!latestTag) return null;

    if (!isNewerVersion(latestTag, currentVersion)) {
      return null;
    }

    const bestAsset = pickBestAsset(Array.isArray(data.assets) ? data.assets : []);
    return {
      currentVersion,
      latestVersion: latestTag.replace(/^v/i, ''),
      releaseName: String(data.name || `Phiên bản ${latestTag}`),
      releaseNotes: String(data.body || 'Cải thiện hiệu năng, sửa lỗi và bổ sung tính năng mới.'),
      downloadUrl: bestAsset?.url || String(data.html_url),
      releasePageUrl: String(data.html_url),
      assetName: bestAsset?.name,
    };
  } catch {
    // Im lặng khi offline hoặc bị giới hạn rate limit
    return null;
  }
}

export async function openUpdateDownload(url: string): Promise<void> {
  if (isTauriRuntime()) {
    await openUrl(url);
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

export function canAutoInstallInApp(): boolean {
  return isTauriRuntime() && detectPlatformHint() === 'windows';
}

export async function installUpdateInApp(
  update: UpdateInfo,
  onProgress?: (p: UpdateProgress) => void
): Promise<void> {
  const unlisten = await listen<UpdateProgress>('update-download-progress', (ev) => {
    if (onProgress && ev.payload) {
      onProgress(ev.payload);
    }
  });
  try {
    await invoke('download_and_install_update', {
      downloadUrl: update.downloadUrl,
      assetName: update.assetName || 'PomodoroCultivation-setup.exe',
    });
  } finally {
    unlisten();
  }
}
