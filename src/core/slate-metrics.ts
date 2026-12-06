export const SLATE_LINE_PRESETS = [8, 10, 12, 15] as const;
export const MIN_SLATE_LINES = 8;
export const MAX_SLATE_LINES = 15;
export const MIN_TEXT_SCALE = 0.8;
export const MAX_TEXT_SCALE = 1.25;
export const TEXT_SCALE_STEP = 0.05;

export interface SlateMetrics {
  safeLines: number;
  safeScale: number;
  rowHeight: number;
  fontSize: number;
  translationFontSize: number;
  translationFontSizeNonLatin: number;
  baselineLiftPx: number;
  viewportHeight: number;
}

export function clampSlateLines(lines: number): number {
  const n = Math.round(lines);
  if (!Number.isFinite(n)) return MIN_SLATE_LINES;
  return Math.max(MIN_SLATE_LINES, Math.min(MAX_SLATE_LINES, n));
}

export function clampTextScale(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  const clamped = Math.max(MIN_TEXT_SCALE, Math.min(MAX_TEXT_SCALE, scale));
  return Math.round(clamped * 100) / 100;
}

export function nextSlateLinePreset(current: number): number {
  const idx = SLATE_LINE_PRESETS.indexOf(current as (typeof SLATE_LINE_PRESETS)[number]);
  if (idx === -1) return SLATE_LINE_PRESETS[0];
  return SLATE_LINE_PRESETS[(idx + 1) % SLATE_LINE_PRESETS.length];
}

/**
 * Computes drift-free rowHeight, diacritic-safe fontSize, and proportional Arabic baseline lift
 * for any custom ruled line count (8..15) and user textScale (0.80x..1.25x).
 */
export function computeSlateMetrics(
  frameHeight: number,
  slateLines: number,
  textScale: number
): SlateMetrics {
  const safeLines = clampSlateLines(slateLines);
  const safeScale = clampTextScale(textScale);
  const safeFrameH = Math.max(160, Number.isFinite(frameHeight) ? frameHeight : 592);

  const rowHeight = safeFrameH / safeLines;
  const baseFontSize = rowHeight * 0.34;
  const maxSafeFontSize = rowHeight * 0.44;
  const fontSize = Math.max(
    11,
    Math.min(30, Math.min(maxSafeFontSize, Math.round(baseFontSize * safeScale * 10) / 10))
  );
  const translationFontSize = Math.max(10, Math.min(20, Math.round(fontSize * 0.62 * 10) / 10));
  const translationFontSizeNonLatin = Math.max(11, Math.min(22, Math.round(fontSize * 0.72 * 10) / 10));
  const baselineLiftPx = Math.max(2, Math.round(rowHeight * 0.085));

  return {
    safeLines,
    safeScale,
    rowHeight,
    fontSize,
    translationFontSize,
    translationFontSizeNonLatin,
    baselineLiftPx,
    viewportHeight: rowHeight * safeLines
  };
}
