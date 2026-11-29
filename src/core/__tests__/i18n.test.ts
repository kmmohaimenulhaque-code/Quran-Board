import { describe, it, expect } from 'vitest';
import {
  LANGUAGE_OPTIONS,
  UI_TRANSLATIONS,
  RECITER_TRANSLATIONS,
  getReciterDisplayName,
  getReciterShortName,
  getSurahDisplayName,
  isRtlLanguage
} from '../i18n';

describe('13-Language Persistent UI, Sheikh Reciters, 114 Surahs & RTL Localization', () => {
  it('lists all 13 languages in the exact requested order', () => {
    expect(LANGUAGE_OPTIONS.map((l) => l.nativeName)).toEqual([
      'English',
      'Français',
      'العربية',
      'Español',
      'Português',
      'Deutsch',
      'Русский',
      '普通话',
      'हिन्दी',
      'اردو',
      'বাংলা',
      'Bahasa Indonesia',
      '日本語'
    ]);
  });

  it('uses the exact requested Bengali religious terminology for Face A rows', () => {
    const bn = UI_TRANSLATIONS.bn;
    expect(bn.reciter).toBe('তেলাওয়াতকারী');
    expect(bn.pageNumber).toBe('পৃষ্ঠা নম্বর');
    expect(bn.verseRanges).toBe('আয়াত পরিসর');
    expect(bn.repetition).toBe('পুনরাবৃত্তি');
  });

  it('defines all UI keys, 6 Sheikh reciters, and all 114 Surah names across all 13 languages', () => {
    const enKeys = Object.keys(UI_TRANSLATIONS.en) as Array<keyof typeof UI_TRANSLATIONS.en>;
    for (const opt of LANGUAGE_OPTIONS) {
      const tr = UI_TRANSLATIONS[opt.code];
      expect(tr).toBeDefined();
      for (const k of enKeys) {
        expect(tr[k].trim().length).toBeGreaterThan(0);
      }
      for (let id = 1; id <= 6; id++) {
        expect(RECITER_TRANSLATIONS[opt.code][id].name.trim().length).toBeGreaterThan(0);
        expect(RECITER_TRANSLATIONS[opt.code][id].shortName.trim().length).toBeGreaterThan(0);
      }
      for (let s = 1; s <= 114; s++) {
        expect(getSurahDisplayName(s, opt.code).trim().length).toBeGreaterThan(0);
      }
    }
    expect(getReciterDisplayName(1, 'en')).toBe('Sheikh Muhammad Hisham');
    expect(getReciterShortName(1, 'en')).toBe('HISHAM');
    expect(getSurahDisplayName(1, 'bn')).toBe('আল-ফাতিহা');
    expect(getSurahDisplayName(114, 'ur')).toBe('سورۃ الناس');
    expect(isRtlLanguage('ar')).toBe(true);
    expect(isRtlLanguage('ur')).toBe(true);
    expect(isRtlLanguage('bn')).toBe(false);
  });
});
