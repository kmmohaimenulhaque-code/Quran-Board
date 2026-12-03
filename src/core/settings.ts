export type WaqfMode = 'normal' | 'short' | 'off';

export interface AppSettings {
  autoCheckUpdates: boolean;
  clickSfx: boolean;
  waqfMode: WaqfMode;
  bookmarkReminders: boolean;
}

export const SETTINGS_STORAGE_KEY = 'quran-board-settings-v1';

export const DEFAULT_SETTINGS: AppSettings = {
  autoCheckUpdates: true,
  clickSfx: true,
  waqfMode: 'normal',
  bookmarkReminders: true
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      autoCheckUpdates: typeof parsed.autoCheckUpdates === 'boolean' ? parsed.autoCheckUpdates : true,
      clickSfx: typeof parsed.clickSfx === 'boolean' ? parsed.clickSfx : true,
      waqfMode:
        parsed.waqfMode === 'normal' || parsed.waqfMode === 'short' || parsed.waqfMode === 'off'
          ? parsed.waqfMode
          : 'normal',
      bookmarkReminders: typeof parsed.bookmarkReminders === 'boolean' ? parsed.bookmarkReminders : true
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
