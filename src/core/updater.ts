export const APP_VERSION = '2.1.2';
const GITHUB_LATEST_API = 'https://api.github.com/repos/kmmohaimenulhaque-code/Quran-Board/releases/latest';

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

export async function checkForAppUpdate(): Promise<UpdateInfo | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
  const platform = detectRuntimePlatform();

  // 1. Try native Tauri v2 desktop updater first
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
      // Fallback gracefully to GitHub Releases API check if updater pubkey isn't configured yet
    }
  }

  // 2. GitHub Releases API check (Android, iOS, Web, or Desktop fallback)
  try {
    const res = await fetch(GITHUB_LATEST_API, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(6500)
    });
    if (!res.ok) return null;
    const data = (await res.json()) as GithubReleaseResponse;
    const latest = normalizeVersion(data.tag_name ?? '');
    if (!latest) return null;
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

    return {
      available,
      currentVersion: APP_VERSION,
      latestVersion: latest,
      notes: (data.body ?? '').slice(0, 220),
      releaseUrl: data.html_url || 'https://github.com/kmmohaimenulhaque-code/Quran-Board/releases/latest',
      assetUrl: picked?.browser_download_url ?? null,
      assetName: picked?.name ?? null,
      platform
    };
  } catch {
    return null;
  }
}

export async function downloadAndInstallUpdate(
  info: UpdateInfo,
  onProgress: (p: UpdateProgress) => void
): Promise<void> {
  try {
    // Desktop Tauri native signed silent updater -> downloads, installs, and relaunches in-app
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

    // Web / PWA: refresh Service Worker in-place without leaving the app
    if (info.platform === 'web') {
      onProgress({ phase: 'installing', pct: 100, downloadedMb: '0', totalMb: '0' });
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
      window.location.reload();
      return;
    }

    // Android / Fallback: stream asset inside app with live progress, then trigger download/installer
    if (info.assetUrl) {
      onProgress({ phase: 'downloading', pct: 0, downloadedMb: '0.0', totalMb: '0.0' });
      const res = await fetch(info.assetUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const total = Number(res.headers.get('content-length') || 0);
      const reader = res.body?.getReader();
      const chunks: Uint8Array[] = [];
      let downloaded = 0;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            downloaded += value.byteLength;
            const pct = total > 0 ? Math.min(99, Math.round((downloaded / total) * 100)) : 50;
            onProgress({
              phase: 'downloading',
              pct,
              downloadedMb: (downloaded / 1048576).toFixed(1),
              totalMb: total > 0 ? (total / 1048576).toFixed(1) : '?'
            });
          }
        }
      }

      const blob = new Blob(chunks as BlobPart[], {
        type: info.assetName?.endsWith('.apk') ? 'application/vnd.android.package-archive' : 'application/octet-stream'
      });
      const blobUrl = URL.createObjectURL(blob);
      onProgress({
        phase: 'done',
        pct: 100,
        downloadedMb: (downloaded / 1048576).toFixed(1),
        totalMb: total > 0 ? (total / 1048576).toFixed(1) : (downloaded / 1048576).toFixed(1)
      });

      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = info.assetName || `Quran-Board-v${info.latestVersion}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      return;
    }

    // iOS or no direct asset: open release page
    window.open(info.releaseUrl, '_blank', 'noopener,noreferrer');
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
