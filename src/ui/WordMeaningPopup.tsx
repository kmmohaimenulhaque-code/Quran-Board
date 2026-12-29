import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  formatLocalizedDigits,
  getSurahDisplayName,
  isRtlLanguage,
  type LangCode
} from '../core/i18n';
import {
  formatArabicRoot,
  loadSurahMorphology,
  loadSurahWordMeanings,
  parseMorphologySegments,
  type ParsedWordMorphology,
  type WordMeaningEntry,
  type WordTapTarget
} from '../core/word-analysis';
import { getWordUiCopy, localizeMorphTag } from '../core/word-morphology-i18n';
import { getTafsirUiCopy } from '../core/tafsir-i18n';
import { TafsirTab } from './TafsirTab';

interface WordMeaningPopupProps {
  target: WordTapTarget | null;
  lang: LangCode;
  onClose: () => void;
}

export const WordMeaningPopup: React.FC<WordMeaningPopupProps> = ({
  target,
  lang,
  onClose
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'meaning' | 'tafsir'>('meaning');
  const [expanded, setExpanded] = useState(false);
  const [loadingMeaning, setLoadingMeaning] = useState(false);
  const [meaningEntry, setMeaningEntry] = useState<WordMeaningEntry | null>(null);
  const [meaningError, setMeaningError] = useState<'none' | 'offline' | 'missing'>('none');
  const [morphology, setMorphology] = useState<ParsedWordMorphology | null>(null);

  useEffect(() => {
    setExpanded(false);
    setActiveTab('meaning');
  }, [target?.surahId, target?.ayah, target?.wordIndex]);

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

  useEffect(() => {
    if (!target) {
      setMeaningEntry(null);
      setMorphology(null);
      setMeaningError('none');
      return;
    }

    let cancelled = false;
    const key = `${target.ayah}:${target.wordIndex}`;

    setLoadingMeaning(true);
    setMeaningError('none');
    setMeaningEntry(null);

    void loadSurahWordMeanings(target.surahId, lang)
      .then((map) => {
        if (cancelled) return;
        const entry = map[key] ?? null;
        setMeaningEntry(entry);
        if (!entry) setMeaningError('missing');
      })
      .catch(() => {
        if (cancelled) return;
        setMeaningError('offline');
      })
      .finally(() => {
        if (!cancelled) setLoadingMeaning(false);
      });

    void loadSurahMorphology(target.surahId).then((morphMap) => {
      if (cancelled) return;
      setMorphology(parseMorphologySegments(morphMap[key]));
    });

    return () => {
      cancelled = true;
    };
  }, [target, lang]);

  if (!target || typeof document === 'undefined') return null;

  const rtl = isRtlLanguage(lang);
  const wCopy = getWordUiCopy(lang);
  const tCopy = getTafsirUiCopy(lang);
  const surahName = getSurahDisplayName(target.surahId, lang);
  const locLabel = `${surahName} · ${formatLocalizedDigits(target.surahId, lang)}:${formatLocalizedDigits(target.ayah, lang)}:${formatLocalizedDigits(target.wordIndex, lang)}`;

  return createPortal(
    <div
      className={`word-popup-backdrop ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''} lang-${lang}`}
      onPointerDown={(e) => {
        if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
          onClose();
        }
      }}
    >
      <div
        ref={cardRef}
        className={`word-popup-card ${expanded ? 'expanded' : ''} ${activeTab === 'tafsir' ? 'tafsir-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={activeTab === 'tafsir' ? tCopy.tabTafsir : wCopy.meaning}
        dir={rtl ? 'rtl' : 'ltr'}
      >
        <div className="liquid-glass-specular" aria-hidden="true" />

        <div className="word-popup-top">
          <span className="word-popup-loc">
            <bdi>{locLabel}</bdi>
          </span>
          <button type="button" className="liquid-glass-close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="word-popup-tabs" role="tablist" aria-label={`${tCopy.tabMeaning} / ${tCopy.tabTafsir}`}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'meaning'}
            className={`word-popup-tab ${activeTab === 'meaning' ? 'active' : ''}`}
            onClick={() => setActiveTab('meaning')}
          >
            {tCopy.tabMeaning}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tafsir'}
            className={`word-popup-tab ${activeTab === 'tafsir' ? 'active' : ''}`}
            onClick={() => setActiveTab('tafsir')}
          >
            {tCopy.tabTafsir}
          </button>
        </div>

        {activeTab === 'meaning' ? (
          <>
            <div className="word-popup-arabic" dir="rtl" lang="ar">
              {target.textUthmani}
            </div>

            {meaningEntry?.transliteration && (
              <div className="word-popup-translit" dir="ltr">
                {meaningEntry.transliteration}
              </div>
            )}

            <div className="word-popup-meaning-box">
              {loadingMeaning ? (
                <span className="word-popup-muted">{wCopy.loading}</span>
              ) : meaningEntry?.meaning ? (
                <div className="word-popup-meaning-row">
                  <span className="word-popup-meaning-text">{meaningEntry.meaning}</span>
                  {meaningEntry.isEnglishFallback && (
                    <span className="word-popup-lang-badge">{wCopy.englishGlossTag}</span>
                  )}
                </div>
              ) : meaningError === 'offline' ? (
                <span className="word-popup-muted">{wCopy.noMeaningOffline}</span>
              ) : meaningError === 'missing' ? (
                <span className="word-popup-muted">—</span>
              ) : null}
            </div>

            {morphology && (
              <>
                <button
                  type="button"
                  className={`word-popup-expand-btn ${expanded ? 'open' : ''}`}
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                >
                  <span>{expanded ? wCopy.hideGrammar : wCopy.grammar}</span>
                  <svg
                    viewBox="0 0 16 16"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="word-expand-chevron"
                    aria-hidden="true"
                  >
                    <path d="M4 6l4 4 4-4" />
                  </svg>
                </button>

                {expanded && (
                  <div className="word-grammar-panel">
                    <div className="word-grammar-grid">
                      {morphology.root && (
                        <div className="word-grammar-cell">
                          <span className="word-grammar-key">{wCopy.root}</span>
                          <span className="word-grammar-val arabic-mono" dir="rtl" lang="ar">
                            {formatArabicRoot(morphology.root)}
                          </span>
                        </div>
                      )}
                      {morphology.lemma && (
                        <div className="word-grammar-cell">
                          <span className="word-grammar-key">{wCopy.lemma}</span>
                          <span className="word-grammar-val arabic-mono" dir="rtl" lang="ar">
                            {morphology.lemma}
                          </span>
                        </div>
                      )}
                      {morphology.primaryPos && (
                        <div className="word-grammar-cell">
                          <span className="word-grammar-key">{wCopy.partOfSpeech}</span>
                          <span className="word-grammar-val">
                            {localizeMorphTag(morphology.primaryPos, lang)}
                          </span>
                        </div>
                      )}
                      {morphology.verbForm && (
                        <div className="word-grammar-cell">
                          <span className="word-grammar-key">{wCopy.verbForm}</span>
                          <span className="word-grammar-val">
                            {localizeMorphTag(morphology.verbForm, lang)}
                          </span>
                        </div>
                      )}
                    </div>

                    {morphology.featureTags.length > 0 && (
                      <div className="word-grammar-chips">
                        {morphology.featureTags.map((tag) => (
                          <span key={tag} className="word-morph-chip">
                            {localizeMorphTag(tag, lang)}
                          </span>
                        ))}
                      </div>
                    )}

                    {morphology.segments.length > 0 && (
                      <div className="word-segments-block">
                        <div className="word-grammar-key">{wCopy.segments}</div>
                        <div className="word-segments-list" dir="rtl">
                          {morphology.segments.map((seg, i) => {
                            const roleLabel =
                              seg.role === 'prefix'
                                ? wCopy.prefix
                                : seg.role === 'suffix'
                                ? wCopy.suffix
                                : wCopy.stem;
                            const detail = seg.tags
                              .map((t) => localizeMorphTag(t, lang))
                              .filter(Boolean)
                              .join(' · ');
                            return (
                              <div key={`${seg.arabic}-${i}`} className={`word-seg-card role-${seg.role}`}>
                                <span className="word-seg-ar" lang="ar">
                                  {seg.arabic}
                                </span>
                                <span className="word-seg-role" dir={rtl ? 'rtl' : 'ltr'}>
                                  {roleLabel}
                                </span>
                                <span className="word-seg-pos" dir={rtl ? 'rtl' : 'ltr'}>
                                  {localizeMorphTag(seg.pos, lang)}
                                  {detail ? ` · ${detail}` : ''}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <TafsirTab surahId={target.surahId} ayah={target.ayah} lang={lang} />
        )}
      </div>
    </div>,
    document.body
  );
};
