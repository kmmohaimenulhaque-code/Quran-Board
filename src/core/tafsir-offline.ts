import {
  TAFSIR_API_BASE,
  buildTafsirPreview,
  getEditionDirection,
  isEditionResyncDue,
  sanitizeTafsirHtml,
  type TafsirAyahResponse,
  type TafsirEditionRecord
} from './tafsir';

export interface StoredSurahTafsirPack {
  editionId: string;
  surah: number;
  languageCode: string;
  direction: 'ltr' | 'rtl';
  attribution: string;
  source: 'qf' | 'qul' | 'public_v4' | 'bundled';
  syncedAt: string;
  uniqueEntries: number;
  ayahCount: number;
  entries: Record<string, string>;
  ayahToEntry: Record<string, string>;
}

export interface TafsirEditionOfflineMeta {
  editionId: string;
  downloadedSurahs: number[];
  isFullBook: boolean;
  lastSyncedAt: string;
  totalAyahs: number;
}

export interface PackDownloadProgress {
  editionId: string;
  completedSurahs: number;
  totalSurahs: number;
  currentSurah: number;
  done: boolean;
}

const DB_NAME = 'quran-board-tafsir-offline-v1';
const DB_VERSION = 1;
const STORE_PACKS = 'surah_packs';
const META_STORAGE_KEY = 'quran-board-tafsir-offline-meta-v1';

// In-memory fallback when IndexedDB is unavailable (Node tests, strict private browsing).
const memoryPacks = new Map<string, StoredSurahTafsirPack>();

function packKey(editionId: string | number, surah: number): string {
  return `${String(editionId)}::${surah}`;
}

function loadMetaMap(): Record<string, TafsirEditionOfflineMeta> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveMetaMap(map: Record<string, TafsirEditionOfflineMeta>): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors.
  }
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_PACKS)) {
          db.createObjectStore(STORE_PACKS);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function putPack(pack: StoredSurahTafsirPack): Promise<void> {
  const key = packKey(pack.editionId, pack.surah);
  memoryPacks.set(key, pack);

  const db = await openDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_PACKS, 'readwrite');
        tx.objectStore(STORE_PACKS).put(pack, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
    db.close();
  }

  const metaMap = loadMetaMap();
  const existing = metaMap[pack.editionId] ?? {
    editionId: pack.editionId,
    downloadedSurahs: [],
    isFullBook: false,
    lastSyncedAt: pack.syncedAt,
    totalAyahs: 0
  };
  const surahSet = new Set(existing.downloadedSurahs);
  surahSet.add(pack.surah);
  const downloadedSurahs = Array.from(surahSet).sort((a, b) => a - b);

  metaMap[pack.editionId] = {
    editionId: pack.editionId,
    downloadedSurahs,
    isFullBook: downloadedSurahs.length >= 114,
    lastSyncedAt: pack.syncedAt,
    totalAyahs: existing.totalAyahs + pack.ayahCount
  };
  saveMetaMap(metaMap);
}

