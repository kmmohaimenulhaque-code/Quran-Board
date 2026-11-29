import React from 'react';
import { SevenSegment, SevenSegmentHyphen } from './SevenSegment';
import { RockerPair } from './RockerPair';
import type { RangeFocus } from '../core/types';
import { isRtlLanguage, type LangCode, type UiStrings } from '../core/i18n';

interface ControlFaceProps {
  reciterId: number;
  page: number;
  rangeStart: number;
  rangeEnd: number;
  rangeFocus: RangeFocus;
  repetition: number;
  bezelPeek: string | null;
  isError: boolean;
  localMp3Loaded: boolean;
  lang: LangCode;
  strings: UiStrings;
  onStepReciter: (delta: 1 | -1) => void;
  onStepPage: (delta: 1 | -1) => void;
  onStepRange: (delta: 1 | -1) => void;
  onFocusRange: (focus: RangeFocus) => void;
  onStepRepetition: (delta: 1 | -1) => void;
  onOpenMp3Slot: () => void;
}

export const ControlFace: React.FC<ControlFaceProps> = ({
  reciterId,
  page,
  rangeStart,
  rangeEnd,
  rangeFocus,
  repetition,
  bezelPeek,
  isError,
  localMp3Loaded,
  lang,
  strings,
  onStepReciter,
  onStepPage,
  onStepRange,
  onFocusRange,
  onStepRepetition,
  onOpenMp3Slot
}) => {
  const isThreeDigitRange = rangeStart >= 100 || rangeEnd >= 100;
  const rtl = isRtlLanguage(lang);

  return (
    <section className="slab-face face-a" aria-label="Control Deck" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="control-rows">
        <div className="control-row">
          <span className="row-label" dir={rtl ? 'rtl' : 'ltr'}>{strings.reciter}</span>
          <div className="led-readout" dir="ltr">
            <SevenSegment value={reciterId} minDigits={2} lang={lang} />
          </div>
          <RockerPair label="Reciter" onStep={onStepReciter} />
        </div>

        <div className="control-row">
          <span className="row-label" dir={rtl ? 'rtl' : 'ltr'}>{strings.pageNumber}</span>
          <div className="led-readout" dir="ltr">
            <SevenSegment value={page} minDigits={page >= 100 ? 3 : 2} lang={lang} />
          </div>
          <RockerPair label="Page number" onStep={onStepPage} />
        </div>

        <div className="control-row">
          <span className="row-label" dir={rtl ? 'rtl' : 'ltr'}>{strings.verseRanges}</span>
          <div className={`led-readout ${isThreeDigitRange ? 'compact' : ''}`} dir="ltr">
            <SevenSegment
              value={rangeStart}
              minDigits={rangeStart >= 100 ? 3 : 2}
              focused={rangeFocus === 'start'}
              lang={lang}
              onClick={() => onFocusRange('start')}
            />
            <SevenSegmentHyphen />
            <SevenSegment
              value={rangeEnd}
              minDigits={rangeEnd >= 100 ? 3 : 2}
              focused={rangeFocus === 'end'}
              lang={lang}
              onClick={() => onFocusRange('end')}
            />
          </div>
          <RockerPair label="Verse ranges" onStep={onStepRange} />
        </div>

        <div className="control-row">
          <span className="row-label" dir={rtl ? 'rtl' : 'ltr'}>{strings.repetition}</span>
          <div className="led-readout" dir="ltr">
            <SevenSegment value={repetition} minDigits={2} lang={lang} />
          </div>
          <RockerPair label="Repetition" onStep={onStepRepetition} />
        </div>
      </div>

      <div className="face-a-bezel" dir={rtl ? 'rtl' : 'ltr'}>
        <span className={`reciter-peek ${bezelPeek ? 'visible' : ''} ${isError ? 'error' : ''}`} dir={rtl ? 'rtl' : 'ltr'}>
          {bezelPeek ?? ''}
        </span>
        <button
          type="button"
          className={`mp3-slot-btn ${localMp3Loaded ? 'loaded' : ''}`}
          onClick={onOpenMp3Slot}
          title="Load local Surah Al-Baqarah MP3"
        >
          {localMp3Loaded ? strings.mp3Ok : strings.mp3Slot}
        </button>
      </div>
    </section>
  );
};
