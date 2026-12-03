import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AyahBundle, PlaybackPhase } from '../core/types';
import { isRtlLanguage, type LangCode, type UiStrings } from '../core/i18n';
import { computeSlateMetrics, MAX_TEXT_SCALE, MIN_TEXT_SCALE } from '../core/slate-metrics';

function toArabicDigits(num: number): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

function buildRuledGridSvgUrl(rowHeight: number): string {
  const h = Math.max(20, Number(rowHeight.toFixed(2)));
  const y = (h - 0.75).toFixed(2);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='12' height='${h}' viewBox='0 0 12 ${h}'><line x1='0' y1='${y}' x2='12' y2='${y}' stroke='rgba(116,208,236,0.22)' stroke-width='1' stroke-dasharray='3,3'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

interface RecitationSlateProps {
  bundles: AyahBundle[];
  currentAyahIdx: number;
  activeWordIndex: number;
  phase: PlaybackPhase;
  telemetryLeft: string;
  telemetryRight: string;
  playbackRate: number;
  isMuted: boolean;
  slateLines: number;
  textScale: number;
  lang: LangCode;
  strings: UiStrings;
  onCycleSpeed: () => void;
  onCycleLines: () => void;
  onStepTextScale: (delta: 1 | -1) => void;
  onToggleMute: () => void;
  onTapAyah: (bundle: AyahBundle) => void;
  onStopAndFlip: () => void;
}

export const RecitationSlate: React.FC<RecitationSlateProps> = ({
  bundles,
  currentAyahIdx,
  activeWordIndex,
  phase,
  telemetryLeft,
  telemetryRight,
  playbackRate,
  isMuted,
  slateLines,
  textScale,
  lang,
  strings,
  onCycleSpeed,
  onCycleLines,
  onStepTextScale,
  onToggleMute,
  onTapAyah,
  onStopAndFlip
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLSpanElement | null>(null);
  const tapOriginRef = useRef<{ x: number; y: number } | null>(null);
  const programmaticScrollUntilRef = useRef(0);

  const [frameHeight, setFrameHeight] = useState(592);
  const [userScrolledAway, setUserScrolledAway] = useState(false);

  useEffect(() => {
    const updateMetrics = () => {
      if (frameRef.current && frameRef.current.clientHeight > 0) {
        setFrameHeight(frameRef.current.clientHeight);
      }
    };
    updateMetrics();
    window.addEventListener('resize', updateMetrics);
    return () => window.removeEventListener('resize', updateMetrics);
  }, []);

  const metrics = computeSlateMetrics(frameHeight, slateLines, textScale);
  const { safeLines, safeScale, rowHeight, fontSize, baselineLiftPx } = metrics;
  const ruledBgImage = useMemo(() => buildRuledGridSvgUrl(rowHeight), [rowHeight]);

  const scrollToActiveWord = useCallback(
    (behavior: ScrollBehavior = 'smooth', force = false) => {
      const vp = viewportRef.current;
      const el = activeWordRef.current;
      if (!vp || !el) return;

      const vpRect = vp.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      if (vpRect.height <= 0) return;

      const bottomMargin = rowHeight * 0.45;
      const isBelow = elRect.bottom > vpRect.bottom - bottomMargin;
      const isAbove = elRect.top < vpRect.top + 2;

      if (force || isBelow || isAbove) {
        // Place the active line comfortably ~35% down from the top so upcoming lines stay visible
        const delta = elRect.top - vpRect.top - vpRect.height * 0.32;
        const targetTop = Math.max(0, vp.scrollTop + delta);
        programmaticScrollUntilRef.current = Date.now() + 500;
        vp.scrollTo({ top: targetTop, behavior });
      }
    },
    [rowHeight]
  );

  // Reset scroll to top on new bundle sequence or PASS_RESET
  useEffect(() => {
    setUserScrolledAway(false);
    const vp = viewportRef.current;
    if (vp) {
      programmaticScrollUntilRef.current = Date.now() + 450;
      vp.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [bundles]);

  useEffect(() => {
    const isStartOfPass =
      phase === 'PASS_RESET' ||
      (currentAyahIdx === 0 && activeWordIndex === 0) ||
      (Boolean(bundles[0]?.isBismillah) && currentAyahIdx === 1 && activeWordIndex === 0);

    if (isStartOfPass) {
      setUserScrolledAway(false);
      const vp = viewportRef.current;
      if (vp && vp.scrollTop > 0) {
        programmaticScrollUntilRef.current = Date.now() + 450;
        vp.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (!userScrolledAway) {
      scrollToActiveWord('smooth', false);
    }
  }, [
    currentAyahIdx,
    activeWordIndex,
    bundles,
    rowHeight,
    safeLines,
    safeScale,
    phase,
    userScrolledAway,
    scrollToActiveWord
  ]);

  const handleViewportScroll = useCallback(() => {
    if (Date.now() <= programmaticScrollUntilRef.current) return;
    const vp = viewportRef.current;
    const el = activeWordRef.current;
    if (!vp || !el) return;
    const vpRect = vp.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    const visible = elRect.bottom <= vpRect.bottom + 8 && elRect.top >= vpRect.top - 8;
    setUserScrolledAway(!visible);
  }, []);

  return (
    <section className="slab-face face-b" aria-label="Recitation Slate">
      <div className="face-b-top-bar">
        <button
          type="button"
          className={`slate-pill speed-pill ${playbackRate !== 1 ? 'boosted' : ''}`}
          onClick={onCycleSpeed}
          title="Cycle playback speed"
        >
          {playbackRate}×
        </button>

        <div className="slate-display-controls" role="group" aria-label="Board Display Controls">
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
          onPointerDown={(e) => {
            tapOriginRef.current = { x: e.clientX, y: e.clientY };
          }}
          onClick={(e) => {
            if (tapOriginRef.current) {
              const dx = Math.abs(e.clientX - tapOriginRef.current.x);
              const dy = Math.abs(e.clientY - tapOriginRef.current.y);
              tapOriginRef.current = null;
              if (dx > 8 || dy > 8) return;
            }
            const targetEl = e.target as HTMLElement | null;
            const ayahAttr = targetEl?.closest('[data-ayah-idx]')?.getAttribute('data-ayah-idx');
            let chosen: AyahBundle | undefined;
            if (ayahAttr !== null && ayahAttr !== undefined) {
              const idx = Number(ayahAttr);
              if (Number.isFinite(idx) && bundles[idx] && !bundles[idx].isBismillah) {
                chosen = bundles[idx];
              }
            }
            if (!chosen) {
              const cur = bundles[currentAyahIdx];
              chosen = cur && !cur.isBismillah ? cur : bundles.find((b) => !b.isBismillah);
            }
            if (chosen) onTapAyah(chosen);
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
              transform: `translateY(-${baselineLiftPx.toFixed(2)}px)`,
              paddingBottom: `${(rowHeight * 1.5).toFixed(2)}px`
            }}
          >
            {bundles.map((bundle, aIdx) => {
              const medallionLit =
                aIdx < currentAyahIdx ||
                (aIdx === currentAyahIdx && activeWordIndex >= bundle.words.length);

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
                    <span ref={isActive ? activeWordRef : undefined} className={cls} data-ayah-idx={bundle.isBismillah ? undefined : aIdx}>
                      {w.textUthmani}
                    </span>{' '}
                  </React.Fragment>
                );
              });

              if (bundle.isBismillah) {
                return (
                  <div
                    key={bundle.verseKey}
                    className="bismillah-block"
                    style={{
                      height: `${rowHeight.toFixed(2)}px`,
                      lineHeight: `${rowHeight.toFixed(2)}px`
                    }}
                  >
                    {wordNodes}
                  </div>
                );
              }

              return (
                <React.Fragment key={bundle.verseKey}>
                  {wordNodes}
                  <span className={`ayah-medallion ${medallionLit ? 'lit' : ''}`} data-ayah-idx={aIdx}>
                    ﴿{toArabicDigits(bundle.ayah)}﴾
                  </span>{' '}
                </React.Fragment>
              );
            })}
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
