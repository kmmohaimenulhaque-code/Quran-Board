export const APP_VERSION = '2.6.4';
export const LAST_SEEN_VERSION_KEY = 'quran-board-last-seen-version-v1';
const GITHUB_LATEST_JSON = 'https://github.com/kmmohaimenulhaque-code/Quran-Board/releases/latest/download/latest.json';
const GITHUB_LATEST_API = 'https://api.github.com/repos/kmmohaimenulhaque-code/Quran-Board/releases/latest';
const RELEASE_DOWNLOAD_BASE = 'https://github.com/kmmohaimenulhaque-code/Quran-Board/releases/download';

let inFlightUpdateCheck: Promise<UpdateInfo | null> | null = null;

export type RuntimePlatform = 'desktop' | 'android' | 'ios' | 'web';

export interface UpdateInfo {
  available: boolean;
  currentVersion: string;
  latestVersion: string;
  notes: string;
  releaseUrl: string;
  assetUrl: string | null;
  assetName: string | null;
  platform: RuntimePlatform;
  tauriUpdateHandle?: unknown;
}

export interface UpdateProgress {
  phase: 'idle' | 'checking' | 'downloading' | 'installing' | 'done' | 'error';
  pct: number;
  downloadedMb: string;
  totalMb: string;
  errorMsg?: string;
}

export function detectRuntimePlatform(): RuntimePlatform {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return 'web';
  const ua = navigator.userAgent || '';
  const isTauri = '__TAURI_INTERNALS__' in window || '__TAURI__' in window;
  if (/Android/i.test(ua)) return 'android';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (isTauri) return 'desktop';
  return 'web';
}

export function normalizeVersion(v: string): string {
  return v.trim().replace(/^v/i, '');
}

