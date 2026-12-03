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
    // Ignore permission errors on unsupported environments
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
        mod.sendNotification({ title, body });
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
