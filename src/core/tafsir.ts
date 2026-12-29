import {
  EXTRA_JALALAYN_EDITIONS,
  SHAN_E_NUZUL_SNAPSHOT,
  VERIFIED_QF_CATALOG_SNAPSHOT,
  getEditionDirection,
  groupEditionsByBook,
  type TafsirBookGroup,
  type TafsirEditionRecord,
  type TafsirSourceType
} from '../../api/_lib/catalog-data';
import {
  buildTafsirPreview,
  cleanTrailingStrayTags,
  sanitizeTafsirHtml
} from '../../api/_lib/sanitize-tafsir';

export type { TafsirBookGroup, TafsirEditionRecord, TafsirSourceType };
export {
  EXTRA_JALALAYN_EDITIONS,
  SHAN_E_NUZUL_SNAPSHOT,
  VERIFIED_QF_CATALOG_SNAPSHOT,
  buildTafsirPreview,
  cleanTrailingStrayTags,
  getEditionDirection,
  groupEditionsByBook,
  sanitizeTafsirHtml
};

export const TAFSIR_API_BASE = 'https://quran-board.vercel.app/api/tafsir';
export const TAFSIR_RESYNC_INTERVAL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (QF policy)
export const TAFSIR_BOOKMARKS_STORAGE_KEY = 'quran-board-tafsir-bookmarks-v1';
export const TAFSIR_LAST_SELECTION_KEY = 'quran-board-tafsir-last-v1';
export const AL_WAHIDI_KNOWN_GAPS = new Set(['2:218']);

export interface TafsirCatalogPayload {
  version: string;
  sourceMode: 'qf_oauth' | 'public_v4' | 'snapshot' | 'bundled';
  fetchedAt: string;
  resyncIntervalDays: number;
  editionCount: number;
  books: TafsirBookGroup[];
  editions: TafsirEditionRecord[];
  shanENuzul: TafsirBookGroup[];
}

export interface TafsirAyahResponse {
  key: string;
  editionId: string;
  languageCode: string;
  direction: 'ltr' | 'rtl';
  found: boolean;
  emptyReason?: 'dataset_pending' | 'no_report' | 'known_gap' | 'offline' | 'error';
  previewText: string;
  fullHtml: string;
  isTruncated: boolean;
  attribution: string;
  licenseNote?: string;
  source: TafsirSourceType;
  fetchedAt: string;
  grading?: string;
}

export interface TafsirBookmark {
  id: string; // `${key}::${editionId}`
  key: string; // e.g. "1:4"
  surahId: number;
  ayah: number;
  editionId: string;
  bookSlug: string;
  bookTitle: string;
  languageCode: string;
  languageName: string;
  savedAt: string;
}

export interface LastTafsirSelection {
  bookSlug: string;
  editionId: string;
  languageCode: string;
}

interface BundledAsbabJson {
  editionId: string;
  languageCode: string;
  direction: 'rtl';
  source: TafsirSourceType;
  attribution: string;
  totalAyahs: number;
  uniqueEntries: number;
  entries: Record<string, string>;
  ayahToEntry: Record<string, string>;
}

let inMemoryCatalog: TafsirCatalogPayload | null = null;
let bundledAsbabArCache: BundledAsbabJson | null = null;

function buildFallbackCatalog(): TafsirCatalogPayload {
  const merged = [...VERIFIED_QF_CATALOG_SNAPSHOT, ...EXTRA_JALALAYN_EDITIONS];
  return {
    version: '2.8.1',
    sourceMode: 'bundled',
    fetchedAt: new Date().toISOString(),
    resyncIntervalDays: 7,
    editionCount: merged.length,
    books: groupEditionsByBook(merged),
    editions: merged,
    shanENuzul: groupEditionsByBook(SHAN_E_NUZUL_SNAPSHOT)
  };
}

function getApiBaseCandidates(): string[] {
  if (typeof window !== 'undefined' && window.location?.origin?.startsWith('http')) {
    const localOrigin = `${window.location.origin}/api/tafsir`;
    if (localOrigin !== TAFSIR_API_BASE) {
      return [localOrigin, TAFSIR_API_BASE];
    }
  }
  return [TAFSIR_API_BASE];
}

