import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  formatLocalizedDigits,
  getBookmarkCopy,
  getSurahDisplayName,
  isRtlLanguage,
  type LangCode
} from '../core/i18n';

export interface BookmarkTapTarget {
  surahId: number;
  ayah: number;
  page: number;
}

interface BookmarkPopupProps {
  target: BookmarkTapTarget | null;
  lang: LangCode;
  ayahSaved: boolean;
  surahSaved: boolean;
  onToggleAyah: (target: BookmarkTapTarget) => void;
  onToggleSurah: (surahId: number) => void;
  onClose: () => void;
}

export const BookmarkPopup: React.FC<BookmarkPopupProps> = ({
  target,
  lang,
  ayahSaved,
  surahSaved,
  onToggleAyah,
  onToggleSurah,
  onClose
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!target) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onEsc, true);
    return () => window.removeEventListener('keydown', onEsc, true);
  }, [target, onClose]);

  if (!target || typeof document === 'undefined') return null;

  const rtl = isRtlLanguage(lang);
  const copy = getBookmarkCopy(lang);
  const surahName = getSurahDisplayName(target.surahId, lang);
  const surahNum = formatLocalizedDigits(target.surahId, lang);
  const ayahNum = formatLocalizedDigits(target.ayah, lang);

  return createPortal(
    <div
      className={`bookmark-popup-backdrop ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''} lang-${lang}`}
      onPointerDown={(e) => {
        if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
          onClose();
        }
      }}
    >
      <div
        ref={cardRef}
        className="bookmark-popup-card"
        role="dialog"
        aria-modal="true"
        aria-label={copy.popupTitle}
        dir={rtl ? 'rtl' : 'ltr'}
      >
        <div className="bookmark-popup-head">
          <span className="bookmark-popup-title">{copy.popupTitle}</span>
          <button type="button" className="bookmark-popup-close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="bookmark-popup-scope">
          <bdi>{copy.ayahLabel(surahName, surahNum, ayahNum)}</bdi>
        </div>

        <div className="bookmark-popup-actions">
          <button
            type="button"
            className={`bookmark-choice-btn ${ayahSaved ? 'saved' : ''}`}
            onClick={() => {
              onToggleAyah(target);
              onClose();
            }}
          >
            <span>{copy.bookmarkAyah}</span>
            <span className="bookmark-choice-badge">
              {ayahSaved ? copy.saved : `${surahNum}:${ayahNum}`}
            </span>
          </button>

          <button
            type="button"
            className={`bookmark-choice-btn ${surahSaved ? 'saved' : ''}`}
            onClick={() => {
              onToggleSurah(target.surahId);
              onClose();
            }}
          >
            <span>{copy.bookmarkSurah}</span>
            <span className="bookmark-choice-badge">
              {surahSaved ? copy.saved : surahName}
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
