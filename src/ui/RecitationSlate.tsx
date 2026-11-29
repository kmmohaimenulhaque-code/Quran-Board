import React, { useEffect, useRef, useState } from 'react';
import type { AyahBundle, PlaybackPhase } from '../core/types';
import { computeSlateMetrics, MAX_TEXT_SCALE, MIN_TEXT_SCALE } from '../core/slate-metrics';

function toArabicDigits(num: number): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

interface RecitationSlateProps {
  bundles: AyahBundle[];
  currentAyahIdx: number;
  activeWordIndex: number;
  phase: PlaybackPhase;
  telemetryLeft: string;
  telemetryRight: string;
  playbackRate: number;
  slateLines: number;
  textScale: number;
  onCycleSpeed: () => void;
  onCycleLines: () => void;
  onStepTextScale: (delta: 1 | -1) => void;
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
  slateLines,
  textScale,
  onCycleSpeed,
  onCycleLines,
  onStepTextScale,
  onStopAndFlip
}) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLSpanElement | null>(null);
  const pagingTimerRef = useRef<number | null>(null);

  const [frameHeight, setFrameHeight] = useState(592);
  const [slatePageIndex, setSlatePageIndex] = useState(0);
  const [isPaging, setIsPaging] = useState(false);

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
  const { safeLines, safeScale, rowHeight, fontSize, baselineLiftPx, viewportHeight } = metrics;

  useEffect(() => {
    setSlatePageIndex(0);
    setIsPaging(false);
  }, [bundles]);

  useEffect(() => {
    const isStartOfPass =
      phase === 'PASS_RESET' ||
      (currentAyahIdx === 0 && activeWordIndex === 0) ||
      (Boolean(bundles[0]?.isBismillah) && currentAyahIdx === 1 && activeWordIndex === 0);

    if (isStartOfPass) {
      setSlatePageIndex(0);
      return;
    }

    const vp = viewportRef.current;
    const el = activeWordRef.current;
    if (!vp || !el) return;

    const vpH = vp.clientHeight || viewportHeight;
    if (vpH <= 0) return;

    const wordTop = el.offsetTop;
    const targetPage = Math.max(0, Math.floor(wordTop / vpH));

    if (targetPage !== slatePageIndex) {
      setIsPaging(true);
      setSlatePageIndex(targetPage);
      if (pagingTimerRef.current) window.clearTimeout(pagingTimerRef.current);
      pagingTimerRef.current = window.setTimeout(() => setIsPaging(false), 180);
    }
  }, [currentAyahIdx, activeWordIndex, bundles, rowHeight, safeLines, safeScale, viewportHeight, phase, slatePageIndex]);

  useEffect(() => {
    return () => {
      if (pagingTimerRef.current) window.clearTimeout(pagingTimerRef.current);
    };
  }, []);

  const pageOffsetPx = slatePageIndex * viewportHeight;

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
          ↺ DECK
        </button>
      </div>

      <div className="slate-frame" ref={frameRef}>
        <div className="slate-grid-lines" aria-hidden="true">
          {Array.from({ length: safeLines }).map((_, idx) => (
            <div key={idx} className="slate-grid-row" />
          ))}
        </div>

        <div
          ref={viewportRef}
          className={`slate-text-viewport ${phase === 'PASS_RESET' ? 'fading' : ''} ${
            isPaging ? 'paging' : ''
          }`}
        >
          <div
            className="slate-words-layer"
            dir="rtl"
            lang="ar"
            style={{
              lineHeight: `${rowHeight.toFixed(2)}px`,
              fontSize: `${fontSize.toFixed(1)}px`,
              transform: `translateY(-${(pageOffsetPx + baselineLiftPx).toFixed(2)}px)`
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
                    <span ref={isActive ? activeWordRef : undefined} className={cls}>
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
                  <span className={`ayah-medallion ${medallionLit ? 'lit' : ''}`}>
                    ﴿{toArabicDigits(bundle.ayah)}﴾
                  </span>{' '}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      <div className="face-b-bezel">
        <span className="telemetry-text telemetry-left">
          <span
            className={`slate-status-dot ${
              phase === 'PLAYING' ? 'playing' : phase === 'PAUSED' ? 'paused' : ''
            }`}
          />
          <span className="telemetry-label">{telemetryLeft}</span>
        </span>
        <span className="telemetry-text telemetry-right">{telemetryRight}</span>
      </div>
    </section>
  );
};
