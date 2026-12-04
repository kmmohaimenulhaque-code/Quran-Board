import type { LangCode } from './i18n';

export type TranslationMode = 'off' | 'ayah';

export interface TranslatorEdition {
  id: string;
  lang: LangCode;
  name: string;
  nativeName: string;
  rtl?: boolean;
  source: 'alquran';
}

export const TRANSLATOR_EDITIONS: readonly TranslatorEdition[] = [
  // English (Yusuf Ali default)
  { id: 'en.yusufali', lang: 'en', name: 'Abdullah Yusuf Ali', nativeName: 'Abdullah Yusuf Ali', source: 'alquran' },
  { id: 'en.sahih', lang: 'en', name: 'Sahih International', nativeName: 'Sahih International', source: 'alquran' },
  { id: 'en.pickthall', lang: 'en', name: 'Marmaduke Pickthall', nativeName: 'Marmaduke Pickthall', source: 'alquran' },
  // Bengali
  { id: 'bn.bengali', lang: 'bn', name: 'Muhiuddin Khan', nativeName: 'মুহিউদ্দীন খান', source: 'alquran' },
  { id: 'bn.hoque', lang: 'bn', name: 'Zohurul Hoque', nativeName: 'জহুরুল হক', source: 'alquran' },
  // Urdu
  { id: 'ur.jalandhry', lang: 'ur', name: 'Fateh Muhammad Jalandhari', nativeName: 'فتح محمد جالندھری', rtl: true, source: 'alquran' },
  { id: 'ur.maududi', lang: 'ur', name: 'Abul Ala Maududi', nativeName: 'ابوالاعلیٰ مودودی', rtl: true, source: 'alquran' },
  // Arabic
  { id: 'ar.muyassar', lang: 'ar', name: 'Al-Muyassar', nativeName: 'التفسير الميسر', rtl: true, source: 'alquran' },
  { id: 'ar.jalalayn', lang: 'ar', name: 'Al-Jalalayn', nativeName: 'تفسير الجلالين', rtl: true, source: 'alquran' },
  // French
  { id: 'fr.hamidullah', lang: 'fr', name: 'Muhammad Hamidullah', nativeName: 'Muhammad Hamidullah', source: 'alquran' },
  // Spanish
  { id: 'es.cortes', lang: 'es', name: 'Julio Cortés', nativeName: 'Julio Cortés', source: 'alquran' },
  { id: 'es.asad', lang: 'es', name: 'Muhammad Asad', nativeName: 'Muhammad Asad', source: 'alquran' },
  // Portuguese
  { id: 'pt.elhayek', lang: 'pt', name: 'Samir El-Hayek', nativeName: 'Samir El-Hayek', source: 'alquran' },
  // German
  { id: 'de.bubenheim', lang: 'de', name: 'Bubenheim & Elyas', nativeName: 'Bubenheim & Elyas', source: 'alquran' },
  { id: 'de.aburida', lang: 'de', name: 'Abu Rida', nativeName: 'Abu Rida', source: 'alquran' },
  // Russian
  { id: 'ru.kuliev', lang: 'ru', name: 'Elmir Kuliev', nativeName: 'Эльмир Кулиев', source: 'alquran' },
  { id: 'ru.osmanov', lang: 'ru', name: 'Magomed-Nuri Osmanov', nativeName: 'М.-Н. Османов', source: 'alquran' },
  // Chinese
  { id: 'zh.jian', lang: 'zh', name: 'Ma Jian', nativeName: '马坚', source: 'alquran' },
  // Hindi
  { id: 'hi.hindi', lang: 'hi', name: 'Suhel Farooq Khan', nativeName: 'सुहेल फ़ारूक़ ख़ान', source: 'alquran' },
  // Indonesian
  { id: 'id.indonesian', lang: 'id', name: 'Kemenag RI', nativeName: 'Kementerian Agama RI', source: 'alquran' },
  // Japanese
  { id: 'ja.japanese', lang: 'ja', name: 'Ryoichi Mita', nativeName: '三田了一', source: 'alquran' }
];

export function getTranslatorsForLang(lang: LangCode): TranslatorEdition[] {
  return TRANSLATOR_EDITIONS.filter((t) => t.lang === lang);
}

