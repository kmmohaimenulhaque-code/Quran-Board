import type { LangCode } from './i18n';

export interface WordTapTarget {
  surahId: number;
  ayah: number;
  wordIndex: number; // 1-based word position within the ayah
  page: number;
  textUthmani: string;
}

export interface WordMeaningEntry {
  textUthmani: string;
  meaning: string;
  transliteration: string;
  isEnglishFallback: boolean;
}

export type RawMorphSegment = [arabic: string, pos: string, features: string];

export interface ParsedMorphSegment {
  arabic: string;
  role: 'prefix' | 'stem' | 'suffix';
  pos: string;
  tags: string[];
}

export interface ParsedWordMorphology {
  root: string | null;
  lemma: string | null;
  verbForm: string | null;
  primaryPos: string;
  featureTags: string[];
  segments: ParsedMorphSegment[];
}

const SKIP_FEATURE_KEYS = new Set(['PREF', 'SUFF', 'STEM', 'POS']);

export function parseMorphologySegments(rawSegments: RawMorphSegment[] | undefined): ParsedWordMorphology | null {
  if (!rawSegments || rawSegments.length === 0) return null;

  let root: string | null = null;
  let lemma: string | null = null;
  let verbForm: string | null = null;
  let primaryPos = '';
  const featureSet = new Set<string>();
  const segments: ParsedMorphSegment[] = [];

  for (const [arabic, pos, features] of rawSegments) {
    const tokens = features.split('|').filter(Boolean);
    const isPref = tokens.includes('PREF');
    const isSuff = tokens.includes('SUFF');
    const role: 'prefix' | 'stem' | 'suffix' = isPref ? 'prefix' : isSuff ? 'suffix' : 'stem';
    const segTags: string[] = [];

    for (const tok of tokens) {
      if (tok.startsWith('ROOT:')) {
        if (!root && role === 'stem') root = tok.slice(5);
        else if (!root) root = tok.slice(5);
        continue;
      }
      if (tok.startsWith('LEM:')) {
        if (role === 'stem' || !lemma) lemma = tok.slice(4);
        continue;
      }
      if (tok.startsWith('VF:')) {
        if (!verbForm) verbForm = tok;
        continue;
      }
      if (SKIP_FEATURE_KEYS.has(tok)) continue;
      segTags.push(tok);
      if (role === 'stem') featureSet.add(tok);
    }

    if (role === 'stem' && !primaryPos) {
      primaryPos = pos;
    }

    segments.push({ arabic, role, pos, tags: segTags });
  }

  if (!primaryPos && segments[0]) primaryPos = segments[0].pos;

  return {
    root,
    lemma,
    verbForm,
    primaryPos,
    featureTags: Array.from(featureSet),
    segments
  };
}

/**
 * Splits a raw Arabic ayah string into clean word tokens, skipping standalone pause marks
 * so 1-based word indices match Quran.com API v4 and the morphology corpus.
 */
const STANDALONE_PAUSE_MARKS = new Set(['ۖ', 'ۗ', 'ۘ', 'ۙ', 'ۚ', 'ۛ', 'ۜ', '۞', '۩']);

export function tokenizeVerseWords(textUthmani: string): string[] {
  const raw = textUthmani.replace(/^\uFEFF/, '').trim().split(/\s+/).filter(Boolean);
  const words: string[] = [];
  for (const tok of raw) {
    if (STANDALONE_PAUSE_MARKS.has(tok)) continue;
    // 37:130: "إِلْ يَاسِينَ" is one word in both Quran.com API v4 and Quranic Arabic Corpus
    if (tok === 'يَاسِينَ' && words.length > 0 && words[words.length - 1] === 'إِلْ') {
      words[words.length - 1] = 'إِلْ يَاسِينَ';
      continue;
    }
    words.push(tok);
  }
  return words;
}

const WBW_STORAGE_PREFIX = 'quran-board-wbw-v1';
const memoryWbwCache = new Map<string, Record<string, WordMeaningEntry>>();
const inFlightWbw = new Map<string, Promise<Record<string, WordMeaningEntry>>>();

export async function loadSurahWordMeanings(
  surah: number,
  lang: LangCode
): Promise<Record<string, WordMeaningEntry>> {
  const key = `${lang}:${surah}`;
  const mem = memoryWbwCache.get(key);
  if (mem) return mem;

  try {
    const raw = localStorage.getItem(`${WBW_STORAGE_PREFIX}:${key}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, WordMeaningEntry>;
      memoryWbwCache.set(key, parsed);
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }

  const inflight = inFlightWbw.get(key);
  if (inflight) return inflight;

  const job = (async (): Promise<Record<string, WordMeaningEntry>> => {
    const map: Record<string, WordMeaningEntry> = {};
    const url = `https://api.quran.com/api/v4/verses/by_chapter/${surah}?language=${lang}&words=true&word_fields=text_uthmani,transliteration,translation&per_page=300`;
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const json = (await resp.json()) as {
        verses?: Array<{
          verse_number: number;
          words?: Array<{
            position: number;
            char_type_name?: string;
            text_uthmani?: string;
            translation?: { text?: string; language_name?: string };
            transliteration?: { text?: string };
          }>;
        }>;
      };
      for (const verse of json.verses ?? []) {
        let wordPos = 0;
        for (const w of verse.words ?? []) {
          if (w.char_type_name && w.char_type_name !== 'word') continue;
          wordPos += 1;
          const trLang = (w.translation?.language_name ?? '').toLowerCase();
          map[`${verse.verse_number}:${wordPos}`] = {
            textUthmani: w.text_uthmani ?? '',
            meaning: w.translation?.text ?? '',
            transliteration: w.transliteration?.text ?? '',
            isEnglishFallback: lang !== 'en' && trLang === 'english'
          };
        }
      }
      if (Object.keys(map).length > 0) {
        memoryWbwCache.set(key, map);
        try {
          localStorage.setItem(`${WBW_STORAGE_PREFIX}:${key}`, JSON.stringify(map));
        } catch {
          // Ignore quota errors
        }
      }
      return map;
    } finally {
      inFlightWbw.delete(key);
    }
  })();

  inFlightWbw.set(key, job);
  return job;
}

const memoryMorphCache = new Map<number, Record<string, RawMorphSegment[]>>();
const inFlightMorph = new Map<number, Promise<Record<string, RawMorphSegment[]>>>();

export async function loadSurahMorphology(
  surah: number
): Promise<Record<string, RawMorphSegment[]>> {
  const hit = memoryMorphCache.get(surah);
  if (hit) return hit;

  const inflight = inFlightMorph.get(surah);
  if (inflight) return inflight;

  const job = (async (): Promise<Record<string, RawMorphSegment[]>> => {
    try {
      const resp = await fetch(`/morphology/${surah}.json`);
      if (!resp.ok) return {};
      const data = (await resp.json()) as Record<string, RawMorphSegment[]>;
      memoryMorphCache.set(surah, data);
      return data;
    } catch {
      return {};
    } finally {
      inFlightMorph.delete(surah);
    }
  })();

  inFlightMorph.set(surah, job);
  return job;
}

export function formatArabicRoot(root: string): string {
  return root.split('').join(' ');
}
