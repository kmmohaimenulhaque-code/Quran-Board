export type NotificationKind = 'update' | 'bookmark' | 'offline' | 'info';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  read: boolean;
  createdAt: number;
  bookmarkId?: string;
}

export const NOTIF_READ_STORAGE_KEY = 'quran-board-notif-read-v1';

export function loadReadNotificationIds(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(NOTIF_READ_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export function saveReadNotificationIds(map: Record<string, boolean>): void {
  try {
    localStorage.setItem(NOTIF_READ_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}