export async function loadTafsirCatalog(forceRefresh = false): Promise<TafsirCatalogPayload> {
  if (inMemoryCatalog && !forceRefresh) return inMemoryCatalog;

  // 1. Try dynamic serverless catalog endpoint first.
  for (const base of getApiBaseCandidates()) {
    try {
      const res = await fetch(`${base}/catalog`, { headers: { Accept: 'application/json' } });
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) continue;
      const data = (await res.json()) as TafsirCatalogPayload;
      if (Array.isArray(data.books) && data.books.length > 0) {
        inMemoryCatalog = data;
        return data;
      }
    } catch {
      // Try next candidate or bundled fallback.
    }
  }

  // 2. Try bundled static catalog JSON served from /public/tafsir/catalog.json.
  if (typeof fetch === 'function') {
    try {
      const bundledRes = await fetch('/tafsir/catalog.json', { headers: { Accept: 'application/json' } });
      if (bundledRes.ok) {
        const data = (await bundledRes.json()) as TafsirCatalogPayload;
        if (Array.isArray(data.books) && data.books.length > 0) {
          inMemoryCatalog = data;
          return data;
        }
      }
    } catch {
      // Fall through to in-memory snapshot.
    }
  }

  const fallback = buildFallbackCatalog();
  inMemoryCatalog = fallback;
  return fallback;
}