export function getDefaultTranslatorForLang(lang: LangCode): string {
  return getTranslatorsForLang(lang)[0]?.id ?? 'en.yusufali';
}

export function getTranslatorById(id: string): TranslatorEdition | undefined {
  return TRANSLATOR_EDITIONS.find((t) => t.id === id);
}

export interface TranslationUiCopy {
  title: string;
  off: string;
  on: string;
  translators: string;
}

const TR_COPY: Record<LangCode, TranslationUiCopy> = {
  en: { title: 'Translation', off: 'OFF', on: 'ON', translators: 'Translators' },
  fr: { title: 'Traduction', off: 'OFF', on: 'ACTIF', translators: 'Traducteurs' },
  ar: { title: 'الترجمة', off: 'إيقاف', on: 'تفعيل', translators: 'المترجمون' },
  es: { title: 'Traducción', off: 'OFF', on: 'ACTIVO', translators: 'Traductores' },
  pt: { title: 'Tradução', off: 'OFF', on: 'ATIVO', translators: 'Tradutores' },
  de: { title: 'Übersetzung', off: 'AUS', on: 'AN', translators: 'Übersetzer' },
  ru: { title: 'Перевод', off: 'ВЫКЛ', on: 'ВКЛ', translators: 'Переводчики' },
  zh: { title: '译文', off: '关', on: '开', translators: '译者' },
  hi: { title: 'अनुवाद', off: 'बंद', on: 'चालू', translators: 'अनुवादक' },
  ur: { title: 'ترجمہ', off: 'بند', on: 'چالو', translators: 'مترجمین' },
  bn: { title: 'অনুবাদ', off: 'বন্ধ', on: 'চালু', translators: 'অনুবাদক' },
  id: { title: 'Terjemahan', off: 'MATI', on: 'AKTIF', translators: 'Penerjemah' },
  ja: { title: '翻訳', off: 'オフ', on: 'オン', translators: '翻訳者' }
};

export function getTranslationCopy(lang: LangCode): TranslationUiCopy {
  return TR_COPY[lang] ?? TR_COPY.en;
}

const TR_STORAGE_PREFIX = 'quran-board-tr-surah-v1';
const memorySurahTrCache = new Map<string, Record<string, string>>();
const inFlightSurahTr = new Map<string, Promise<Record<string, string>>>();

export async function loadSurahTranslation(editionId: string, surah: number): Promise<Record<string, string>> {
  const key = `${editionId}:${surah}`;
  const mem = memorySurahTrCache.get(key);
  if (mem) return mem;

  try {
    const raw = localStorage.getItem(`${TR_STORAGE_PREFIX}:${key}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      memorySurahTrCache.set(key, parsed);
      return parsed;
    }
  } catch {
    // Ignore storage read errors
  }

  const existing = inFlightSurahTr.get(key);
  if (existing) return existing;

  const job = (async () => {
    try {
      const localRes = await fetch(`/translations/editions/${editionId}/${surah}.json`);
      if (localRes.ok) {
        const localData = (await localRes.json()) as Record<string, string>;
        memorySurahTrCache.set(key, localData);
        try {
          localStorage.setItem(`${TR_STORAGE_PREFIX}:${key}`, JSON.stringify(localData));
        } catch {
          // Ignore quota
        }
        return localData;
      }
    } catch {
      // Fallback to network API
    }

    try {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${surah}/${editionId}`, {
        signal: AbortSignal.timeout(9000)
      });
      if (res.ok) {
        const json = (await res.json()) as {
          data?: { ayahs?: Array<{ numberInSurah?: number; text?: string }> };
        };
        const out: Record<string, string> = {};
        for (const a of json.data?.ayahs ?? []) {
          if (typeof a.numberInSurah === 'number' && typeof a.text === 'string') {
            out[`${surah}:${a.numberInSurah}`] = a.text.trim();
          }
        }
        if (Object.keys(out).length > 0) {
          memorySurahTrCache.set(key, out);
          try {
            localStorage.setItem(`${TR_STORAGE_PREFIX}:${key}`, JSON.stringify(out));
          } catch {
            // Ignore quota
          }
          return out;
        }
      }
    } catch {
      // Offline or unreachable
    }
    return {};
  })();

  inFlightSurahTr.set(key, job);
  try {
    return await job;
  } finally {
    inFlightSurahTr.delete(key);
  }
}
