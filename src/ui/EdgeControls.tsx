import { useEffect } from 'react';
import type { PlaybackPhase, RangeFocus } from '../core/types';

export type FaceARowIndex = 0 | 1 | 2 | 3;

interface EdgeControlsProps {
  phase: PlaybackPhase;
  flipped: boolean;
  rtl: boolean;
  drawerOpen: boolean;
  activeRow: FaceARowIndex;
  rangeFocus: RangeFocus;
  onCloseDrawer: () => void;
  onFocusRow: (row: FaceARowIndex) => void;
  onFocusRange: (focus: RangeFocus) => void;
  onStepRow: (row: FaceARowIndex, delta: 1 | -1) => void;
  onStart: () => void;
  onTogglePause: () => void;
  onStopAndFlip: () => void;
  onStepAyah: (delta: 1 | -1) => void;
  onStepSpeed: (delta: 1 | -1) => void;
  onToggleMute: () => void;
  onToggleReadingMode: () => void;
  onCycleTranslationMode?: () => void;
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

function isInteractiveButton(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === 'BUTTON' || target.closest('button') !== null;
}

export function useEdgeKeyboardShortcuts({
  phase,
  flipped,
  rtl,
  drawerOpen,
  activeRow,
  rangeFocus,
  onCloseDrawer,
  onFocusRow,
  onFocusRange,
  onStepRow,
  onStart,
  onTogglePause,
  onStopAndFlip,
  onStepAyah,
  onStepSpeed,
  onToggleMute,
  onToggleReadingMode,
  onCycleTranslationMode
}: EdgeControlsProps): void {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // Always allow Escape to close an open drawer
      if (drawerOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          onCloseDrawer();
        }
        return;
      }

      if (isEditableElement(e.target)) return;

      // -----------------------------------------------------------------------
      // FACE B (Recitation Slate) Keybindings
      // -----------------------------------------------------------------------
      if (flipped || phase !== 'IDLE') {
        if (e.key === 'Escape') {
          e.preventDefault();
          onStopAndFlip();
          return;
        }
        if (e.code === 'Space' || e.key === 'Enter') {
          if (isInteractiveButton(e.target)) return;
          e.preventDefault();
          onTogglePause();
          return;
        }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          // Mirror ArrowLeft/ArrowRight in RTL (Arabic/Urdu): ArrowLeft advances, ArrowRight goes back
          const forward = rtl ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
          onStepAyah(forward ? 1 : -1);
          return;
        }
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          onStepSpeed(e.key === 'ArrowUp' ? 1 : -1);
          return;
        }
        if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          onToggleMute();
          return;
        }
        if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          onToggleReadingMode();
          return;
        }
        return;
      }

      // -----------------------------------------------------------------------
      // FACE A (Control Deck) Keybindings
      // -----------------------------------------------------------------------
      if (e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        onFocusRow((Number(e.key) - 1) as FaceARowIndex);
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        onStepRow(activeRow, e.key === 'ArrowUp' ? 1 : -1);
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const isNext = rtl ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';

        if (activeRow === 2) {
          // Row 3 (Verse ranges): toggle start <-> end digits first; step past edge to adjacent row
          if (isNext && rangeFocus === 'start') {
            onFocusRange('end');
            return;
          }
          if (!isNext && rangeFocus === 'end') {
            onFocusRange('start');
            return;
          }
        }

        const nextRow = (isNext ? (activeRow + 1) % 4 : (activeRow + 3) % 4) as FaceARowIndex;
        onFocusRow(nextRow);
        return;
      }

      if (e.code === 'Space' || e.key === 'Enter') {
        if (isInteractiveButton(e.target)) return;
        e.preventDefault();
        onStart();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    phase,
    flipped,
    rtl,
    drawerOpen,
    activeRow,
    rangeFocus,
    onCloseDrawer,
    onFocusRow,
    onFocusRange,
    onStepRow,
    onStart,
    onTogglePause,
    onStopAndFlip,
    onStepAyah,
    onStepSpeed,
    onToggleMute,
    onToggleReadingMode,
    onCycleTranslationMode
  ]);
}
