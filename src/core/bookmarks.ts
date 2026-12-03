export interface QuranBookmark {
  id: string;
  type: 'ayah' | 'surah';
  surahId: number;
  ayah?: number;
  page: number;
  createdAt: number;
}

export const BOOKMARKS_STORAGE_KEY = 'quran-board-bookmarks-v1';

export function makeBookmarkId(type: 'ayah' | 'surah', surahId: number, ayah?: number): string {
  return type === 'ayah' ? `ayah:${surahId}:${ayah ?? 1}` : `surah:${surahId}`;
}

export function loadBookmarks(): QuranBookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (b): b is QuranBookmark =>
        Boolean(b) &&
        typeof b.id === 'string' &&
        (b.type === 'ayah' || b.type === 'surah') &&
        typeof b.surahId === 'number' &&
        typeof b.page === 'number'
    );
  } catch {
    return [];
  }
}

export function saveBookmarks(items: QuranBookmark[]): void {
  try {
    localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function toggleAyahBookmark(
  items: QuranBookmark[],
  surahId: number,
  ayah: number,
  page: number
): { next: QuranBookmark[]; added: boolean } {
  const id = makeBookmarkId('ayah', surahId, ayah);
  const exists = items.some((b) => b.id === id);
  const next = exists
    ? items.filter((b) => b.id !== id)
    : [{ id, type: 'ayah' as const, surahId, ayah, page, createdAt: Date.now() }, ...items];
  saveBookmarks(next);
  return { next, added: !exists };
}

export function toggleSurahBookmark(
  items: QuranBookmark[],
  surahId: number,
  startPage: number
): { next: QuranBookmark[]; added: boolean } {
  const id = makeBookmarkId('surah', surahId);
  const exists = items.some((b) => b.id === id);
  const next = exists
    ? items.filter((b) => b.id !== id)
    : [{ id, type: 'surah' as const, surahId, page: startPage, createdAt: Date.now() }, ...items];
  saveBookmarks(next);
  return { next, added: !exists };
}

export function removeBookmarkById(items: QuranBookmark[], id: string): QuranBookmark[] {
  const next = items.filter((b) => b.id !== id);
  saveBookmarks(next);
  return next;
}
