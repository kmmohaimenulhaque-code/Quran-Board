import type { NotifSoundId } from '../core/settings';

const SOUND_PATHS: Record<'soft-chime' | 'crystal-bell' | 'warm-wood', string> = {
  'soft-chime': '/audio/notif/soft-chime.mp3',
  'crystal-bell': '/audio/notif/crystal-bell.mp3',
  'warm-wood': '/audio/notif/warm-wood.mp3'
};

export async function playNotificationChime(
  soundId: NotifSoundId,
  customDataUrl: string | null
): Promise<void> {
  if (soundId === 'off') return;
  try {
    let src: string | null = null;
    if (soundId === 'custom') {
      src = customDataUrl;
    } else {
      const path = SOUND_PATHS[soundId];
      // Convert local /audio/ asset to blob URL for smooth playback across Linux Tauri & Web
      try {
        const res = await fetch(path);
        if (res.ok) {
          const blob = await res.blob();
          src = URL.createObjectURL(blob);
          const audio = new Audio(src);
          audio.onended = () => {
            if (src) URL.revokeObjectURL(src);
          };
          await audio.play();
          return;
        }
      } catch {
        src = path;
      }
    }
    if (!src) return;
    const audio = new Audio(src);
    await audio.play();
  } catch {
    // Ignore autoplay restriction errors prior to gesture
  }
}