export async function getStoredSurahPack(
  editionId: string | number,
  surah: number
): Promise<StoredSurahTafsirPack | null> {
  const key = packKey(editionId, surah);
  if (memoryPacks.has(key)) return memoryPacks.get(key) ?? null;

  const db = await openDb();
  if (!db) return null;

  const result = await new Promise<StoredSurahTafsirPack | null>((resolve) => {
    try {
      const tx = db.transaction(STORE_PACKS, 'readonly');
      const req = tx.objectStore(STORE_PACKS).get(key);
      req.onsuccess = () => resolve((req.result as StoredSurahTafsirPack) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  db.close();

  if (result) memoryPacks.set(key, result);
  return result;
}

export async function readAyahFromOfflinePack(
  key: string,
  edition: TafsirEditionRecord
): Promise<TafsirAyahResponse | null> {
  const surah = Number(key.split(':')[0]);
  if (!Number.isInteger(surah) || surah < 1 || surah > 114) return null;

  const pack = await getStoredSurahPack(edition.id, surah);
  if (!pack) return null;

  const entryId = pack.ayahToEntry[key];
  const fullHtml = entryId ? pack.entries[entryId] ?? '' : '';
  if (!fullHtml) return null;

  const { previewText, isTruncated } = buildTafsirPreview(fullHtml, 420);
  return {
    key,
    editionId: String(edition.id),
    languageCode: pack.languageCode,
    direction: pack.direction,
    found: true,
    previewText,
    fullHtml,
    isTruncated,
    attribution: pack.attribution,
    source: pack.source,
    fetchedAt: pack.syncedAt
  };
}

export function getAllOfflineEditionMeta(): Record<string, TafsirEditionOfflineMeta> {
  return loadMetaMap();
}

export function isSurahPackDownloaded(editionId: string | number, surah: number): boolean {
  const meta = loadMetaMap()[String(editionId)];
  return Boolean(meta?.downloadedSurahs.includes(surah));
}

export function isEditionDownloaded(editionId: string | number): boolean {
  const meta = loadMetaMap()[String(editionId)];
  return Boolean(meta && meta.downloadedSurahs.length > 0);
}

export function isFullBookDownloaded(editionId: string | number): boolean {
  const meta = loadMetaMap()[String(editionId)];
  return Boolean(meta?.isFullBook);
}

export async function removeEditionOfflinePacks(editionId: string | number): Promise<void> {
  const id = String(editionId);
  const metaMap = loadMetaMap();
  const meta = metaMap[id];
  const surahs = meta?.downloadedSurahs ?? [];

  for (const s of surahs) {
    memoryPacks.delete(packKey(id, s));
  }

  const db = await openDb();
  if (db) {
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_PACKS, 'readwrite');
        const store = tx.objectStore(STORE_PACKS);
        for (const s of surahs) {
          store.delete(packKey(id, s));
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
    db.close();
  }

  delete metaMap[id];
  saveMetaMap(metaMap);
}

async function fetchSurahPackRemote(
  edition: TafsirEditionRecord,
  surah: number
): Promise<StoredSurahTafsirPack> {
  const editionId = String(edition.id);
  const bases: string[] = [];
  if (typeof window !== 'undefined' && window.location?.origin?.startsWith('http')) {
    const localOrigin = `${window.location.origin}/api/tafsir`;
    if (localOrigin !== TAFSIR_API_BASE) bases.push(localOrigin);
  }
  bases.push(TAFSIR_API_BASE);

  for (const base of bases) {
    try {
      const url = `${base}/pack?edition=${encodeURIComponent(editionId)}&surah=${surah}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) continue;
      const data = (await res.json()) as StoredSurahTafsirPack;
      if (data && data.entries && data.ayahToEntry) {
        return data;
      }
    } catch {
      // Try fallback.
    }
  }

  // Fallback to Quran.com public v4 API by chapter (sanitized & deduplicated client-side).
  const directUrl = `https://api.quran.com/api/v4/tafsirs/${encodeURIComponent(editionId)}/by_chapter/${surah}?per_page=300`;
  const directRes = await fetch(directUrl, { headers: { Accept: 'application/json' } });
  if (!directRes.ok) {
    throw new Error(`Pack download failed for ${editionId} surah ${surah} (HTTP ${directRes.status})`);
  }

  const payload = (await directRes.json()) as {
    tafsirs?: Array<{ verse_key?: string; text?: string }>;
  };

  const entries: Record<string, string> = {};
  const ayahToEntry: Record<string, string> = {};
  const seen = new Map<string, string>();
  let nextId = 0;

  for (const item of payload.tafsirs ?? []) {
    if (!item.verse_key) continue;
    const html = sanitizeTafsirHtml(item.text ?? '');
    if (!html) continue;
    let eid = seen.get(html);
    if (!eid) {
      eid = `e${nextId++}`;
      seen.set(html, eid);
      entries[eid] = html;
    }
    ayahToEntry[item.verse_key] = eid;
  }

  return {
    editionId,
    surah,
    languageCode: edition.languageCode,
    direction: edition.direction ?? getEditionDirection(edition.languageCode),
    attribution: edition.attribution,
    source: 'public_v4',
    syncedAt: new Date().toISOString(),
    uniqueEntries: nextId,
    ayahCount: Object.keys(ayahToEntry).length,
    entries,
    ayahToEntry
  };
}

export async function downloadSurahTafsirPack(
  edition: TafsirEditionRecord,
  surah: number,
  onProgress?: (p: PackDownloadProgress) => void
): Promise<StoredSurahTafsirPack> {
  const editionId = String(edition.id);
  const pack = await fetchSurahPackRemote(edition, surah);
  await putPack(pack);
  onProgress?.({
    editionId,
    completedSurahs: 1,
    totalSurahs: 1,
    currentSurah: surah,
    done: true
  });
  return pack;
}

export async function downloadFullBookTafsirPack(
  edition: TafsirEditionRecord,
  onProgress?: (p: PackDownloadProgress) => void,
  signal?: AbortSignal
): Promise<{ completedSurahs: number; totalSurahs: number }> {
  const editionId = String(edition.id);
  const meta = loadMetaMap()[editionId];
  const already = new Set(meta?.downloadedSurahs ?? []);
  const totalSurahs = 114;
  let completed = already.size;

  for (let surah = 1; surah <= totalSurahs; surah++) {
    if (signal?.aborted) break;
    if (already.has(surah)) continue;
    const pack = await fetchSurahPackRemote(edition, surah);
    await putPack(pack);
    completed += 1;
    onProgress?.({
      editionId,
      completedSurahs: completed,
      totalSurahs,
      currentSurah: surah,
      done: completed >= totalSurahs
    });
  }

  return { completedSurahs: completed, totalSurahs };
}

/**
 * Silent background 7-day re-sync for QF compliance.
 * Never blocks reading or audio playback, and never locks out offline users.
 */
export async function resyncStaleTafsirPacks(editions: TafsirEditionRecord[]): Promise<number> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 0;

  const metaMap = loadMetaMap();
  const byId = new Map(editions.map((e) => [String(e.id), e]));
  let syncedCount = 0;

  for (const [editionId, meta] of Object.entries(metaMap)) {
    if (!isEditionResyncDue(meta.lastSyncedAt)) continue;
    const edition = byId.get(editionId);
    if (!edition || edition.isShanENuzul) continue;

    // Quietly refresh up to 3 downloaded surahs per idle pass to stay light on bandwidth.
    for (const surah of meta.downloadedSurahs.slice(0, 3)) {
      try {
        const refreshed = await fetchSurahPackRemote(edition, surah);
        await putPack(refreshed);
        syncedCount += 1;
      } catch {
        // Silent failure: keep existing offline copy intact.
      }
    }
  }

  return syncedCount;
}
