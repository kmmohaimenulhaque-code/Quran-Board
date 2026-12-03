import React from 'react';
import type { QuranBookmark } from '../core/bookmarks';
import {
  formatLocalizedDigits,
  getBookmarkCopy,
  getSurahDisplayName,
  isRtlLanguage,
  type LangCode,
  type UiStrings
} from '../core/i18n';

interface BookmarkDrawerProps {
  open: boolean;
  bookmarks: QuranBookmark[];
  lang: LangCode;
  strings: UiStrings;
  onSelectBookmark: (bm: QuranBookmark) => void;
  onRemoveBookmark: (id: string) => void;
  onClose: () => void;
}

export const BookmarkDrawer: React.FC<BookmarkDrawerProps> = ({
  open,
  bookmarks,
  lang,
  strings,
  onSelectBookmark,
  onRemoveBookmark,
  onClose
}) => {
  const rtl = isRtlLanguage(lang);
  const copy = getBookmarkCopy(lang);

  return (
    <div
      className={`surah-sheet ${open ? 'open' : ''} ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''} lang-${lang}`}
      dir={rtl ? 'rtl' : 'ltr'}
      aria-label={copy.title}
    >
      <div className="surah-sheet-head">
        <img src="/favicon.png" alt="Logo" className="sheet-logo" />
        <span className="offline-header-title">
          {copy.title} (<bdi>{formatLocalizedDigits(bookmarks.length, lang)}</bdi>)
        </span>
        <button type="button" className="surah-close-btn" onClick={onClose}>
          {strings.close}
        </button>
      </div>

      <div className="surah-list">
        {bookmarks.length === 0 ? (
          <div className="bookmark-empty-state">{copy.empty}</div>
        ) : (
          bookmarks.map((bm) => {
            const surahName = getSurahDisplayName(bm.surahId, lang);
            const surahNum = formatLocalizedDigits(bm.surahId, lang, 3);
            const pageTag = copy.pageTag(formatLocalizedDigits(bm.page, lang, 3));
            const title =
              bm.type === 'ayah' && bm.ayah !== undefined
                ? copy.ayahLabel(surahName, formatLocalizedDigits(bm.surahId, lang), formatLocalizedDigits(bm.ayah, lang))
                : copy.surahLabel(surahName, surahNum);

            return (
              <div key={bm.id} className="bookmark-row">
                <button
                  type="button"
                  className="bookmark-row-main"
                  onClick={() => {
                    onSelectBookmark(bm);
                    onClose();
                  }}
                >
                  <span className="bookmark-row-icon" aria-hidden="true">
                    {bm.type === 'ayah' ? '◈' : '▤'}
                  </span>
                  <span className="bookmark-row-title">
                    <bdi>{title}</bdi>
                  </span>
                  <span className="bookmark-row-page">
                    <bdi>{pageTag}</bdi>
                  </span>
                </button>
                <button
                  type="button"
                  className="bookmark-row-del"
                  aria-label={copy.remove}
                  title={copy.remove}
                  onClick={() => onRemoveBookmark(bm.id)}
                >
                  ×
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
