import { describe, it, expect } from 'vitest';
import {
  computeSlateMetrics,
  nextSlateLinePreset,
  SLATE_LINE_PRESETS,
  MIN_TEXT_SCALE,
  MAX_TEXT_SCALE
} from '../slate-metrics';

describe('Resizable Board Metrics (8..15 Ruled Lines & Text Scale)', () => {
  it('cycles cleanly through 8 -> 10 -> 12 -> 15 -> 8 line presets', () => {
    expect(nextSlateLinePreset(8)).toBe(10);
    expect(nextSlateLinePreset(10)).toBe(12);
    expect(nextSlateLinePreset(12)).toBe(15);
    expect(nextSlateLinePreset(15)).toBe(8);
  });

  it('keeps fontSize strictly within diacritic-safe row bounds across phone & desktop heights', () => {
    for (const frameH of [480, 520, 640]) {
      for (const lines of SLATE_LINE_PRESETS) {
        for (const scale of [MIN_TEXT_SCALE, 1.0, MAX_TEXT_SCALE]) {
          const m = computeSlateMetrics(frameH, lines, scale);
          expect(m.safeLines).toBe(lines);
          expect(m.fontSize).toBeLessThanOrEqual(m.rowHeight * 0.44 + 0.01);
          expect(m.fontSize).toBeGreaterThanOrEqual(11);
          expect(m.baselineLiftPx).toBeGreaterThanOrEqual(2);
          expect(Math.abs(m.viewportHeight - frameH)).toBeLessThan(0.01);
        }
      }
    }
  });
});
