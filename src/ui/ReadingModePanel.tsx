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
          <span className="liquid-glass-icon" aria-hidden="true">📖</span>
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
          <span>📖 {copy.title}</span>
          <span className="liquid-glass-pill">{readingMode ? sCopy.on : sCopy.off}</span>
        </button>
      </div>
    </div>,
    document.body
  );
};
