import React, { useEffect, useRef, useState } from 'react';
import { isRtlLanguage, LANGUAGE_OPTIONS, type LangCode, type UiStrings } from '../core/i18n';

export type ActiveTab = 'face-a' | 'face-b' | 'surahs' | 'offline';

interface ChassisProps {
  flipped: boolean;
  activeTab: ActiveTab;
  lang: LangCode;
  strings: UiStrings;
  onSelectLanguage: (code: LangCode) => void;
  onSelectFaceA: () => void;
  onSelectFaceB: () => void;
  onToggleSurahs: () => void;
  onToggleOffline: () => void;
  onEdgePressStart: () => void;
  onEdgePressEnd: () => void;
  edgeClassName: string;
  overlays: React.ReactNode;
  children: React.ReactNode;
}

export const Chassis: React.FC<ChassisProps> = ({
  flipped,
  activeTab,
  lang,
  strings,
  onSelectLanguage,
  onSelectFaceA,
  onSelectFaceB,
  onToggleSurahs,
  onToggleOffline,
  onEdgePressStart,
  onEdgePressEnd,
  edgeClassName,
  overlays,
  children
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (langWrapRef.current && !langWrapRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [langMenuOpen]);

  const rtl = isRtlLanguage(lang);
  return (
    <div className={`stage ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''}`}>
      <div className="slab-shell">
        <div className="slab-3d-stage">
          <div className={`chassis-assembly ${flipped ? 'flipped' : ''}`}>{children}</div>
        </div>
        {overlays}
        <button
          type="button"
          className={`rim-button-mount ${edgeClassName}`}
          aria-label="Play, pause, or hold to flip"
          onPointerDown={(e) => {
            e.preventDefault();
            onEdgePressStart();
          }}
          onPointerUp={onEdgePressEnd}
          onPointerCancel={onEdgePressEnd}
        >
          <span className="rim-led" />
        </button>
      </div>

      <div className="face-dock" role="tablist" aria-label="Instrument Face Selector" dir={rtl ? 'rtl' : 'ltr'}>
        <button
          type="button"
          className={`face-dock-btn ${activeTab === 'face-a' ? 'active-a' : ''}`}
          role="tab"
          aria-selected={activeTab === 'face-a'}
          onClick={onSelectFaceA}
        >
          {strings.faceA}
        </button>
        <button
          type="button"
          className={`face-dock-btn ${activeTab === 'face-b' ? 'active-b' : ''}`}
          role="tab"
          aria-selected={activeTab === 'face-b'}
          onClick={onSelectFaceB}
        >
          {strings.faceB}
        </button>
        <button
          type="button"
          className={`face-dock-btn ${activeTab === 'surahs' ? 'active-s' : ''}`}
          role="tab"
          aria-selected={activeTab === 'surahs'}
          onClick={onToggleSurahs}
        >
          {strings.surahs114}
        </button>
        <button
          type="button"
          className={`face-dock-btn ${activeTab === 'offline' ? 'active-o' : ''}`}
          role="tab"
          aria-selected={activeTab === 'offline'}
          onClick={onToggleOffline}
        >
          {strings.offline}
        </button>
      </div>

      <div className="lang-control-wrap" ref={langWrapRef}>
        {langMenuOpen && (
          <div className="lang-popover" role="listbox" aria-label="Interface Language">
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={lang === opt.code}
                className={`lang-option ${lang === opt.code ? 'selected' : ''} ${opt.code === 'ur' ? 'urdu-font' : ''}`}
                dir={opt.rtl ? 'rtl' : 'ltr'}
                onClick={() => {
                  onSelectLanguage(opt.code);
                  setLangMenuOpen(false);
                }}
              >
                {opt.nativeName}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          className={`lang-round-btn ${langMenuOpen ? 'open' : ''}`}
          aria-label="Select interface language"
          aria-expanded={langMenuOpen}
          onClick={() => setLangMenuOpen((o) => !o)}
          title="Language"
        >
          <svg viewBox="0 0 24 24" className="lang-icon-svg" aria-hidden="true">
            <path
              d="M4 6h8M8 4v2m-2.5 0c.6 2.8 2.1 5.1 4.4 6.6M10.8 6c-.8 2.8-2.6 5.1-5.3 6.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="15.8" cy="15.8" r="4.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M11.6 15.8h8.4M15.8 11.4c1.3 1.2 2 2.7 2 4.4s-.7 3.2-2 4.4m0-8.8c-1.3 1.2-2 2.7-2 4.4s.7 3.2 2 4.4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};
