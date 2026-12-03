import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  formatLocalizedDigits,
  getReadingModeCopy,
  getSettingsCopy,
  getSurahDisplayName,
  isRtlLanguage,
  type LangCode
} from '../core/i18n';

interface ReadingModePanelProps {
  open: boolean;
  readingMode: boolean;
  currentPage: number;
  currentSurahId: number;
  lang: LangCode;
  onToggleReadingMode: () => void;
  onClose: () => void;
}

export const ReadingModePanel: React.FC<ReadingModePanelProps> = ({
  open,
  readingMode,
  currentPage,
  currentSurahId,
  lang,
  onToggleReadingMode,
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
  const scopeLabel = copy.pageDivider(
    formatLocalizedDigits(currentPage, lang, 3),
    getSurahDisplayName(currentSurahId, lang)
  );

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
        aria-label={copy.title}
        dir={rtl ? 'rtl' : 'ltr'}
      >
        <div className="liquid-glass-specular" aria-hidden="true" />
        <div className="liquid-glass-header">
          <span className="liquid-glass-icon" aria-hidden="true"><svg viewBox="0 0 24 24" className="book-icon-svg" aria-hidden="true">
              <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v15.5a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 1 2 16.5v-11Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v15.5a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 0 22 16.5v-11Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            </svg></span>
          <div className="liquid-glass-titles">
            <span className="liquid-glass-title">{copy.title}</span>
            <span className="liquid-glass-sub">{copy.subtitle}</span>
          </div>
          <button type="button" className="liquid-glass-close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="liquid-glass-scope">
          <bdi>{scopeLabel}</bdi>
        </div>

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
          <span className="liquid-glass-btn-label"><svg viewBox="0 0 24 24" className="book-icon-svg" aria-hidden="true">
              <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v15.5a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 1 2 16.5v-11Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v15.5a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 0 22 16.5v-11Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            </svg><span>{copy.title}</span></span>
          <span className="liquid-glass-pill">{readingMode ? sCopy.on : sCopy.off}</span>
        </button>
      </div>
    </div>,
    document.body
  );
};
