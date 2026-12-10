import React, { useRef } from 'react';
import type { AppSettings, NotifSoundId } from '../core/settings';
import type { UpdateInfo, UpdateProgress } from '../core/updater';
import { SLATE_LINE_PRESETS } from '../core/slate-metrics';
import {
  formatLocalizedDigits,
  getNotificationCopy,
  getReadingModeCopy,
  getSettingsCopy,
  getOsNotifCopy,
  getUpdateSoundFeedCopy,
  isRtlLanguage,
  LANGUAGE_OPTIONS,
  type LangCode,
  type UiStrings
} from '../core/i18n';

interface SettingsDrawerProps {
  open: boolean;
  settings: AppSettings;
  appVersion: string;
  updateInfo: UpdateInfo | null;
  updateProgress: UpdateProgress;
  slateLines: number;
  textScale: number;
  lang: LangCode;
  strings: UiStrings;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onCheckUpdates: () => void;
  onStartUpdate: () => void;
  onSetSlateLines: (lines: number) => void;
  onStepTextScale: (delta: 1 | -1) => void;
  onSelectLanguage: (code: LangCode) => void;
  onPreviewNotifSound: (id: NotifSoundId) => void;
  onToggleOsNotifications: () => void;
  onClose: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  settings,
  appVersion,
  updateInfo,
  updateProgress,
  slateLines,
  textScale,
  lang,
  strings,
  onUpdateSettings,
  onCheckUpdates,
  onStartUpdate,
  onSetSlateLines,
  onStepTextScale,
  onSelectLanguage,
  onPreviewNotifSound,
  onToggleOsNotifications,
  onClose
}) => {
  const rtl = isRtlLanguage(lang);
  const copy = getSettingsCopy(lang);
  const rmCopy = getReadingModeCopy(lang);
  const uCopy = getUpdateSoundFeedCopy(lang);
  const osCopy = getOsNotifCopy(lang);
  const soundInputRef = useRef<HTMLInputElement>(null);
  const nCopy = getNotificationCopy(lang);
  const scalePct = Math.round(textScale * 100);
  const isDownloading = updateProgress.phase === 'downloading' || updateProgress.phase === 'installing';

  return (
    <div
      className={`surah-sheet ${open ? 'open' : ''} ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''} lang-${lang}`}
      dir={rtl ? 'rtl' : 'ltr'}
      aria-label={copy.title}
    >
      <div className="surah-sheet-head">
        <img src="/favicon.png" alt="Logo" className="sheet-logo" />
        <span className="offline-header-title">{copy.title}</span>
        <button type="button" className="surah-close-btn" onClick={onClose}>
          {strings.close}
        </button>
      </div>

      <div className="surah-list">
        <div className="offline-section-label">{copy.updatesSection}</div>
        <div className="settings-card">
          <div className="settings-row">
            <span className="settings-label">{copy.autoCheckUpdates}</span>
            <button
              type="button"
              className={`settings-toggle ${settings.autoCheckUpdates ? 'on' : ''}`}
              onClick={() => onUpdateSettings({ autoCheckUpdates: !settings.autoCheckUpdates })}
            >
              {settings.autoCheckUpdates ? copy.on : copy.off}
            </button>
          </div>
          <div className="settings-row">
            <span className="settings-label">{uCopy.autoUpdateLabel}</span>
            <button
              type="button"
              className={`settings-toggle ${settings.autoUpdate ? 'on' : ''}`}
              onClick={() => onUpdateSettings({ autoUpdate: !settings.autoUpdate })}
            >
              {settings.autoUpdate ? copy.on : copy.off}
            </button>
          </div>
          <div className="settings-row">
            <span className="settings-label">
              {copy.versionLabel} <bdi>{formatLocalizedDigits(appVersion, lang)}</bdi>
            </span>
            {updateInfo?.available ? (
              <button type="button" className="offline-dl-btn" disabled={isDownloading} onClick={onStartUpdate}>
                {isDownloading
                  ? `${formatLocalizedDigits(updateProgress.pct, lang)}%`
                  : `${nCopy.updateNow} (${formatLocalizedDigits(updateInfo.latestVersion, lang)})`}
              </button>
            ) : (
              <button
                type="button"
                className="offline-dl-btn"
                disabled={updateProgress.phase === 'checking'}
                onClick={onCheckUpdates}
              >
                {updateProgress.phase === 'checking' ? copy.checking : copy.checkUpdatesNow}
              </button>
            )}
          </div>
          {(updateProgress.phase === 'downloading' || updateProgress.phase === 'installing') && (
            <div className="offline-progress-track">
              <div className="offline-progress-fill" style={{ width: `${updateProgress.pct}%` }} />
            </div>
          )}
          {updateProgress.phase === 'error' && updateProgress.errorMsg && (
            <div className="notif-card-err">{updateProgress.errorMsg}</div>
          )}
        </div>

        <div className="offline-section-label" style={{ marginTop: '10px' }}>{copy.playbackSection}</div>
        <div className="settings-card">
          <div className="settings-row">
            <span className="settings-label">{copy.clickSfx}</span>
            <button
              type="button"
              className={`settings-toggle ${settings.clickSfx ? 'on' : ''}`}
              onClick={() => onUpdateSettings({ clickSfx: !settings.clickSfx })}
            >
              {settings.clickSfx ? copy.on : copy.off}
            </button>
          </div>

          <div className="settings-row settings-row-col">
            <div className="settings-row-inline">
              <span className="settings-label">{uCopy.notifSoundLabel}</span>
              <div className="settings-seg-group">
                <button
                  type="button"
                  className="settings-seg-btn"
                  onClick={() => soundInputRef.current?.click()}
                >
                  {uCopy.uploadLabel}
                </button>
                <button
                  type="button"
                  className="settings-seg-btn"
                  disabled={settings.notifSound === 'off'}
                  onClick={() => onPreviewNotifSound(settings.notifSound)}
                  aria-label="Preview notification sound"
                >
                  <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true" style={{ display: 'block' }}>
                    <path d="M4 2.75a.75.75 0 0 1 1.14-.64l8.25 5.25a.75.75 0 0 1 0 1.28l-8.25 5.25A.75.75 0 0 1 4 13.25V2.75Z" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="settings-seg-group settings-sound-pills">
              {(
                [
                  ['off', uCopy.soundOff],
                  ['soft-chime', uCopy.soundSoftChime],
                  ['crystal-bell', uCopy.soundCrystalBell],
                  ['warm-wood', uCopy.soundWarmWood],
                  ...(settings.customNotifSoundDataUrl ? [['custom', uCopy.soundCustom]] : [])
                ] as Array<[NotifSoundId, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`settings-seg-btn ${settings.notifSound === id ? 'active' : ''}`}
                  onClick={() => {
                    onUpdateSettings({ notifSound: id });
                    onPreviewNotifSound(id);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              ref={soundInputRef}
              type="file"
              accept="audio/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const dataUrl = typeof reader.result === 'string' ? reader.result : null;
                  if (dataUrl) {
                    onUpdateSettings({ notifSound: 'custom', customNotifSoundDataUrl: dataUrl });
                    onPreviewNotifSound('custom');
                  }
                };
                reader.readAsDataURL(file);
                e.target.value = '';
              }}
            />
          </div>

          <div className="settings-row">
            <span className="settings-label">{osCopy.osNotificationsLabel}</span>
            <button
              type="button"
              className={`settings-toggle ${settings.osNotifications ? 'on' : ''}`}
              onClick={onToggleOsNotifications}
            >
              {settings.osNotifications ? copy.on : copy.off}
            </button>
          </div>

          <div className="settings-row">
            <span className="settings-label">{copy.bookmarkReminders}</span>
            <button
              type="button"
              className={`settings-toggle ${settings.bookmarkReminders ? 'on' : ''}`}
              onClick={() => onUpdateSettings({ bookmarkReminders: !settings.bookmarkReminders })}
            >
              {settings.bookmarkReminders ? copy.on : copy.off}
            </button>
          </div>
        </div>

        <div className="offline-section-label" style={{ marginTop: '10px' }}>{copy.displaySection}</div>
        <div className="settings-card">
          <div className="settings-row">
            <span className="settings-label settings-label-icon"><svg viewBox="0 0 24 24" className="book-icon-svg" aria-hidden="true">
              <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v15.5a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 1 2 16.5v-11Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v15.5a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 0 22 16.5v-11Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            </svg><span>{rmCopy.title}</span></span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.readingMode}
              className={`settings-toggle ${settings.readingMode ? 'on' : ''}`}
              onClick={() => onUpdateSettings({ readingMode: !settings.readingMode })}
            >
              {settings.readingMode ? copy.on : copy.off}
            </button>
          </div>
          <div className="settings-row">
            <span className="settings-label">{copy.slateLines}</span>
            <div className="settings-seg-group">
              {SLATE_LINE_PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`settings-seg-btn ${slateLines === n ? 'active' : ''}`}
                  onClick={() => onSetSlateLines(n)}
                >
                  <bdi>{formatLocalizedDigits(n, lang)}</bdi>
                </button>
              ))}
            </div>
          </div>

          <div className="settings-row">
            <span className="settings-label">{copy.textSize}</span>
            <div className="settings-seg-group">
              <button type="button" className="settings-seg-btn" onClick={() => onStepTextScale(-1)}>
                A−
              </button>
              <span className="settings-scale-readout">
                <bdi>{formatLocalizedDigits(scalePct, lang)}%</bdi>
              </span>
              <button type="button" className="settings-seg-btn" onClick={() => onStepTextScale(1)}>
                A+
              </button>
            </div>
          </div>

          <div className="settings-row">
            <span className="settings-label">{copy.languageLabel}</span>
            <select
              className="settings-lang-select"
              value={lang}
              onChange={(e) => onSelectLanguage(e.target.value as LangCode)}
              aria-label={copy.languageLabel}
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
