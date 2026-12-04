import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { isRtlLanguage, LANGUAGE_OPTIONS, type LangCode, type UiStrings } from '../core/i18n';
import { getTranslationCopy, getTranslatorsForLang, type TranslationMode } from '../core/translations';

export type ActiveTab = 'face-a' | 'face-b' | 'surahs' | 'offline' | 'bookmarks' | 'notifications' | 'settings';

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
  onToggleNotifications: () => void;
  onToggleSettings: () => void;
  unreadNotifCount: number;
  translationMode: TranslationMode;
  activeTranslatorId: string;
  onSelectTranslationMode: (mode: TranslationMode) => void;
  onSelectTranslator: (editionId: string) => void;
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
  onToggleNotifications,
  onToggleSettings,
  unreadNotifCount,
  translationMode,
  activeTranslatorId,
  onSelectTranslationMode,
  onSelectTranslator,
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

  const [trMenuOpen, setTrMenuOpen] = useState(false);
  const [trPopoverPos, setTrPopoverPos] = useState<{ left: number; top: number } | null>(null);
  const trBtnRef = useRef<HTMLButtonElement>(null);
  const trPopoverRef = useRef<HTMLDivElement>(null);

  const updateTrPopoverPos = useCallback(() => {
    const btn = trBtnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    setTrPopoverPos({
      left: Math.max(12, Math.min(window.innerWidth - 236, rect.left)),
      top: rect.bottom + 8
    });
  }, []);

  useEffect(() => {
    if (!trMenuOpen) return;
    updateTrPopoverPos();
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node;
      const inBtn = trBtnRef.current?.contains(target) ?? false;
      const inPop = trPopoverRef.current?.contains(target) ?? false;
      if (!inBtn && !inPop) setTrMenuOpen(false);
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTrMenuOpen(false);
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    window.addEventListener('resize', updateTrPopoverPos);
    window.addEventListener('scroll', updateTrPopoverPos, true);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
      window.removeEventListener('resize', updateTrPopoverPos);
      window.removeEventListener('scroll', updateTrPopoverPos, true);
    };
  }, [trMenuOpen, updateTrPopoverPos]);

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
  const trCopy = getTranslationCopy(lang);
  const availableTranslators = getTranslatorsForLang(lang);

  const trPopoverEl =
    trMenuOpen && trPopoverPos && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={trPopoverRef}
            className={`lang-popover translate-popover-portal ${rtl ? 'rtl-ui' : ''}`}
            role="dialog"
            aria-label={trCopy.title}
            dir={rtl ? 'rtl' : 'ltr'}
            style={{
              left: `${trPopoverPos.left}px`,
              top: `${trPopoverPos.top}px`
            }}
          >
            <div className="tr-popover-head">{trCopy.title}</div>
            <div className="tr-mode-row" role="group" aria-label={trCopy.title}>
              {(['off', 'wbw', 'ayah', 'both'] as TranslationMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`tr-mode-pill ${translationMode === m ? 'active' : ''}`}
                  onClick={() => {
                    onSelectTranslationMode(m);
                  }}
                >
                  {trCopy[m]}
                </button>
              ))}
            </div>
            <div className="tr-translators-label">{trCopy.translators}</div>
            <div className="tr-translators-list">
              {availableTranslators.map((ed) => (
                <button
                  key={ed.id}
                  type="button"
                  className={`lang-option ${activeTranslatorId === ed.id ? 'selected' : ''}`}
                  dir={ed.rtl ? 'rtl' : 'ltr'}
                  onClick={() => {
                    onSelectTranslator(ed.id);
                    if (translationMode === 'off') {
                      onSelectTranslationMode('ayah');
                    }
                    setTrMenuOpen(false);
                  }}
                >
                  {ed.nativeName}
                </button>
              ))}
            </div>
          </div>,
          document.body
        )
      : null;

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
      <div className="top-utility-bar" dir={rtl ? 'rtl' : 'ltr'}>
        <div className="top-utility-left">
          <button
            ref={trBtnRef}
            type="button"
            className={`utility-round-btn translate-round-btn ${translationMode !== 'off' ? 'active' : ''}`}
            aria-label={trCopy.title}
            aria-expanded={trMenuOpen}
            onClick={() => {
              if (!trMenuOpen) updateTrPopoverPos();
              setTrMenuOpen((o) => !o);
            }}
            title={`${trCopy.title} (T)`}
          >
            <svg viewBox="0 0 24 24" className="utility-icon-svg" aria-hidden="true">
              <path
                d="M7.5 4.2c2.2-1.1 5.2-1.1 7.4 0m0 0-1.5-.9m1.5.9-1.1 1.4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.6 10.6c-1.5-.6-3.1-.1-3.4 1.2-.3 1.2.8 2.1 2.4 2.1-1.9.9-3.1 2.4-2.5 4 .6 1.5 2.7 1.9 5.3.9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M13.6 18.6 16.8 10l3.2 8.6m-5.3-2.6h4.2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {translationMode !== 'off' && (
              <span className="translate-mode-badge">{trCopy[translationMode]}</span>
            )}
          </button>
        </div>

        <div className="top-utility-right">
        <button
          type="button"
          className={`utility-round-btn ${activeTab === 'notifications' ? 'active' : ''} ${unreadNotifCount > 0 ? 'has-unread' : ''}`}
          aria-label="Notifications"
          aria-pressed={activeTab === 'notifications'}
          onClick={onToggleNotifications}
          title="Notifications"
        >
          <svg viewBox="0 0 24 24" className="utility-icon-svg" aria-hidden="true">
            <path
              d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <button
          type="button"
          className={`utility-round-btn ${activeTab === 'settings' ? 'active' : ''}`}
          aria-label="Settings"
          aria-pressed={activeTab === 'settings'}
          onClick={onToggleSettings}
          title="Settings"
        >
          <svg viewBox="0 0 24 24" className="utility-icon-svg" aria-hidden="true">
            <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.65" />
            <path
              d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.84 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.67 0-1.25.4-1.51 1Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        </div>
      </div>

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
      {trPopoverEl}
    </div>
  );
};
