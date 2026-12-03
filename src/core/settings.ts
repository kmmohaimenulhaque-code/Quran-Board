export interface AppSettings {
  autoCheckUpdates: boolean;
  clickSfx: boolean;
  bookmarkReminders: boolean;
  readingMode: boolean;
}

export const SETTINGS_STORAGE_KEY = 'quran-board-settings-v1';

export const DEFAULT_SETTINGS: AppSettings = {
  autoCheckUpdates: true,
  clickSfx: true,
  bookmarkReminders: true,
  readingMode: false
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      autoCheckUpdates: typeof parsed.autoCheckUpdates === 'boolean' ? parsed.autoCheckUpdates : true,
      clickSfx: typeof parsed.clickSfx === 'boolean' ? parsed.clickSfx : true,
      bookmarkReminders: typeof parsed.bookmarkReminders === 'boolean' ? parsed.bookmarkReminders : true,
      readingMode: typeof parsed.readingMode === 'boolean' ? parsed.readingMode : false
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(next: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}
