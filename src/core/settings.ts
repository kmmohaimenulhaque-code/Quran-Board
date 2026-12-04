import type { LangCode } from './i18n';
import type { TranslationMode } from './translations';

export type NotifSoundId = 'off' | 'soft-chime' | 'crystal-bell' | 'warm-wood' | 'custom';

export interface AppSettings {
  autoCheckUpdates: boolean;
  autoUpdate: boolean;
  clickSfx: boolean;
  bookmarkReminders: boolean;
  osNotifications: boolean;
  readingMode: boolean;
  notifSound: NotifSoundId;
  customNotifSoundDataUrl: string | null;
  translationMode: TranslationMode;
  translationEditions: Partial<Record<LangCode, string>>;
}

export const SETTINGS_STORAGE_KEY = 'quran-board-settings-v1';

export const DEFAULT_SETTINGS: AppSettings = {
  autoCheckUpdates: true,
  autoUpdate: false,
  clickSfx: true,
  bookmarkReminders: true,
  osNotifications: true,
  readingMode: false,
  notifSound: 'soft-chime',
  customNotifSoundDataUrl: null,
  translationMode: 'off',
  translationEditions: {}
};

const VALID_SOUNDS = new Set<NotifSoundId>(['off', 'soft-chime', 'crystal-bell', 'warm-wood', 'custom']);
const VALID_TR_MODES = new Set<TranslationMode>(['off', 'ayah']);

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      autoCheckUpdates: typeof parsed.autoCheckUpdates === 'boolean' ? parsed.autoCheckUpdates : true,
      autoUpdate: typeof parsed.autoUpdate === 'boolean' ? parsed.autoUpdate : false,
      clickSfx: typeof parsed.clickSfx === 'boolean' ? parsed.clickSfx : true,
      bookmarkReminders: typeof parsed.bookmarkReminders === 'boolean' ? parsed.bookmarkReminders : true,
      osNotifications: typeof parsed.osNotifications === 'boolean' ? parsed.osNotifications : true,
      readingMode: typeof parsed.readingMode === 'boolean' ? parsed.readingMode : false,
      notifSound: parsed.notifSound && VALID_SOUNDS.has(parsed.notifSound) ? parsed.notifSound : 'soft-chime',
      customNotifSoundDataUrl: typeof parsed.customNotifSoundDataUrl === 'string' ? parsed.customNotifSoundDataUrl : null,
      translationMode: parsed.translationMode && VALID_TR_MODES.has(parsed.translationMode) ? parsed.translationMode : (String(parsed.translationMode) === 'both' ? 'ayah' : 'off'),
      translationEditions: parsed.translationEditions && typeof parsed.translationEditions === 'object' ? parsed.translationEditions : {}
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
