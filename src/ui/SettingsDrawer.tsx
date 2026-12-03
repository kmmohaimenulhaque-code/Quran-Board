import React from 'react';
import type { AppSettings, WaqfMode } from '../core/settings';
import type { UpdateInfo, UpdateProgress } from '../core/updater';
import { SLATE_LINE_PRESETS } from '../core/slate-metrics';
import {
  formatLocalizedDigits,
  getNotificationCopy,
  getSettingsCopy,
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
  onClose
}) => {
  const rtl = isRtlLanguage(lang);
  const copy = getSettingsCopy(lang);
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

          <div className="settings-row">
            <span className="settings-label">{copy.waqfPause}</span>
            <div className="settings-seg-group">
              {(['normal', 'short', 'off'] as WaqfMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`settings-seg-btn ${settings.waqfMode === m ? 'active' : ''}`}
                  onClick={() => onUpdateSettings({ waqfMode: m })}
                >
                  {m === 'normal' ? copy.waqfNormal : m === 'short' ? copy.waqfShort : copy.waqfOff}
                </button>
              ))}
            </div>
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
