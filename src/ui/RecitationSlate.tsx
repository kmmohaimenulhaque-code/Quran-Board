import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AyahBundle, PlaybackPhase, VerseEntry } from '../core/types';
import surahsJson from '../assets/data/surahs-114.json';
import { BISMILLAH_TEXT, stripLeadingBismillah } from '../core/bismillah';
import { computeSlateMetrics, MAX_TEXT_SCALE, MIN_TEXT_SCALE } from '../core/slate-metrics';
import type { TranslationMode } from '../core/translations';
import { tokenizeVerseWords, type WordTapTarget } from '../core/word-analysis';
import {
  formatLocalizedDigits,
  getReadingModeCopy,
  getSurahDisplayName,
  isRtlLanguage,
  type LangCode,
  type UiStrings
} from '../core/i18n';

export interface ReadingPageBlock {
  page: number;
  verses: VerseEntry[];
}

function toArabicDigits(num: number): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((d) => map[Number(d)] ?? d)
    .join('');
}

function buildRuledGridSvgUrl(rowHeight: number): string {
  const h = Math.max(20, Number(rowHeight.toFixed(2)));
  const y = (h - 0.75).toFixed(2);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='12' height='${h}' viewBox='0 0 12 ${h}'><line x1='0' y1='${y}' x2='12' y2='${y}' stroke='rgba(116,208,236,0.22)' stroke-width='1' stroke-dasharray='3,3'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}



interface SurahBannerMeta {
  id: number;
  arabic: string;
  ayahs: number;
  revelation: 'Makki' | 'Madani';
}

const SURAH_BANNER_MAP = new Map<number, SurahBannerMeta>(
  (surahsJson as SurahBannerMeta[]).map((s) => [s.id, s])
);

const SurahCalligraphyBanner: React.FC<{ surahId: number; rowHeight: number }> = ({ surahId, rowHeight }) => {
  const meta = SURAH_BANNER_MAP.get(surahId);
  if (!meta) return null;
  const revWord = meta.revelation === 'Madani' ? 'مَدَنِيَّةٌ' : 'مَكِّيَّةٌ';
  const ayahWord = toArabicDigits(meta.ayahs);
  return (
    <div
      className="surah-ornament-banner"
      dir="rtl"
      lang="ar"
      style={{ height: `${rowHeight.toFixed(2)}px`, lineHeight: `${rowHeight.toFixed(2)}px` }}
    >
      <span className="surah-ornament-flourish" aria-hidden="true">۞</span>
      <span className="surah-ornament-text">
        سُورَةُ {meta.arabic} · {revWord} · {ayahWord} آيَةً
      </span>
      <span className="surah-ornament-flourish" aria-hidden="true">۞</span>
    </div>
  );
};

interface ReadingPageSectionProps {
  block: ReadingPageBlock;
  showDivider: boolean;
  dividerLabel: string;
  rtl: boolean;
  trRtl: boolean;
  rowHeight: number;
  translationMode: TranslationMode;
  ayahTranslations: Record<string, string>;
  bundles: AyahBundle[];
  activeBundleIndexByKey: Map<string, number>;
  currentAyahIdx: number;
  activeWordIndex: number;
  activeWordRef: React.MutableRefObject<HTMLSpanElement | null>;
}