async function loadBundledAsbabArabic(): Promise<BundledAsbabJson | null> {
  if (bundledAsbabArCache) return bundledAsbabArCache;
  if (typeof fetch !== 'function') return null;
  try {
    const res = await fetch('/tafsir/asbab-al-nuzul-ar.json', { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    const data = (await res.json()) as BundledAsbabJson;
    if (data && data.entries && data.ayahToEntry) {
      bundledAsbabArCache = data;
      return data;
    }
  } catch {
    return null;
  }
  return null;
}

async function fetchSpa5kDirect(
  key: string,
  slug: string,
  edition: TafsirEditionRecord
): Promise<TafsirAyahResponse> {
  const [surahStr, ayahStr] = key.split(':');
  const surahNum = Number(surahStr);
  const ayahNum = Number(ayahStr);
  const editionId = String(edition.id);

  try {
    const url = `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${slug}/${surahNum}.json`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) {
      return {
        key,
        editionId,
        languageCode: edition.languageCode,
        direction: edition.direction,
        found: false,
        emptyReason: res.status === 404 ? 'no_report' : 'offline',
        previewText: '',
        fullHtml: '',
        isTruncated: false,
        attribution: edition.attribution,
        licenseNote: edition.licenseNote,
        source: edition.source,
        fetchedAt: new Date().toISOString()
      };
    }

    const payload = (await res.json()) as
      | Array<{ ayah?: number; text?: string }>
      | { ayahs?: Array<{ ayah?: number; text?: string }> };
    const items = Array.isArray(payload) ? payload : payload.ayahs ?? [];
    const hit = items.find((item) => Number(item.ayah) === ayahNum);
    const fullHtml = sanitizeTafsirHtml(hit?.text ?? '');

    if (!fullHtml) {
      return {
        key,
        editionId,
        languageCode: edition.languageCode,
        direction: edition.direction,
        found: false,
        emptyReason: 'no_report',
        previewText: '',
        fullHtml: '',
        isTruncated: false,
        attribution: edition.attribution,
        licenseNote: edition.licenseNote,
        source: edition.source,
        fetchedAt: new Date().toISOString()
      };
    }

    const { previewText, isTruncated } = buildTafsirPreview(fullHtml, 420);
    return {
      key,
      editionId,
      languageCode: edition.languageCode,
      direction: edition.direction,
      found: true,
      previewText,
      fullHtml,
      isTruncated,
      attribution: edition.attribution,
      licenseNote: edition.licenseNote,
      source: edition.source,
      fetchedAt: new Date().toISOString()
    };
  } catch {
    return {
      key,
      editionId,
      languageCode: edition.languageCode,
      direction: edition.direction,
      found: false,
      emptyReason: 'offline',
      previewText: '',
      fullHtml: '',
      isTruncated: false,
      attribution: edition.attribution,
      licenseNote: edition.licenseNote,
      source: edition.source,
      fetchedAt: new Date().toISOString()
    };
  }
}

export async function fetchAyahTafsirOnline(
  key: string,
  edition: TafsirEditionRecord
): Promise<TafsirAyahResponse> {
  const editionId = String(edition.id);

  // Known absent ayah in both Arabic & English Al-Wahidi datasets (2:218) — label honestly.
  if (edition.isShanENuzul && AL_WAHIDI_KNOWN_GAPS.has(key)) {
    return {
      key,
      editionId,
      languageCode: edition.languageCode,
      direction: edition.direction,
      found: false,
      emptyReason: 'known_gap',
      previewText: '',
      fullHtml: '',
      isTruncated: false,
      attribution: edition.attribution,
      licenseNote: edition.licenseNote,
      source: edition.source,
      fetchedAt: new Date().toISOString()
    };
  }

  // 1. Arabic Al-Wahidi is bundled offline (564 ayahs, Quranpedia licence-clean).
  if (editionId === 'asbab-al-wahidi-ar') {
    const bundled = await loadBundledAsbabArabic();
    if (bundled) {
      const eid = bundled.ayahToEntry[key];
      const rawText = eid ? bundled.entries[eid] ?? '' : '';
      const fullHtml = sanitizeTafsirHtml(rawText);
      if (!fullHtml) {
        return {
          key,
          editionId,
          languageCode: 'ar',
          direction: 'rtl',
          found: false,
          emptyReason: 'no_report',
          previewText: '',
          fullHtml: '',
          isTruncated: false,
          attribution: edition.attribution,
          source: 'quranpedia',
          fetchedAt: new Date().toISOString()
        };
      }
      const { previewText, isTruncated } = buildTafsirPreview(fullHtml, 420);
      return {
        key,
        editionId,
        languageCode: 'ar',
        direction: 'rtl',
        found: true,
        previewText,
        fullHtml,
        isTruncated,
        attribution: edition.attribution,
        source: 'quranpedia',
        fetchedAt: new Date().toISOString()
      };
    }
  }

  // 2. Try serverless proxy endpoint (/api/tafsir/ayah).
  for (const base of getApiBaseCandidates()) {
    try {
      const url = `${base}/ayah?key=${encodeURIComponent(key)}&edition=${encodeURIComponent(editionId)}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) continue;
      const data = (await res.json()) as TafsirAyahResponse;
      if (data && typeof data.fullHtml === 'string') {
        if (data.found) {
          const cleaned = sanitizeTafsirHtml(data.fullHtml);
          const { previewText, isTruncated } = buildTafsirPreview(cleaned, 420);
          return { ...data, fullHtml: cleaned, previewText, isTruncated };
        }
        return data;
      }
    } catch {
      // Fall through to direct fallback.
    }
  }

  // 3. Direct client fallbacks for Jalalayn & English Al-Wahidi.
  if (editionId === 'asbab-al-wahidi-en') {
    return fetchSpa5kDirect(key, 'en-asbab-al-nuzul-by-al-wahidi', edition);
  }
  if (editionId === 'jalalayn-en') {
    return fetchSpa5kDirect(key, 'en-al-jalalayn', edition);
  }
  if (editionId === 'jalalayn-id') {
    return fetchSpa5kDirect(key, 'in-tafsir-jalalayn', edition);
  }
  if (editionId === 'jalalayn-ar') {
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/ayah/${encodeURIComponent(key)}/ar.jalalayn`);
      if (res.ok) {
        const payload = (await res.json()) as { data?: { text?: string } };
        const fullHtml = sanitizeTafsirHtml(payload.data?.text ?? '');
        const { previewText, isTruncated } = buildTafsirPreview(fullHtml, 420);
        return {
          key,
          editionId,
          languageCode: 'ar',
          direction: 'rtl',
          found: fullHtml.length > 0,
          emptyReason: fullHtml.length > 0 ? undefined : 'no_report',
          previewText,
          fullHtml,
          isTruncated,
          attribution: edition.attribution,
          source: 'alquran_cloud',
          fetchedAt: new Date().toISOString()
        };
      }
    } catch {
      // Offline.
    }
  }

  // 4. Direct read from public Quran.com v4 API for numeric QF editions.
  try {
    const directUrl = `https://api.quran.com/api/v4/tafsirs/${encodeURIComponent(editionId)}/by_ayah/${encodeURIComponent(key)}`;
    const directRes = await fetch(directUrl, { headers: { Accept: 'application/json' } });
    if (directRes.ok) {
      const payload = (await directRes.json()) as { tafsir?: { text?: string; resource_name?: string } };
      const fullHtml = sanitizeTafsirHtml(payload.tafsir?.text ?? '');
      const { previewText, isTruncated } = buildTafsirPreview(fullHtml, 420);
      return {
        key,
        editionId,
        languageCode: edition.languageCode,
        direction: edition.direction,
        found: fullHtml.length > 0,
        emptyReason: fullHtml.length > 0 ? undefined : 'no_report',
        previewText,
        fullHtml,
        isTruncated,
        attribution: edition.attribution || payload.tafsir?.resource_name || edition.bookTitle,
        source: 'public_v4',
        fetchedAt: new Date().toISOString()
      };
    }
  } catch {
    // Offline or network error.
  }

  return {
    key,
    editionId,
    languageCode: edition.languageCode,
    direction: edition.direction,
    found: false,
    emptyReason: 'offline',
    previewText: '',
    fullHtml: '',
    isTruncated: false,
    attribution: edition.attribution,
    licenseNote: edition.licenseNote,
    source: edition.source,
    fetchedAt: new Date().toISOString()
  };
}

