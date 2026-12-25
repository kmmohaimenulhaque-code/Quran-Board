import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  formatLocalizedDigits,
  getBookmarkCopy,
  getReadingModeCopy,
  getSettingsCopy,
  getSurahDisplayName,
  isRtlLanguage,
  type LangCode
} from '../core/i18n';
import { getWordUiCopy } from '../core/word-morphology-i18n';

export interface HoldActionTarget {
  surahId: number;
  ayah: number;
  page: number;
}

interface ReadingModePanelProps {
  open: boolean;
  readingMode: boolean;
  target: HoldActionTarget;
  ayahSaved: boolean;
  surahSaved: boolean;
  lang: LangCode;
  onToggleReadingMode: () => void;
  onToggleBookmarkAyah: (target: HoldActionTarget) => void;
  onToggleBookmarkSurah: (surahId: number) => void;
  onClose: () => void;
}

export const ReadingModePanel: React.FC<ReadingModePanelProps> = ({
  open,
  readingMode,
  target,
  ayahSaved,
  surahSaved,
  lang,
  onToggleReadingMode,
  onToggleBookmarkAyah,
  onToggleBookmarkSurah,
  onClose
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onEsc, true);
    return () => window.removeEventListener('keydown', onEsc, true);
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const rtl = isRtlLanguage(lang);
  const copy = getReadingModeCopy(lang);
  const sCopy = getSettingsCopy(lang);
  const bCopy = getBookmarkCopy(lang);
  const wCopy = getWordUiCopy(lang);
  const surahName = getSurahDisplayName(target.surahId, lang);
  const surahNum = formatLocalizedDigits(target.surahId, lang);
  const ayahNum = formatLocalizedDigits(target.ayah, lang);
  const pageNum = formatLocalizedDigits(target.page, lang, 3);
  const scopeLabel = `${copy.pageDivider(pageNum, surahName)} · ${surahNum}:${ayahNum}`;

  return createPortal(
    <div
      className={`liquid-glass-backdrop ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''} lang-${lang}`}
      onPointerDown={(e) => {
        if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
          onClose();
        }
      }}
    >
      <div
        ref={cardRef}
        className="liquid-glass-card"
        role="dialog"
        aria-modal="true"
        aria-label={wCopy.holdMenuTitle}
        dir={rtl ? 'rtl' : 'ltr'}
      >
        <div className="liquid-glass-specular" aria-hidden="true" />
        <div className="liquid-glass-header">
          <span className="liquid-glass-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="book-icon-svg" aria-hidden="true">
              <path
                d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v15.5a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 1 2 16.5v-11Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v15.5a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 0 22 16.5v-11Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div className="liquid-glass-titles">
            <span className="liquid-glass-title">{wCopy.holdMenuTitle}</span>
            <span className="liquid-glass-sub">{wCopy.holdMenuSub}</span>
          </div>
          <button type="button" className="liquid-glass-close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="liquid-glass-scope">
          <bdi>{scopeLabel}</bdi>
        </div>

        <div className="liquid-glass-actions-stack">
          <button
            type="button"
            role="switch"
            aria-checked={readingMode}
            className={`liquid-glass-action ${readingMode ? 'active' : ''}`}
            onClick={() => {
              onToggleReadingMode();
              onClose();
            }}
          >
            <span className="liquid-glass-btn-label">
              <svg viewBox="0 0 24 24" className="book-icon-svg" aria-hidden="true">
                <path
                  d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v15.5a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 1 2 16.5v-11Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v15.5a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 0 22 16.5v-11Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{copy.title}</span>
            </span>
            <span className="liquid-glass-pill">{readingMode ? sCopy.on : sCopy.off}</span>
          </button>

          <button
            type="button"
            className={`liquid-glass-action ${ayahSaved ? 'active saved' : ''}`}
            onClick={() => {
              onToggleBookmarkAyah(target);
              onClose();
            }}
          >
            <span className="liquid-glass-btn-label">
              <svg viewBox="0 0 24 24" className="book-icon-svg" aria-hidden="true">
                <path
                  d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4Z"
                  fill={ayahSaved ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{bCopy.bookmarkAyah}</span>
            </span>
            <span className="liquid-glass-pill">{ayahSaved ? bCopy.saved : `${surahNum}:${ayahNum}`}</span>
          </button>

          <button
            type="button"
            className={`liquid-glass-action ${surahSaved ? 'active saved' : ''}`}
            onClick={() => {
              onToggleBookmarkSurah(target.surahId);
              onClose();
            }}
          >
            <span className="liquid-glass-btn-label">
              <svg viewBox="0 0 24 24" className="book-icon-svg" aria-hidden="true">
                <path
                  d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 18.5v-13Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 3v7l2.5-1.7L17 10V3"
                  fill={surahSaved ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{bCopy.bookmarkSurah}</span>
            </span>
            <span className="liquid-glass-pill">{surahSaved ? bCopy.saved : surahName}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
