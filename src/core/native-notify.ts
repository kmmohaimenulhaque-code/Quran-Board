import { detectRuntimePlatform } from './updater';

export async function requestOsNotificationPermission(): Promise<boolean> {
  const platform = detectRuntimePlatform();
  try {
    if (platform === 'android') {
      const bridge = (window as unknown as {
        QuranBoardAndroid?: { requestNotificationPermission?: () => void };
      }).QuranBoardAndroid;
      bridge?.requestNotificationPermission?.();
      return true;
    }

    if (platform === 'desktop') {
      const mod = await import('@tauri-apps/plugin-notification');
      let granted = await mod.isPermissionGranted();
      if (!granted) {
        const perm = await mod.requestPermission();
        granted = perm === 'granted';
      }
      return granted;
    }

    if (typeof Notification !== 'undefined') {
      if (Notification.permission === 'granted') return true;
      if (Notification.permission !== 'denied') {
        const res = await Notification.requestPermission();
        return res === 'granted';
      }
    }
  } catch {
    // Ignore permission errors
  }
  return false;
}

export async function sendOsNotification(title: string, body: string): Promise<void> {
  const platform = detectRuntimePlatform();
  try {
    if (platform === 'android') {
      const bridge = (window as unknown as {
        QuranBoardAndroid?: { postNotification?: (t: string, b: string) => void };
      }).QuranBoardAndroid;
      bridge?.postNotification?.(title, body);
      return;
    }

    if (platform === 'desktop') {
      const mod = await import('@tauri-apps/plugin-notification');
      const granted = await mod.isPermissionGranted();
      if (granted) {
        let iconPath: string | undefined;
        try {
          const { resolveResource } = await import('@tauri-apps/api/path');
          iconPath = await resolveResource('icons/128x128.png');
        } catch {
          iconPath = undefined;
        }
        mod.sendNotification(iconPath ? { title, body, icon: iconPath } : { title, body });
      }
      return;
    }

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/icons/icon-192.png' });
    }
  } catch {
    // Ignore OS notification dispatch errors
  }
}

export function updateAndroidBackgroundSync(title: string, body: string, pct: number): void {
  try {
    const bridge = (window as unknown as {
      QuranBoardAndroid?: { startOrUpdateSyncService?: (t: string, b: string, p: number) => void };
    }).QuranBoardAndroid;
    bridge?.startOrUpdateSyncService?.(title, body, pct);
  } catch {
    // Ignore outside Android
  }
}

export function stopAndroidBackgroundSync(): void {
  try {
    const bridge = (window as unknown as {
      QuranBoardAndroid?: { stopSyncService?: () => void };
    }).QuranBoardAndroid;
    bridge?.stopSyncService?.();
  } catch {
    // Ignore outside Android
  }
}