export function makeTafsirBookmarkId(key: string, editionId: string | number): string {
  return `${key}::${String(editionId)}`;
}

export function loadTafsirBookmarks(): TafsirBookmark[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(TAFSIR_BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTafsirBookmarks(bookmarks: TafsirBookmark[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(TAFSIR_BOOKMARKS_STORAGE_KEY, JSON.stringify(bookmarks));
  } catch {
    // Ignore storage quota errors.
  }
}

export function isTafsirBookmarked(key: string, editionId: string | number, list?: TafsirBookmark[]): boolean {
  const id = makeTafsirBookmarkId(key, editionId);
  const items = list ?? loadTafsirBookmarks();
  return items.some((b) => b.id === id);
}

export function toggleTafsirBookmark(input: {
  surahId: number;
  ayah: number;
  edition: TafsirEditionRecord;
}): { bookmarked: boolean; bookmarks: TafsirBookmark[] } {
  const key = `${input.surahId}:${input.ayah}`;
  const editionId = String(input.edition.id);
  const id = makeTafsirBookmarkId(key, editionId);
  const existing = loadTafsirBookmarks();
  const idx = existing.findIndex((b) => b.id === id);

  let next: TafsirBookmark[];
  let bookmarked: boolean;
  if (idx >= 0) {
    next = existing.filter((b) => b.id !== id);
    bookmarked = false;
  } else {
    const entry: TafsirBookmark = {
      id,
      key,
      surahId: input.surahId,
      ayah: input.ayah,
      editionId,
      bookSlug: input.edition.bookSlug,
      bookTitle: input.edition.bookTitle,
      languageCode: input.edition.languageCode,
      languageName: input.edition.languageName,
      savedAt: new Date().toISOString()
    };
    next = [entry, ...existing];
    bookmarked = true;
  }

  saveTafsirBookmarks(next);
  return { bookmarked, bookmarks: next };
}

export function loadLastTafsirSelection(): LastTafsirSelection | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(TAFSIR_LAST_SELECTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastTafsirSelection>;
    if (parsed.bookSlug && parsed.editionId && parsed.languageCode) {
      return {
        bookSlug: String(parsed.bookSlug),
        editionId: String(parsed.editionId),
        languageCode: String(parsed.languageCode)
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveLastTafsirSelection(selection: LastTafsirSelection): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(TAFSIR_LAST_SELECTION_KEY, JSON.stringify(selection));
  } catch {
    // Ignore storage quota errors.
  }
}

export function isEditionResyncDue(lastSyncedAtIso: string | null | undefined, nowMs = Date.now()): boolean {
  if (!lastSyncedAtIso) return true;
  const parsed = Date.parse(lastSyncedAtIso);
  if (Number.isNaN(parsed)) return true;
  return nowMs - parsed >= TAFSIR_RESYNC_INTERVAL_MS;
}

export function sortEditionsAppLangFirst(
  editions: TafsirEditionRecord[],
  appLang: string
): TafsirEditionRecord[] {
  const normalizedApp = (appLang || '').toLowerCase().split('-')[0];
  return [...editions].sort((a, b) => {
    const aMatch = a.languageCode.toLowerCase() === normalizedApp ? 0 : 1;
    const bMatch = b.languageCode.toLowerCase() === normalizedApp ? 0 : 1;
    if (aMatch !== bMatch) return aMatch - bMatch;
    return a.languageCode.localeCompare(b.languageCode);
  });
}