export function compareSemver(a: string, b: string): number {
  const pa = normalizeVersion(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = normalizeVersion(b).split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

export function checkPostUpdateNotice(): string | null {
  try {
    const prev = localStorage.getItem(LAST_SEEN_VERSION_KEY);
    localStorage.setItem(LAST_SEEN_VERSION_KEY, APP_VERSION);
    if (prev && compareSemver(APP_VERSION, prev) > 0) {
      return APP_VERSION;
    }
    return null;
  } catch {
    return null;
  }
}

interface GithubAsset {
  name?: string;
  browser_download_url?: string;
}

interface GithubReleaseResponse {
  tag_name?: string;
  body?: string;
  html_url?: string;
  assets?: GithubAsset[];
}

function deterministicAssetForPlatform(latest: string, platform: RuntimePlatform): { url: string | null; name: string | null } {
  const tag = `v${latest}`;
  if (platform === 'android') {
    const name = `Quran-Board-android-universal-${tag}.apk`;
    return { url: `${RELEASE_DOWNLOAD_BASE}/${tag}/${name}`, name };
  }
  if (platform === 'ios') {
    const name = `Quran-Board-ios-unsigned-${tag}.ipa`;
    return { url: `${RELEASE_DOWNLOAD_BASE}/${tag}/${name}`, name };
  }
  return { url: null, name: null };
}

export async function checkForAppUpdate(): Promise<UpdateInfo | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  if (inFlightUpdateCheck) return inFlightUpdateCheck;

  inFlightUpdateCheck = (async () => {
    const platform = detectRuntimePlatform();

    if (platform === 'desktop') {
      try {
        const mod = await import('@tauri-apps/plugin-updater');
        const update = await mod.check();
        if (update && update.available) {
          return {
            available: true,
            currentVersion: APP_VERSION,
            latestVersion: normalizeVersion(update.version),
            notes: update.body ?? '',
            releaseUrl: 'https://github.com/kmmohaimenulhaque-code/Quran-Board/releases/latest',
            assetUrl: null,
            assetName: null,
            platform: 'desktop',
            tauriUpdateHandle: update
          };
        }
      } catch {
        // Fallback to rate-limit-free latest.json CDN check
      }
    }

    if (platform === 'android') {
      try {
        const androidBridge = (window as unknown as {
          QuranBoardAndroid?: { checkLatestReleaseNative?: () => string };
        }).QuranBoardAndroid;
        if (androidBridge?.checkLatestReleaseNative) {
          const raw = androidBridge.checkLatestReleaseNative();
          const data = JSON.parse(raw || '{}') as {
            version?: string;
            notes?: string;
            apkReady?: boolean;
            apkUrl?: string;
            apkName?: string;
          };
          const latest = normalizeVersion(data.version ?? '');
          if (latest) {
            const isNewer = compareSemver(latest, APP_VERSION) > 0;
            return {
              available: isNewer && Boolean(data.apkReady),
              currentVersion: APP_VERSION,
              latestVersion: latest,
              notes: (data.notes ?? '').slice(0, 220),
              releaseUrl: `https://github.com/kmmohaimenulhaque-code/Quran-Board/releases/tag/v${latest}`,
              assetUrl: data.apkUrl ?? null,
              assetName: data.apkName ?? null,
              platform: 'android'
            };
          }
        }
      } catch {
        // Fall through to Web/API check
      }
    }

    // 1. Rate-limit-free GitHub Release CDN latest.json (avoids 60 req/hr IP cap during background polling)
    let cdnLatest = '';
    let cdnNotes = '';
    try {
      const cdnRes = await fetch(GITHUB_LATEST_JSON, {
        cache: 'no-store',
        signal: AbortSignal.timeout(6500)
      });
      if (cdnRes.ok) {
        const cdnData = (await cdnRes.json()) as { version?: string; notes?: string };
        cdnLatest = normalizeVersion(cdnData.version ?? '');
        cdnNotes = (cdnData.notes ?? '').slice(0, 220);
        if (cdnLatest && compareSemver(cdnLatest, APP_VERSION) <= 0) {
          return {
            available: false,
            currentVersion: APP_VERSION,
            latestVersion: cdnLatest,
            notes: cdnNotes,
            releaseUrl: 'https://github.com/kmmohaimenulhaque-code/Quran-Board/releases/latest',
            assetUrl: null,
            assetName: null,
            platform
          };
        }
      }
    } catch {
      // Fallback to GitHub Releases API below
    }

    // 2. Only hit GitHub Releases API when a newer version is detected or CDN manifest was unavailable
    try {
      const res = await fetch(GITHUB_LATEST_API, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(6500)
      });
      if (res.ok) {
        const data = (await res.json()) as GithubReleaseResponse;
        const latest = normalizeVersion(data.tag_name ?? '');
        if (latest) {
          const available = compareSemver(latest, APP_VERSION) > 0;
          const assets = Array.isArray(data.assets) ? data.assets : [];

          let picked: GithubAsset | undefined;
          if (platform === 'android') {
            picked = assets.find((a) => a.name?.endsWith('.apk'));
          } else if (platform === 'ios') {
            picked = assets.find((a) => a.name?.endsWith('.ipa'));
          } else if (platform === 'desktop') {
            const ua = navigator.userAgent || '';
            if (/Win/i.test(ua)) picked = assets.find((a) => a.name?.endsWith('.exe') || a.name?.endsWith('.msi'));
            else if (/Mac/i.test(ua)) picked = assets.find((a) => a.name?.endsWith('.dmg'));
            else picked = assets.find((a) => a.name?.endsWith('.AppImage'));
          }

          const assetReady = platform === 'android' ? Boolean(picked?.browser_download_url) : true;
          return {
            available: available && assetReady,
            currentVersion: APP_VERSION,
            latestVersion: latest,
            notes: (data.body ?? '').slice(0, 220),
            releaseUrl: data.html_url || 'https://github.com/kmmohaimenulhaque-code/Quran-Board/releases/latest',
            assetUrl: picked?.browser_download_url ?? null,
            assetName: picked?.name ?? null,
            platform
          };
        }
      }
    } catch {
      // Fall through to deterministic CDN fallback if cdnLatest was newer
    }

    if (cdnLatest && compareSemver(cdnLatest, APP_VERSION) > 0) {
      const det = deterministicAssetForPlatform(cdnLatest, platform);
      let assetExists = true;
      if (platform === 'android' && det.url) {
        try {
          const headRes = await fetch(det.url, { method: 'HEAD', signal: AbortSignal.timeout(4500) });
          assetExists = headRes.ok;
        } catch {
          assetExists = false;
        }
      }
      return {
        available: assetExists,
        currentVersion: APP_VERSION,
        latestVersion: cdnLatest,
        notes: cdnNotes,
        releaseUrl: `${RELEASE_DOWNLOAD_BASE.replace('/download', '')}/tag/v${cdnLatest}`,
        assetUrl: det.url,
        assetName: det.name,
        platform
      };
    }

    return null;
  })();

  try {
    return await inFlightUpdateCheck;
  } finally {
    inFlightUpdateCheck = null;
  }
}

