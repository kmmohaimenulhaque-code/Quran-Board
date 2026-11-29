import React, { useMemo, useState } from 'react';
import surahsJson from '../assets/data/surahs-114.json';
import { formatLocalizedDigits, formatSurahMeta, getSurahDisplayName, isRtlLanguage, normalizeNativeDigitsToAscii, type LangCode, type UiStrings } from '../core/i18n';

export interface SurahMeta {
  id: number;
  arabic: string;
  english: string;
  ayahs: number;
  startPage: number;
}

const SURAHS = surahsJson as SurahMeta[];

interface SurahDrawerProps {
  open: boolean;
  currentPage: number;
  selectedSurahId: number | null;
  playbackMode: 'page' | 'surah';
  lang: LangCode;
  strings: UiStrings;
  onChangeMode: (mode: 'page' | 'surah') => void;
  onSelectSurah: (surahId: number, startPage: number) => void;
  onClose: () => void;
}

export const SurahDrawer: React.FC<SurahDrawerProps> = ({
  open,
  currentPage,
  selectedSurahId,
  playbackMode,
  lang,
  strings,
  onChangeMode,
  onSelectSurah,
  onClose
}) => {
  const [query, setQuery] = useState('');
  const rtl = isRtlLanguage(lang);

  const activeSurahId = useMemo(() => {
    if (selectedSurahId !== null) return selectedSurahId;
    let match = SURAHS[0];
    for (const s of SURAHS) {
      if (s.startPage <= currentPage) match = s;
      else break;
    }
    return match.id;
  }, [currentPage, selectedSurahId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SURAHS;
    return SURAHS.filter((s) => {
      const loc = getSurahDisplayName(s.id, lang).toLowerCase();
      const asciiQ = normalizeNativeDigitsToAscii(q).replace(/^0+(?=\d)/, '');
      return (
        String(s.id) === q ||
        (asciiQ.length > 0 && String(s.id) === asciiQ) ||
        loc.includes(q) ||
        s.english.toLowerCase().includes(q) ||
        s.arabic.includes(query.trim())
      );
    });
  }, [query, lang]);

  return (
    <div
      className={`surah-sheet ${open ? 'open' : ''} ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''}`}
      dir={rtl ? 'rtl' : 'ltr'}
      aria-label={strings.surahs114}
    >
      <div className="surah-sheet-head">
        <img src="/favicon.png" alt="Logo" className="sheet-logo" />
        <div className="surah-search-wrap">
          <input
            type="text"
            className="surah-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={strings.searchPlaceholder}
          />
          {query.length > 0 && (
            <button
              type="button"
              className="surah-search-clear"
              aria-label="Clear search"
              onClick={() => setQuery('')}
            >
              ×
            </button>
          )}
        </div>
        <button type="button" className="surah-close-btn" onClick={onClose}>
          {strings.close}
        </button>
      </div>
      <div className="mode-bar" role="group" aria-label="Playback Scope Mode">
        <button
          type="button"
          className={`mode-pill ${playbackMode === 'page' ? 'active' : ''}`}
          onClick={() => onChangeMode('page')}
        >
          {strings.pageRangeMode}
        </button>
        <button
          type="button"
          className={`mode-pill ${playbackMode === 'surah' ? 'active' : ''}`}
          onClick={() => onChangeMode('surah')}
        >
          {strings.fullSurahMode}
        </button>
      </div>
      <div className="surah-list">
        {filtered.map((s) => {
          const localizedName = getSurahDisplayName(s.id, lang);
          return (
            <button
              key={s.id}
              type="button"
              className={`surah-item ${s.id === activeSurahId ? 'current' : ''}`}
              onClick={() => {
                onSelectSurah(s.id, s.startPage);
                onClose();
              }}
            >
              <span className="surah-num">{formatLocalizedDigits(s.id, lang, 3)}</span>
              <span className="surah-en">{localizedName}</span>
              {lang !== 'ar' && <span className="surah-ar">{s.arabic}</span>}
              <span className="surah-meta" dir={rtl ? 'rtl' : 'ltr'}>
                {formatSurahMeta(s.startPage, s.ayahs, lang)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
