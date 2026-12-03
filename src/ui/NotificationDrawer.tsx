import React from 'react';
import type { AppNotification } from '../core/notifications';
import type { UpdateInfo, UpdateProgress } from '../core/updater';
import {
  formatLocalizedDigits,
  getNotificationCopy,
  isRtlLanguage,
  type LangCode,
  type UiStrings
} from '../core/i18n';

interface NotificationDrawerProps {
  open: boolean;
  notifications: AppNotification[];
  updateInfo: UpdateInfo | null;
  updateProgress: UpdateProgress;
  lang: LangCode;
  strings: UiStrings;
  onStartUpdate: () => void;
  onOpenBookmarkId: (bookmarkId: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  open,
  notifications,
  updateInfo,
  updateProgress,
  lang,
  strings,
  onStartUpdate,
  onOpenBookmarkId,
  onMarkAllRead,
  onClearAll,
  onClose
}) => {
  const rtl = isRtlLanguage(lang);
  const copy = getNotificationCopy(lang);
  const isDownloading = updateProgress.phase === 'downloading' || updateProgress.phase === 'installing';

  return (
    <div
      className={`surah-sheet ${open ? 'open' : ''} ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''} lang-${lang}`}
      dir={rtl ? 'rtl' : 'ltr'}
      aria-label={copy.title}
    >
      <div className="surah-sheet-head">
        <img src="/favicon.png" alt="Logo" className="sheet-logo" />
        <span className="offline-header-title">
          {copy.title} (<bdi>{formatLocalizedDigits(notifications.length, lang)}</bdi>)
        </span>
        {notifications.length > 0 && (
          <button type="button" className="utility-text-btn" onClick={onMarkAllRead}>
            {copy.markAllRead}
          </button>
        )}
        <button type="button" className="surah-close-btn" onClick={onClose}>
          {strings.close}
        </button>
      </div>

      <div className="surah-list">
        {updateInfo?.available && (
          <div className="notif-card notif-card-update">
            <div className="notif-card-head">
              <span className="notif-card-title">
                <bdi>{copy.updateAvailableTitle(formatLocalizedDigits(updateInfo.latestVersion, lang))}</bdi>
              </span>
              <button
                type="button"
                className="offline-dl-btn"
                disabled={isDownloading}
                onClick={onStartUpdate}
              >
                {updateProgress.phase === 'installing'
                  ? copy.installing
                  : updateProgress.phase === 'downloading'
                  ? `${formatLocalizedDigits(updateProgress.pct, lang)}%`
                  : copy.updateNow}
              </button>
            </div>
            <div className="notif-card-body">
              <bdi>
                {copy.updateAvailableBody(
                  formatLocalizedDigits(updateInfo.currentVersion, lang),
                  formatLocalizedDigits(updateInfo.latestVersion, lang)
                )}
              </bdi>
            </div>
            {(updateProgress.phase === 'downloading' || updateProgress.phase === 'installing') && (
              <>
                <div className="offline-progress-track">
                  <div className="offline-progress-fill" style={{ width: `${updateProgress.pct}%` }} />
                </div>
                <div className="notif-progress-meta">
                  <span>{updateProgress.phase === 'installing' ? copy.installing : copy.downloading}</span>
                  <span>
                    <bdi>
                      {formatLocalizedDigits(updateProgress.downloadedMb, lang)} / {formatLocalizedDigits(updateProgress.totalMb, lang)} MB (
                      {formatLocalizedDigits(updateProgress.pct, lang)}%)
                    </bdi>
                  </span>
                </div>
              </>
            )}
            {updateProgress.phase === 'error' && updateProgress.errorMsg && (
              <div className="notif-card-err">{updateProgress.errorMsg}</div>
            )}
          </div>
        )}

        {notifications.length === 0 && !updateInfo?.available ? (
          <div className="bookmark-empty-state">{copy.empty}</div>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className={`notif-card ${n.read ? 'read' : 'unread'}`}>
              <div className="notif-card-head">
                <span className="notif-card-title">{n.title}</span>
                {n.kind === 'bookmark' && n.bookmarkId && (
                  <button
                    type="button"
                    className="offline-dl-btn"
                    onClick={() => {
                      onOpenBookmarkId(n.bookmarkId!);
                      onClose();
                    }}
                  >
                    {copy.openBookmark}
                  </button>
                )}
              </div>
              <div className="notif-card-body">
                <bdi>{n.body}</bdi>
              </div>
            </div>
          ))
        )}

        {notifications.length > 0 && (
          <button type="button" className="notif-clear-btn" onClick={onClearAll}>
            {copy.clear}
          </button>
        )}
      </div>
    </div>
  );
};
