import React, { useEffect, useRef } from 'react';
import { SevenSegment, SevenSegmentHyphen } from './SevenSegment';
import { RockerPair } from './RockerPair';
import type { RangeFocus } from '../core/types';
import type { FaceARowIndex } from './EdgeControls';
import { getReciterDisplayName, getSurahDisplayName, isRtlLanguage, type LangCode, type UiStrings } from '../core/i18n';

interface ControlFaceProps {
  reciterId: number;
  page: number;
  pageMaxVerse: number;
  activeSurahId: number;
  rangeStart: number;
  rangeEnd: number;
  rangeFocus: RangeFocus;
  repetition: number;
  activeRow: FaceARowIndex;
  focusRequestSeq: number;
  bezelPeek: string | null;
  isError: boolean;
  localMp3Loaded: boolean;
  lang: LangCode;
  strings: UiStrings;
  onSelectRow: (row: FaceARowIndex) => void;
  onStepReciter: (delta: 1 | -1) => void;
  onStepPage: (delta: 1 | -1) => void;
  onStepRange: (delta: 1 | -1) => void;
  onFocusRange: (focus: RangeFocus) => void;
  onStepRepetition: (delta: 1 | -1) => void;
  onOpenMp3Slot: () => void;
  onClearMp3Slot?: () => void;
}

export const ControlFace: React.FC<ControlFaceProps> = ({
  reciterId,
  page,
  pageMaxVerse,
  activeSurahId,
  rangeStart,
  rangeEnd,
  rangeFocus,
  repetition,
  activeRow,
  focusRequestSeq,
  bezelPeek,
  isError,
  localMp3Loaded,
  lang,
  strings,
  onSelectRow,
  onStepReciter,
  onStepPage,
  onStepRange,
  onFocusRange,
  onStepRepetition,
  onOpenMp3Slot,
  onClearMp3Slot
}) => {
  const isThreeDigitRange = rangeStart >= 100 || rangeEnd >= 100;
  const rtl = isRtlLanguage(lang);
  const rowRefs = [
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null)
  ];

  useEffect(() => {
    if (focusRequestSeq > 0) {
      rowRefs[activeRow]?.current?.focus();
    }
  }, [activeRow, focusRequestSeq]);

  const reciterName = getReciterDisplayName(reciterId, lang);
  const surahName = getSurahDisplayName(activeSurahId, lang);

  return (
    <section className="slab-face face-a" aria-label="Control Deck" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="control-rows">
        <div
          ref={rowRefs[0]}
          className={`control-row ${activeRow === 0 ? 'focused-row' : ''}`}
          role="spinbutton"
          tabIndex={0}
          aria-label={strings.reciter}
          aria-valuemin={1}
          aria-valuemax={6}
          aria-valuenow={reciterId}
          aria-valuetext={reciterName}
          onFocus={() => onSelectRow(0)}
          onClick={() => onSelectRow(0)}
        >
          <span className="row-label" dir={rtl ? 'rtl' : 'ltr'}>{strings.reciter}</span>
          <div className="led-readout" dir="ltr">
            <SevenSegment value={reciterId} minDigits={2} lang={lang} />
          </div>
          <RockerPair label={strings.reciter} onStep={onStepReciter} />
        </div>

        <div
          ref={rowRefs[1]}
          className={`control-row ${activeRow === 1 ? 'focused-row' : ''}`}
          role="spinbutton"
          tabIndex={0}
          aria-label={strings.pageNumber}
          aria-valuemin={1}
          aria-valuemax={604}
          aria-valuenow={page}
          aria-valuetext={`${strings.pageNumber} ${page} · ${surahName}`}
          onFocus={() => onSelectRow(1)}
          onClick={() => onSelectRow(1)}
        >
          <span className="row-label" dir={rtl ? 'rtl' : 'ltr'}>{strings.pageNumber}</span>
          <div className="led-readout" dir="ltr">
            <SevenSegment value={page} minDigits={page >= 100 ? 3 : 2} lang={lang} />
          </div>
          <RockerPair label={strings.pageNumber} onStep={onStepPage} />
        </div>

        <div
          ref={rowRefs[2]}
          className={`control-row ${activeRow === 2 ? 'focused-row' : ''}`}
          role="spinbutton"
          tabIndex={0}
          aria-label={strings.verseRanges}
          aria-valuemin={1}
          aria-valuemax={Math.max(1, pageMaxVerse)}
          aria-valuenow={rangeFocus === 'start' ? rangeStart : rangeEnd}
          aria-valuetext={`${surahName} ${activeSurahId}:${rangeStart}–${rangeEnd} (${rangeFocus})`}
          onFocus={() => onSelectRow(2)}
          onClick={() => onSelectRow(2)}
        >
          <span className="row-label" dir={rtl ? 'rtl' : 'ltr'}>{strings.verseRanges}</span>
          <div className={`led-readout ${isThreeDigitRange ? 'compact' : ''}`} dir="ltr">
            <SevenSegment
              value={rangeStart}
              minDigits={rangeStart >= 100 ? 3 : 2}
              focused={rangeFocus === 'start'}
              lang={lang}
              onClick={() => {
                onSelectRow(2);
                onFocusRange('start');
              }}
            />
            <SevenSegmentHyphen />
            <SevenSegment
              value={rangeEnd}
              minDigits={rangeEnd >= 100 ? 3 : 2}
              focused={rangeFocus === 'end'}
              lang={lang}
              onClick={() => {
                onSelectRow(2);
                onFocusRange('end');
              }}
            />
          </div>
          <RockerPair label={strings.verseRanges} onStep={onStepRange} />
        </div>

        <div
          ref={rowRefs[3]}
          className={`control-row ${activeRow === 3 ? 'focused-row' : ''}`}
          role="spinbutton"
          tabIndex={0}
          aria-label={strings.repetition}
          aria-valuemin={1}
          aria-valuemax={99}
          aria-valuenow={repetition}
          aria-valuetext={`${strings.repetition} ${repetition}`}
          onFocus={() => onSelectRow(3)}
          onClick={() => onSelectRow(3)}
        >
          <span className="row-label" dir={rtl ? 'rtl' : 'ltr'}>{strings.repetition}</span>
          <div className="led-readout" dir="ltr">
            <SevenSegment value={repetition} minDigits={2} lang={lang} />
          </div>
          <RockerPair label={strings.repetition} onStep={onStepRepetition} />
        </div>
      </div>

      <div className="face-a-bezel" dir={rtl ? 'rtl' : 'ltr'}>
        <span className={`reciter-peek ${bezelPeek ? 'visible' : ''} ${isError ? 'error' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>
          {bezelPeek ?? ''}
        </span>
        <div className="mp3-slot-wrap">
          <button
            type="button"
            className={`mp3-slot-btn ${localMp3Loaded ? 'loaded' : ''}`}
            onClick={onOpenMp3Slot}
            title="Load local MP3 recitation"
          >
            {localMp3Loaded ? strings.mp3Ok : strings.mp3Slot}
          </button>
          {localMp3Loaded && onClearMp3Slot && (
            <button
              type="button"
              className="mp3-eject-btn"
              onClick={onClearMp3Slot}
              aria-label="Unload local MP3"
              title="Unload local MP3"
            >
              ×
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