export async function downloadAndInstallUpdate(
  info: UpdateInfo,
  onProgress: (p: UpdateProgress) => void
): Promise<void> {
  try {
    // 1. Desktop Tauri native signed silent updater -> downloads, installs, and relaunches in-app
    if (info.platform === 'desktop' && info.tauriUpdateHandle) {
      const handle = info.tauriUpdateHandle as {
        downloadAndInstall: (
          cb: (ev: { event: string; data?: { contentLength?: number; chunkLength?: number } }) => void
        ) => Promise<void>;
      };
      let total = 0;
      let downloaded = 0;
      onProgress({ phase: 'downloading', pct: 0, downloadedMb: '0.0', totalMb: '0.0' });

      await handle.downloadAndInstall((ev) => {
        if (ev.event === 'Started') {
          total = ev.data?.contentLength ?? 0;
        } else if (ev.event === 'Progress') {
          downloaded += ev.data?.chunkLength ?? 0;
          const pct = total > 0 ? Math.min(99, Math.round((downloaded / total) * 100)) : 50;
          onProgress({
            phase: 'downloading',
            pct,
            downloadedMb: (downloaded / 1048576).toFixed(1),
            totalMb: total > 0 ? (total / 1048576).toFixed(1) : '?'
          });
        } else if (ev.event === 'Finished') {
          onProgress({
            phase: 'installing',
            pct: 100,
            downloadedMb: (downloaded / 1048576).toFixed(1),
            totalMb: total > 0 ? (total / 1048576).toFixed(1) : (downloaded / 1048576).toFixed(1)
          });
        }
      });

      const proc = await import('@tauri-apps/plugin-process');
      await proc.relaunch();
      onProgress({ phase: 'done', pct: 100, downloadedMb: '0', totalMb: '0' });
      return;
    }

    // 2. Android System DownloadManager (survives app switching & screen lock) + Fallback Rust Downloader
    if (info.platform === 'android' && ('__TAURI_INTERNALS__' in window || '__TAURI__' in window)) {
      if (!info.assetUrl) {
        onProgress({ phase: 'error', pct: 0, downloadedMb: '0.0', totalMb: '0.0', errorMsg: 'APK asset not published yet' });
        return;
      }
      onProgress({ phase: 'downloading', pct: 0, downloadedMb: '0.0', totalMb: '0.0' });
      const androidBridge = (window as unknown as {
        QuranBoardAndroid?: {
          startBackgroundApkUpdate?: (url: string, title: string, desc: string) => string;
          pollApkDownloadProgress?: () => string;
        };
      }).QuranBoardAndroid;

      if (androidBridge?.startBackgroundApkUpdate && androidBridge?.pollApkDownloadProgress) {
        const dlId = androidBridge.startBackgroundApkUpdate(
          info.assetUrl,
          `Quran-Board v${info.latestVersion}`,
          `v${info.latestVersion}`
        );
        if (dlId && dlId !== '-1') {
          await new Promise<void>((resolve, reject) => {
            const timer = window.setInterval(() => {
              try {
                const raw = androidBridge.pollApkDownloadProgress?.() || '{}';
                const st = JSON.parse(raw) as {
                  status?: string;
                  pct?: number;
                  downloadedBytes?: number;
                  totalBytes?: number;
                };
                if (st.status === 'running' || st.status === 'pending') {
                  onProgress({
                    phase: 'downloading',
                    pct: st.pct ?? 0,
                    downloadedMb: ((st.downloadedBytes ?? 0) / 1048576).toFixed(1),
                    totalMb: (st.totalBytes ?? 0) > 0 ? ((st.totalBytes ?? 0) / 1048576).toFixed(1) : '?'
                  });
                } else if (st.status === 'successful') {
                  window.clearInterval(timer);
                  onProgress({
                    phase: 'done',
                    pct: 100,
                    downloadedMb: ((st.downloadedBytes ?? 0) / 1048576).toFixed(1),
                    totalMb: ((st.totalBytes ?? st.downloadedBytes ?? 0) / 1048576).toFixed(1)
                  });
                  resolve();
                } else if (st.status === 'failed') {
                  window.clearInterval(timer);
                  reject(new Error('Background download failed'));
                }
              } catch {
                // Keep polling
              }
            }, 450);
          });
          return;
        }
      }
      const { invoke } = await import('@tauri-apps/api/core');
      const { listen } = await import('@tauri-apps/api/event');

      const unlisten = await listen<{ pct: number; downloaded_bytes: number; total_bytes: number }>(
        'android-update-progress',
        (ev) => {
          const d = ev.payload;
          onProgress({
            phase: d.pct >= 100 ? 'installing' : 'downloading',
            pct: d.pct,
            downloadedMb: (d.downloaded_bytes / 1048576).toFixed(1),
            totalMb: d.total_bytes > 0 ? (d.total_bytes / 1048576).toFixed(1) : '?'
          });
        }
      );

      try {
        const apkLocalPath = await invoke<string>('download_android_apk', { url: info.assetUrl });
        const bridge = (window as unknown as { QuranBoardAndroid?: { installApk: (p: string) => void } }).QuranBoardAndroid;
        if (bridge && typeof bridge.installApk === 'function') {
          bridge.installApk(apkLocalPath);
          onProgress({ phase: 'done', pct: 100, downloadedMb: '0', totalMb: '0' });
        } else {
          window.open(info.assetUrl, '_blank', 'noopener,noreferrer');
          onProgress({ phase: 'done', pct: 100, downloadedMb: '0', totalMb: '0' });
        }
      } finally {
        unlisten();
      }
      return;
    }

    // 3. Web / PWA: refresh Service Worker in-place
    if (info.platform === 'web') {
      onProgress({ phase: 'installing', pct: 100, downloadedMb: '0', totalMb: '0' });
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
      window.location.reload();
      return;
    }

    // 4. Fallback (Desktop without updater sig / iOS / Android browser)
    if (info.assetUrl && info.platform !== 'ios') {
      window.open(info.assetUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.open(info.releaseUrl, '_blank', 'noopener,noreferrer');
    }
    onProgress({ phase: 'done', pct: 100, downloadedMb: '0', totalMb: '0' });
  } catch (err) {
    onProgress({
      phase: 'error',
      pct: 0,
      downloadedMb: '0.0',
      totalMb: '0.0',
      errorMsg: err instanceof Error ? err.message : 'Update failed'
    });
  }
}