const ReadingPageSection: React.FC<ReadingPageSectionProps> = React.memo(
  ({
    block,
    showDivider,
    dividerLabel,
    rtl,
    trRtl,
    rowHeight,
    translationMode,
    ayahTranslations,
    bundles,
    activeBundleIndexByKey,
    currentAyahIdx,
    activeWordIndex,
    activeWordRef
  }) => {
    const showAyahTr = translationMode === 'ayah';
    return (
    <div className="reading-page-section" data-reading-page={block.page}>
      {showDivider && (
        <div className="reading-page-divider" dir={rtl ? 'rtl' : 'ltr'}>
          <span><bdi>{dividerLabel}</bdi></span>
        </div>
      )}
      {block.verses.map((v) => {
        const bIdx = activeBundleIndexByKey.get(`${v.surah}:${v.ayah}`);
        const bundle = bIdx !== undefined ? bundles[bIdx] : undefined;
        const medallionLit =
          bundle !== undefined &&
          bIdx !== undefined &&
          (bIdx < currentAyahIdx ||
            (bIdx === currentAyahIdx && activeWordIndex >= bundle.words.length));

        if (bundle) {
          const showSurahHeader = v.ayah === 1;
          const showReadingBismillah = v.ayah === 1 && v.surah !== 1 && v.surah !== 9;
          return (
            <React.Fragment key={v.verseKey}>
              {showSurahHeader && <SurahCalligraphyBanner surahId={v.surah} rowHeight={rowHeight} />}
              {showReadingBismillah && (
                <div
                  className="bismillah-block"
                  style={{
                    height: `${rowHeight.toFixed(2)}px`,
                    lineHeight: `${rowHeight.toFixed(2)}px`
                  }}
                >
                  <span className="word-token reading-static-verse">{BISMILLAH_TEXT}</span>
                </div>
              )}
              {bundle.words.map((w) => {
                const isActive = bIdx === currentAyahIdx && w.wordIndex === activeWordIndex;
                let cls = 'word-token';
                if (
                  bIdx !== undefined &&
                  (bIdx < currentAyahIdx || (bIdx === currentAyahIdx && w.wordIndex < activeWordIndex))
                ) {
                  cls += ' revealed';
                } else if (isActive) {
                  cls += ' active';
                }
                return (
                  <React.Fragment key={`${v.verseKey}-${w.wordIndex}`}>
                    <span
                      ref={isActive ? activeWordRef : undefined}
                      className={cls}
                      data-surah-id={v.surah}
                      data-ayah-num={v.ayah}
                      data-word-index={w.wordIndex + 1}
                      data-page-num={block.page}
                    >
                      {w.textUthmani}
                    </span>{' '}
                  </React.Fragment>
                );
              })}
              <span
                className={`ayah-medallion ${medallionLit ? 'lit' : ''}`}
                data-surah-id={v.surah}
                data-ayah-num={v.ayah}
                data-page-num={block.page}
              >
                ﴿{toArabicDigits(v.ayah)}﴾
              </span>{' '}
              {showAyahTr && ayahTranslations[v.verseKey] && (
                <div
                  className={`ayah-translation-line ${bIdx !== undefined && bIdx <= currentAyahIdx ? 'visible' : ''}`}
                  dir={trRtl ? 'rtl' : 'ltr'}
                  style={{ lineHeight: `${rowHeight.toFixed(2)}px` }}
                >
                  {ayahTranslations[v.verseKey]}
                </div>
              )}
            </React.Fragment>
          );
        }

        const showSurahHeader = v.ayah === 1;
        const showStaticBismillah = v.ayah === 1 && v.surah !== 1 && v.surah !== 9;
        const cleanStaticText = stripLeadingBismillah(v.textUthmani, v.surah, v.ayah);
        return (
          <React.Fragment key={v.verseKey}>
            {showSurahHeader && <SurahCalligraphyBanner surahId={v.surah} rowHeight={rowHeight} />}
            {showStaticBismillah && (
              <div
                className="bismillah-block"
                style={{
                  height: `${rowHeight.toFixed(2)}px`,
                  lineHeight: `${rowHeight.toFixed(2)}px`
                }}
              >
                <span className="word-token reading-static-verse">{BISMILLAH_TEXT}</span>
              </div>
            )}
            {tokenizeVerseWords(cleanStaticText).map((wText, wIdx) => (
              <React.Fragment key={`${v.verseKey}-sw-${wIdx}`}>
                <span
                  className="word-token reading-static-verse"
                  data-surah-id={v.surah}
                  data-ayah-num={v.ayah}
                  data-word-index={wIdx + 1}
                  data-page-num={block.page}
                >
                  {wText}
                </span>{' '}
              </React.Fragment>
            ))}
            <span
              className="ayah-medallion"
              data-surah-id={v.surah}
              data-ayah-num={v.ayah}
              data-page-num={block.page}
            >
              ﴿{toArabicDigits(v.ayah)}﴾
            </span>{' '}
            {showAyahTr && ayahTranslations[v.verseKey] && (
              <div
                className="ayah-translation-line visible"
                dir={trRtl ? 'rtl' : 'ltr'}
                style={{ lineHeight: `${rowHeight.toFixed(2)}px` }}
              >
                {ayahTranslations[v.verseKey]}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
    );
  },
  (prev, next) => {
    if (
      prev.block !== next.block ||
      prev.dividerLabel !== next.dividerLabel ||
      prev.showDivider !== next.showDivider ||
      prev.translationMode !== next.translationMode ||
      prev.trRtl !== next.trRtl ||
      prev.ayahTranslations !== next.ayahTranslations
    ) {
      return false;
    }
    const prevHasActive = prev.block.verses.some((v) => prev.activeBundleIndexByKey.has(`${v.surah}:${v.ayah}`));
    const nextHasActive = next.block.verses.some((v) => next.activeBundleIndexByKey.has(`${v.surah}:${v.ayah}`));
    if (!prevHasActive && !nextHasActive) return true;
    return (
      prev.currentAyahIdx === next.currentAyahIdx &&
      prev.activeWordIndex === next.activeWordIndex &&
      prev.bundles === next.bundles
    );
  }
);

interface RecitationSlateProps {
  bundles: AyahBundle[];
  currentAyahIdx: number;
  activeWordIndex: number;
  phase: PlaybackPhase;
  currentPage: number;
  readingMode: boolean;
  readingPages: ReadingPageBlock[];
  telemetryLeft: string;
  telemetryRight: string;
  playbackRate: number;
  isMuted: boolean;
  slateLines: number;
  textScale: number;
  lang: LangCode;
  strings: UiStrings;
  translationMode: TranslationMode;
  trRtl: boolean;
  ayahTranslations: Record<string, string>;
  onCycleSpeed: () => void;
  onCycleLines: () => void;
  onStepTextScale: (delta: 1 | -1) => void;
  onToggleMute: () => void;
  onTapAyah: (target: { surahId: number; ayah: number; page: number }) => void;
  onTapWord: (target: WordTapTarget) => void;
  onHoldReadingPanel: (target: { surahId: number; ayah: number; page: number }) => void;
  onLoadMoreReadingPages: (direction: 'prev' | 'next') => void;
  onVisibleReadingPageChange: (page: number, verses: VerseEntry[]) => void;
  onStopAndFlip: () => void;
}

export const RecitationSlate: React.FC<RecitationSlateProps> = ({
  bundles,
  currentAyahIdx,
  activeWordIndex,
  phase,
  currentPage,
  readingMode,
  readingPages,
  telemetryLeft,
  telemetryRight,
  playbackRate,
  isMuted,
  slateLines,
  textScale,
  lang,
  strings,
  translationMode,
  trRtl,
  ayahTranslations,
  onCycleSpeed,
  onCycleLines,
  onStepTextScale,
  onToggleMute,
  onTapAyah,
  onTapWord,
  onHoldReadingPanel,
  onLoadMoreReadingPages,
  onVisibleReadingPageChange,
  onStopAndFlip
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLSpanElement | null>(null);
  const tapOriginRef = useRef<{ x: number; y: number } | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const suppressTapRef = useRef(false);
  const prevFirstPageRef = useRef<number | null>(null);
  const prevScrollHeightRef = useRef<number>(0);
  const hasAnchoredReadingRef = useRef<boolean>(false);
  const scrollRafRef = useRef<number | null>(null);

  const [frameSize, setFrameSize] = useState({ width: 380, height: 480 });
  const [userScrolledAway, setUserScrolledAway] = useState(false);
  const isProgrammaticScrollRef = useRef(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 80 && rect.height > 80) {
        setFrameSize({ width: rect.width, height: rect.height });
      }
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const { safeLines, safeScale, rowHeight, fontSize, translationFontSize, translationFontSizeNonLatin, baselineLiftPx } = useMemo(
    () => computeSlateMetrics(frameSize.height, slateLines, textScale),
    [frameSize.height, slateLines, textScale]
  );
  const isNonLatinTr = lang === 'bn' || lang === 'ur' || lang === 'ar' || lang === 'hi' || lang === 'zh' || lang === 'ja';
  const trFontSize = isNonLatinTr ? translationFontSizeNonLatin : translationFontSize;

  const ruledBgImage = useMemo(() => buildRuledGridSvgUrl(rowHeight), [rowHeight]);
  const rmCopy = getReadingModeCopy(lang);

  // Preserve scroll position smoothly when earlier pages are prepended in Reading Mode
  useEffect(() => {
    const vp = viewportRef.current;
    if (!readingMode || !vp || readingPages.length === 0) {
      prevFirstPageRef.current = null;
      return;
    }
    const firstPage = readingPages[0].page;
    const prevFirst = prevFirstPageRef.current;
    if (prevFirst !== null && firstPage < prevFirst) {
      const deltaH = vp.scrollHeight - prevScrollHeightRef.current;
      if (deltaH > 0) {
        isProgrammaticScrollRef.current = true;
        vp.scrollTop += deltaH;
        window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 120);
      }
    }
    prevFirstPageRef.current = firstPage;
    prevScrollHeightRef.current = vp.scrollHeight;
  }, [readingMode, readingPages]);

  // Anchor initial scroll to the active Mushaf page when Reading Mode opens
  useEffect(() => {
    if (!readingMode) {
      hasAnchoredReadingRef.current = false;
      return;
    }
    if (hasAnchoredReadingRef.current || readingPages.length === 0) return;
    const vp = viewportRef.current;
    if (!vp) return;
    const targetSec = vp.querySelector<HTMLElement>(`[data-reading-page="${currentPage}"]`);
    if (targetSec) {
      hasAnchoredReadingRef.current = true;
      isProgrammaticScrollRef.current = true;
      vp.scrollTop = Math.max(0, targetSec.offsetTop - 4);
      window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 150);
    }
  }, [readingMode, readingPages, currentPage]);

  const scrollToActiveWord = useCallback(
    (behavior: ScrollBehavior = 'smooth', forceTopZone = false) => {
      const vp = viewportRef.current;
      const word = activeWordRef.current;
      if (!vp || !word) return;

      const vpRect = vp.getBoundingClientRect();
      const wordRect = word.getBoundingClientRect();
      const wordTopInContent = wordRect.top - vpRect.top + vp.scrollTop;
      const wordBottomInContent = wordTopInContent + wordRect.height;

      const viewTop = vp.scrollTop;
      const viewBottom = viewTop + vp.clientHeight;
      const bottomEdgeZone = viewBottom - rowHeight * 1.45;
      const topEdgeZone = viewTop + rowHeight * 0.4;

      if (forceTopZone || wordBottomInContent > bottomEdgeZone || wordTopInContent < topEdgeZone) {
        const targetTop = Math.max(0, wordTopInContent - rowHeight * 1.25);
        isProgrammaticScrollRef.current = true;
        vp.scrollTo({ top: targetTop, behavior });
        window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 280);
      }
    },
    [rowHeight]
  );

  useEffect(() => {
    if (phase === 'FLIPPING_TO_SLATE' || phase === 'PREFETCHING' || (currentAyahIdx === 0 && activeWordIndex === 0)) {
      setUserScrolledAway(false);
      if (viewportRef.current) {
        isProgrammaticScrollRef.current = true;
        viewportRef.current.scrollTop = 0;
        window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 120);
      }
    }
  }, [phase, bundles]);

  useEffect(() => {
    if (!userScrolledAway) {
      scrollToActiveWord('smooth');
    }
  }, [currentAyahIdx, activeWordIndex, userScrolledAway, scrollToActiveWord]);

  const clearHoldTimer = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearHoldTimer, [clearHoldTimer]);

  const handleUserManualScroll = useCallback(() => {
    if (phase === 'PLAYING') {
      setUserScrolledAway(true);
    }
  }, [phase]);

  const handleViewportScroll = useCallback(() => {
    if (!readingMode || readingPages.length === 0) return;
    if (scrollRafRef.current !== null) return;

    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const vp = viewportRef.current;
      if (!vp) return;
      prevScrollHeightRef.current = vp.scrollHeight;

      if (vp.scrollTop < 180) {
        onLoadMoreReadingPages('prev');
      }
      if (vp.scrollHeight - vp.scrollTop - vp.clientHeight < 240) {
        onLoadMoreReadingPages('next');
      }

      const sections = vp.querySelectorAll<HTMLElement>('[data-reading-page]');
      const vpTop = vp.getBoundingClientRect().top + rowHeight * 0.8;
      let activeSectionPage = readingPages[0].page;
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= vpTop && rect.bottom > vpTop) {
          activeSectionPage = Number(sec.getAttribute('data-reading-page')) || activeSectionPage;
          break;
        }
      }
      const matchedBlock = readingPages.find((b) => b.page === activeSectionPage);
      if (matchedBlock) {
        onVisibleReadingPageChange(matchedBlock.page, matchedBlock.verses);
      }
    });
  }, [onLoadMoreReadingPages, onVisibleReadingPageChange, phase, readingMode, readingPages, rowHeight]);

  // Build quick lookup of active playback bundles by "surah:ayah" so Reading Mode can highlight active recitation too
  const activeBundleIndexByKey = useMemo(() => {
    const map = new Map<string, number>();
    bundles.forEach((b, idx) => {
      if (!b.isBismillah) map.set(`${b.surah}:${b.ayah}`, idx);
    });
    return map;
  }, [bundles]);

  const speedLabel = `${playbackRate % 1 === 0 ? playbackRate.toFixed(0) : playbackRate}×`;

  return (
    <section
      className={`slab-face face-b ${readingMode ? 'reading-mode' : ''}`}
      aria-label="Recitation Slate"
    >
      <div className="face-b-top-bar">
        <button
          type="button"
          className={`slate-pill speed-pill ${playbackRate !== 1 ? 'boosted' : ''}`}
          onClick={onCycleSpeed}
          title="Recitation speed"
        >
          {speedLabel}
        </button>

        <div className="slate-display-group" role="group" aria-label="Slate density and text size">
          <button
            type="button"
            className={`slate-pill lines-pill ${safeLines !== 8 ? 'boosted' : ''}`}
            onClick={onCycleLines}
            title="Cycle ruled lines (8, 10, 12, 15)"
          >
            {safeLines}L
          </button>
          <button
            type="button"
            className="slate-pill text-pill"
            onClick={() => onStepTextScale(-1)}
            disabled={safeScale <= MIN_TEXT_SCALE}
            title="Decrease Arabic text size"
          >
            A−
          </button>
          <button
            type="button"
            className="slate-pill text-pill"
            onClick={() => onStepTextScale(1)}
            disabled={safeScale >= MAX_TEXT_SCALE}
            title="Increase Arabic text size"
          >
            A+
          </button>
        </div>

        <button type="button" className="slate-pill deck-pill" onClick={onStopAndFlip}>
          {strings.deck}
        </button>
      </div>

      <div className="slate-frame" ref={frameRef}>
        <div
          ref={viewportRef}
          className={`slate-text-viewport scrollable-slate ${phase === 'PASS_RESET' ? 'fading' : ''}`}
          onScroll={handleViewportScroll}
          onWheel={handleUserManualScroll}
          onTouchMove={handleUserManualScroll}
          onPointerDown={(e) => {
            tapOriginRef.current = { x: e.clientX, y: e.clientY };
            suppressTapRef.current = false;
            clearHoldTimer();
            const targetEl = e.target as HTMLElement | null;
            const ayahNode = targetEl?.closest('[data-surah-id][data-ayah-num]');
            const heldSurah = Number(ayahNode?.getAttribute('data-surah-id'));
            const heldAyah = Number(ayahNode?.getAttribute('data-ayah-num'));
            const heldPage = Number(ayahNode?.getAttribute('data-page-num')) || currentPage;
            holdTimerRef.current = window.setTimeout(() => {
              holdTimerRef.current = null;
              suppressTapRef.current = true;
              if (Number.isFinite(heldSurah) && heldSurah > 0 && Number.isFinite(heldAyah) && heldAyah > 0) {
                onHoldReadingPanel({ surahId: heldSurah, ayah: heldAyah, page: heldPage });
              } else {
                const cur = bundles[currentAyahIdx];
                const fallback = cur && !cur.isBismillah ? cur : bundles.find((b) => !b.isBismillah);
                if (fallback) {
                  onHoldReadingPanel({ surahId: fallback.surah, ayah: fallback.ayah, page: currentPage });
                }
              }
            }, 1000);
          }}
          onPointerMove={(e) => {
            if (tapOriginRef.current) {
              const dx = Math.abs(e.clientX - tapOriginRef.current.x);
              const dy = Math.abs(e.clientY - tapOriginRef.current.y);
              if (dx > 8 || dy > 8) {
                clearHoldTimer();
              }
            }
          }}
          onPointerUp={clearHoldTimer}
          onPointerCancel={clearHoldTimer}
          onClick={(e) => {
            if (suppressTapRef.current) {
              suppressTapRef.current = false;
              return;
            }
            if (tapOriginRef.current) {
              const dx = Math.abs(e.clientX - tapOriginRef.current.x);
              const dy = Math.abs(e.clientY - tapOriginRef.current.y);
              tapOriginRef.current = null;
              if (dx > 8 || dy > 8) return;
            }

            const targetEl = e.target as HTMLElement | null;
            const wordNode = targetEl?.closest<HTMLElement>('[data-surah-id][data-ayah-num][data-word-index]');
            if (wordNode) {
              const sId = Number(wordNode.getAttribute('data-surah-id'));
              const aNum = Number(wordNode.getAttribute('data-ayah-num'));
              const wIdx = Number(wordNode.getAttribute('data-word-index'));
              const pNum = Number(wordNode.getAttribute('data-page-num')) || currentPage;
              const txt = (wordNode.textContent ?? '').trim();
              if (Number.isFinite(sId) && Number.isFinite(aNum) && Number.isFinite(wIdx) && wIdx > 0 && txt) {
                onTapWord({ surahId: sId, ayah: aNum, wordIndex: wIdx, page: pNum, textUthmani: txt });
                return;
              }
            }

            const ayahNode = targetEl?.closest('[data-surah-id][data-ayah-num]');
            if (ayahNode) {
              const sId = Number(ayahNode.getAttribute('data-surah-id'));
              const aNum = Number(ayahNode.getAttribute('data-ayah-num'));
              const pNum = Number(ayahNode.getAttribute('data-page-num')) || currentPage;
              if (Number.isFinite(sId) && Number.isFinite(aNum)) {
                onTapAyah({ surahId: sId, ayah: aNum, page: pNum });
                return;
              }
            }
          }}
          style={{
            backgroundImage: ruledBgImage,
            backgroundSize: `12px ${rowHeight.toFixed(2)}px`,
            backgroundRepeat: 'repeat',
            backgroundAttachment: 'local'
          }}
        >
          <div
            className="slate-words-layer"
            dir="rtl"
            lang="ar"
            style={{
              lineHeight: `${rowHeight.toFixed(2)}px`,
              fontSize: `${fontSize.toFixed(1)}px`,
              ['--tr-font-size' as string]: `${trFontSize.toFixed(1)}px`,
              transform: `translateY(-${baselineLiftPx.toFixed(2)}px)`,
              paddingBottom: `${(rowHeight * 1.5).toFixed(2)}px`
            }}
          >
            {readingMode && readingPages.length > 0 ? (
              readingPages.map((block, pIdx) => {
                const firstSurahId = block.verses[0]?.surah ?? 1;
                const dividerLabel = rmCopy.pageDivider(
                  formatLocalizedDigits(block.page, lang, 3),
                  getSurahDisplayName(firstSurahId, lang)
                );
                return (
                  <ReadingPageSection
                    key={`rp-${block.page}`}
                    block={block}
                    showDivider={pIdx > 0}
                    dividerLabel={dividerLabel}
                    rtl={isRtlLanguage(lang)}
                    trRtl={trRtl}
                    rowHeight={rowHeight}
                    translationMode={translationMode}
                    ayahTranslations={ayahTranslations}
                    bundles={bundles}
                    activeBundleIndexByKey={activeBundleIndexByKey}
                    currentAyahIdx={currentAyahIdx}
                    activeWordIndex={activeWordIndex}
                    activeWordRef={activeWordRef}
                  />
                );
              })
            ) : (
              bundles.map((bundle, aIdx) => {
                const medallionLit =
                  aIdx < currentAyahIdx ||
                  (aIdx === currentAyahIdx && activeWordIndex >= bundle.words.length);

                const showAyahTr = translationMode === 'ayah' && !bundle.isBismillah;
                const wordNodes = bundle.words.map((w) => {
                  const isActive = aIdx === currentAyahIdx && w.wordIndex === activeWordIndex;
                  let cls = 'word-token';
                  if (
                    aIdx < currentAyahIdx ||
                    (aIdx === currentAyahIdx && w.wordIndex < activeWordIndex)
                  ) {
                    cls += ' revealed';
                  } else if (isActive) {
                    cls += ' active';
                  }
                  return (
                    <React.Fragment key={`${bundle.verseKey}-${w.wordIndex}`}>
                      <span
                        ref={isActive ? activeWordRef : undefined}
                        className={cls}
                        data-surah-id={bundle.isBismillah ? undefined : bundle.surah}
                        data-ayah-num={bundle.isBismillah ? undefined : bundle.ayah}
                        data-word-index={bundle.isBismillah ? undefined : w.wordIndex + 1}
                        data-page-num={bundle.isBismillah ? undefined : currentPage}
                      >
                        {w.textUthmani}
                      </span>{' '}
                    </React.Fragment>
                  );
                });

                if (bundle.isBismillah) {
                  return (
                    <React.Fragment key={bundle.verseKey}>
                      <SurahCalligraphyBanner surahId={bundle.surah} rowHeight={rowHeight} />
                      <div
                        className="bismillah-block"
                        style={{
                          height: `${rowHeight.toFixed(2)}px`,
                          lineHeight: `${rowHeight.toFixed(2)}px`
                        }}
                      >
                        {wordNodes}
                      </div>
                    </React.Fragment>
                  );
                }

                const showNormalBanner = bundle.ayah === 1 && (bundle.surah === 1 || bundle.surah === 9);
                return (
                  <React.Fragment key={bundle.verseKey}>
                    {showNormalBanner && <SurahCalligraphyBanner surahId={bundle.surah} rowHeight={rowHeight} />}
                    {wordNodes}
                    <span
                      className={`ayah-medallion ${medallionLit ? 'lit' : ''}`}
                      data-surah-id={bundle.surah}
                      data-ayah-num={bundle.ayah}
                      data-page-num={currentPage}
                    >
                      ﴿{toArabicDigits(bundle.ayah)}﴾
                    </span>{' '}
                    {showAyahTr && ayahTranslations[bundle.verseKey] && (
                      <div
                        className={`ayah-translation-line ${aIdx <= currentAyahIdx ? 'visible' : ''}`}
                        dir={trRtl ? 'rtl' : 'ltr'}
                        style={{ lineHeight: `${rowHeight.toFixed(2)}px` }}
                      >
                        {ayahTranslations[bundle.verseKey]}
                      </div>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </div>
        </div>

        {userScrolledAway && (
          <button
            type="button"
            className="slate-live-btn"
            onClick={() => {
              setUserScrolledAway(false);
              scrollToActiveWord('smooth', true);
            }}
          >
            {strings.live}
          </button>
        )}
      </div>

      <div className="face-b-bezel" dir={isRtlLanguage(lang) ? 'rtl' : 'ltr'}>
        <span className="telemetry-text telemetry-left">
          <span
            className={`slate-status-dot ${
              phase === 'PLAYING' ? 'playing' : phase === 'PAUSED' ? 'paused' : ''
            }`}
          />
          <span className="telemetry-label">{telemetryLeft}</span>
        </span>

        <div className="face-b-right-cluster">
          <div className="slate-transport-group" role="group" aria-label="Audio mute control" dir="ltr">
            <button
              type="button"
              className={`slate-transport-btn ${isMuted ? 'muted' : ''}`}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              aria-pressed={isMuted}
              title={isMuted ? 'Unmute (M)' : 'Mute (M)'}
              onClick={onToggleMute}
            >
              {isMuted ? (
                <svg viewBox="0 0 24 24" className="slate-transport-icon" aria-hidden="true">
                  <path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" />
                  <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="slate-transport-icon" aria-hidden="true">
                  <path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
          <span className="telemetry-text telemetry-right">{telemetryRight}</span>
        </div>
      </div>
    </section>
  );
};
