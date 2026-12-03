import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { isRtlLanguage, LANGUAGE_OPTIONS, type LangCode, type UiStrings } from '../core/i18n';

export type ActiveTab = 'face-a' | 'face-b' | 'surahs' | 'offline' | 'bookmarks';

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
  onToggleBookmarks: () => void;
  bookmarkCount: number;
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
  onToggleBookmarks,
  bookmarkCount,
  onEdgePressStart,
  onEdgePressEnd,
  edgeClassName,
  overlays,
  children
}) => {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [popoverPos, setPopoverPos] = useState<{ left: number; bottom: number } | null>(null);
  const langWrapRef = useRef<HTMLDivElement>(null);
  const langBtnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const updatePopoverPos = useCallback(() => {
    const btn = langBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    setPopoverPos({
      left: rect.left + rect.width / 2,
      bottom: Math.max(12, window.innerHeight - rect.top + 12)
    });
  }, []);

  useEffect(() => {
    if (!langMenuOpen) return;
    updatePopoverPos();

    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node;
      const inWrap = langWrapRef.current?.contains(target) ?? false;
      const inPopover = popoverRef.current?.contains(target) ?? false;
      if (!inWrap && !inPopover) {
        setLangMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    window.addEventListener('resize', updatePopoverPos);
    window.addEventListener('scroll', updatePopoverPos, true);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
      window.removeEventListener('resize', updatePopoverPos);
      window.removeEventListener('scroll', updatePopoverPos, true);
    };
  }, [langMenuOpen, updatePopoverPos]);

  const rtl = isRtlLanguage(lang);

  const popoverEl =
    langMenuOpen && popoverPos && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={popoverRef}
            className="lang-popover lang-popover-portal"
            role="listbox"
            aria-label="Interface Language"
            style={{
              left: `${popoverPos.left}px`,
              bottom: `${popoverPos.bottom}px`
            }}
          >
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
          </div>,
          document.body
        )
      : null;

  return (
    <div className={`stage lang-${lang} ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''}`}>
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

      <div className="dock-row" dir={rtl ? 'rtl' : 'ltr'}>
        <div className="face-dock" role="tablist" aria-label="Instrument Face Selector">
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

        <button
          type="button"
          className={`bookmark-dock-btn ${activeTab === 'bookmarks' ? 'active' : ''} ${bookmarkCount > 0 ? 'has-items' : ''}`}
          aria-label="Bookmarks"
          aria-pressed={activeTab === 'bookmarks'}
          onClick={onToggleBookmarks}
          title="Bookmarks"
        >
          <svg viewBox="0 0 24 24" className="bookmark-dock-svg" aria-hidden="true">
            <path
              d="M6.5 4.5A2 2 0 0 1 8.5 2.5h7a2 2 0 0 1 2 2v16.4a.6.6 0 0 1-.96.48L12 17.8l-4.54 3.58a.6.6 0 0 1-.96-.48V4.5Z"
              fill={activeTab === 'bookmarks' ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="lang-control-wrap" ref={langWrapRef}>
        <button
          ref={langBtnRef}
          type="button"
          className={`lang-round-btn ${langMenuOpen ? 'open' : ''}`}
          aria-label="Select interface language"
          aria-expanded={langMenuOpen}
          onClick={() => {
            if (!langMenuOpen) updatePopoverPos();
            setLangMenuOpen((o) => !o);
          }}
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
      {popoverEl}
    </div>
  );
};
