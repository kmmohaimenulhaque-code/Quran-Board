export type TafsirSourceType = 'qf' | 'qul' | 'public_v4' | 'alquran_cloud' | 'spa5k' | 'quranpedia' | 'bundled';

export interface TafsirEditionRecord {
  id: number | string;
  slug: string;
  bookSlug: string;
  bookTitle: string;
  author: string;
  languageCode: string;
  languageName: string;
  direction: 'ltr' | 'rtl';
  source: TafsirSourceType;
  isGoldStandard?: boolean;
  isShanENuzul?: boolean;
  isBundledOffline?: boolean;
  downloadAllowed?: boolean;
  licenseNote?: string;
  attribution: string;
}

export interface TafsirBookGroup {
  bookSlug: string;
  bookTitle: string;
  author: string;
  isGoldStandard: boolean;
  isShanENuzul: boolean;
  editions: TafsirEditionRecord[];
}

export const RTL_LANG_CODES = new Set(['ar', 'ur', 'fa', 'ps', 'he', 'sd', 'ku']);

export function getEditionDirection(languageCode: string): 'ltr' | 'rtl' {
  const normalized = (languageCode || '').toLowerCase().split('-')[0];
  return RTL_LANG_CODES.has(normalized) ? 'rtl' : 'ltr';
}

export function normalizeLanguageCode(rawNameOrCode: string): { code: string; name: string } {
  const raw = (rawNameOrCode || '').trim().toLowerCase();
  const map: Record<string, { code: string; name: string }> = {
    en: { code: 'en', name: 'English' },
    english: { code: 'en', name: 'English' },
    ar: { code: 'ar', name: 'Arabic' },
    arabic: { code: 'ar', name: 'Arabic' },
    ur: { code: 'ur', name: 'Urdu' },
    urdu: { code: 'ur', name: 'Urdu' },
    bn: { code: 'bn', name: 'Bengali' },
    bengali: { code: 'bn', name: 'Bengali' },
    ru: { code: 'ru', name: 'Russian' },
    russian: { code: 'ru', name: 'Russian' },
    ku: { code: 'ku', name: 'Kurdish' },
    kurdish: { code: 'ku', name: 'Kurdish' },
    central_kurdish: { code: 'ku', name: 'Kurdish' },
    'central kurdish': { code: 'ku', name: 'Kurdish' },
    fr: { code: 'fr', name: 'French' },
    french: { code: 'fr', name: 'French' },
    es: { code: 'es', name: 'Spanish' },
    spanish: { code: 'es', name: 'Spanish' },
    pt: { code: 'pt', name: 'Portuguese' },
    portuguese: { code: 'pt', name: 'Portuguese' },
    de: { code: 'de', name: 'German' },
    german: { code: 'de', name: 'German' },
    id: { code: 'id', name: 'Indonesian' },
    indonesian: { code: 'id', name: 'Indonesian' },
    tr: { code: 'tr', name: 'Turkish' },
    turkish: { code: 'tr', name: 'Turkish' },
    hi: { code: 'hi', name: 'Hindi' },
    hindi: { code: 'hi', name: 'Hindi' },
    zh: { code: 'zh', name: 'Chinese' },
    chinese: { code: 'zh', name: 'Chinese' },
    ja: { code: 'ja', name: 'Japanese' },
    japanese: { code: 'ja', name: 'Japanese' },
    fa: { code: 'fa', name: 'Persian' },
    persian: { code: 'fa', name: 'Persian' }
  };
  return map[raw] ?? { code: raw.slice(0, 8) || 'en', name: rawNameOrCode || 'English' };
}

/**
 * Extra licence-checked Tafsir al-Jalalayn editions (ar, en, id) pinned below
 * Ma'arif al-Qur'an and Tafsir Ibn Kathir. Fathul Bari remains PARKED.
 */
export const EXTRA_JALALAYN_EDITIONS: TafsirEditionRecord[] = [
  {
    id: 'jalalayn-ar',
    slug: 'ar-tafsir-al-jalalayn',
    bookSlug: 'al-jalalayn',
    bookTitle: 'Tafsir al-Jalalayn',
    author: 'Jalal al-Din al-Mahalli & Jalal al-Din al-Suyuti',
    languageCode: 'ar',
    languageName: 'Arabic',
    direction: 'rtl',
    source: 'alquran_cloud',
    downloadAllowed: true,
    attribution: 'تفسير الجلالين — الإمامان المحلي والسيوطي (Public Domain via QUL / AlQuran.cloud)'
  },
  {
    id: 'jalalayn-en',
    slug: 'en-al-jalalayn',
    bookSlug: 'al-jalalayn',
    bookTitle: 'Tafsir al-Jalalayn',
    author: 'Jalal al-Din al-Mahalli & Jalal al-Din al-Suyuti',
    languageCode: 'en',
    languageName: 'English',
    direction: 'ltr',
    source: 'spa5k',
    downloadAllowed: true,
    attribution: 'Tafsir al-Jalalayn (English, via spa5k)'
  },
  {
    id: 'jalalayn-id',
    slug: 'in-tafsir-jalalayn',
    bookSlug: 'al-jalalayn',
    bookTitle: 'Tafsir al-Jalalayn',
    author: 'Jalal al-Din al-Mahalli & Jalal al-Din al-Suyuti',
    languageCode: 'id',
    languageName: 'Indonesian',
    direction: 'ltr',
    source: 'spa5k',
    downloadAllowed: true,
    licenseNote: 'non_commercial',
    attribution: 'Tafsir al-Jalalayn (Indonesian, via spa5k — non-commercial terms)'
  }
];

/**
 * Verified 20-edition Quran Foundation catalog snapshot.
 * Merged dynamically with live QF / public v4 responses plus Tafsir al-Jalalayn.
 */
export const VERIFIED_QF_CATALOG_SNAPSHOT: TafsirEditionRecord[] = [
  {
    id: 168,
    slug: 'en-tafsir-maarif-ul-quran',
    bookSlug: 'maarif-ul-quran',
    bookTitle: "Ma'arif al-Qur'an",
    author: 'Mufti Muhammad Shafi',
    languageCode: 'en',
    languageName: 'English',
    direction: 'ltr',
    source: 'qf',
    isGoldStandard: true,
    downloadAllowed: true,
    attribution: "Ma'arif al-Qur'an — Mufti Muhammad Shafi (via Quran Foundation)"
  },
  {
    id: 169,
    slug: 'en-tafisr-ibn-kathir',
    bookSlug: 'ibn-kathir',
    bookTitle: 'Tafsir Ibn Kathir',
    author: 'Hafiz Ibn Kathir',
    languageCode: 'en',
    languageName: 'English',
    direction: 'ltr',
    source: 'qf',
    isGoldStandard: true,
    downloadAllowed: true,
    attribution: 'Tafsir Ibn Kathir (Abridged) — Hafiz Ibn Kathir (via Quran Foundation)'
  },
  {
    id: 14,
    slug: 'ar-tafsir-ibn-kathir',
    bookSlug: 'ibn-kathir',
    bookTitle: 'Tafsir Ibn Kathir',
    author: 'Hafiz Ibn Kathir',
    languageCode: 'ar',
    languageName: 'Arabic',
    direction: 'rtl',
    source: 'qf',
    isGoldStandard: true,
    downloadAllowed: true,
    attribution: 'تفسير ابن كثير — الحافظ ابن كثير (via Quran Foundation)'
  },
  {
    id: 160,
    slug: 'ur-tafseer-ibn-e-kaseer',
    bookSlug: 'ibn-kathir',
    bookTitle: 'Tafsir Ibn Kathir',
    author: 'Hafiz Ibn Kathir',
    languageCode: 'ur',
    languageName: 'Urdu',
    direction: 'rtl',
    source: 'qf',
    isGoldStandard: true,
    downloadAllowed: true,
    attribution: 'تفسیر ابن کثیر — حافظ ابن کثیر (via Quran Foundation)'
  },
  {
    id: 164,
    slug: 'bn-tafseer-ibn-e-kaseer',
    bookSlug: 'ibn-kathir',
    bookTitle: 'Tafsir Ibn Kathir',
    author: 'Hafiz Ibn Kathir',
    languageCode: 'bn',
    languageName: 'Bengali',
    direction: 'ltr',
    source: 'qf',
    isGoldStandard: true,
    downloadAllowed: true,
    attribution: 'তাফসীর ইবনে কাসীর — হাফিয ইবনে কাসীর (via Quran Foundation)'
  },
  {
    id: 16,
    slug: 'ar-tafsir-muyassar',
    bookSlug: 'al-muyassar',
    bookTitle: 'Tafsir al-Muyassar',
    author: 'King Fahd Quran Complex',
    languageCode: 'ar',
    languageName: 'Arabic',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'التفسير الميسر — مجمع الملك فهد (via Quran Foundation)'
  },
  {
    id: 15,
    slug: 'ar-tafsir-al-tabari',
    bookSlug: 'al-tabari',
    bookTitle: 'Tafsir al-Tabari',
    author: 'Imam Ibn Jarir al-Tabari',
    languageCode: 'ar',
    languageName: 'Arabic',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'تفسير الطبري — الإمام الطبري (via Quran Foundation)'
  },
  {
    id: 90,
    slug: 'ar-tafseer-al-qurtubi',
    bookSlug: 'al-qurtubi',
    bookTitle: 'Tafsir al-Qurtubi',
    author: 'Imam al-Qurtubi',
    languageCode: 'ar',
    languageName: 'Arabic',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'تفسير القرطبي — الإمام القرطبي (via Quran Foundation)'
  },
  {
    id: 91,
    slug: 'ar-tafseer-al-saddi',
    bookSlug: 'as-sadi',
    bookTitle: "Tafsir as-Sa'di",
    author: "Shaykh Abdur-Rahman as-Sa'di",
    languageCode: 'ar',
    languageName: 'Arabic',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'تفسير السعدي — الشيخ عبد الرحمن السعدي (via Quran Foundation)'
  },
  {
    id: 170,
    slug: 'ru-tafseer-al-saddi',
    bookSlug: 'as-sadi',
    bookTitle: "Tafsir as-Sa'di",
    author: "Shaykh Abdur-Rahman as-Sa'di",
    languageCode: 'ru',
    languageName: 'Russian',
    direction: 'ltr',
    source: 'qf',
    downloadAllowed: true,
    attribution: "Тафсир ас-Са'ади (via Quran Foundation)"
  },
  {
    id: 94,
    slug: 'ar-tafsir-al-baghawi',
    bookSlug: 'al-baghawi',
    bookTitle: 'Tafsir al-Baghawi',
    author: 'Imam al-Baghawi',
    languageCode: 'ar',
    languageName: 'Arabic',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'تفسير البغوي — الإمام البغوي (via Quran Foundation)'
  },
  {
    id: 93,
    slug: 'ar-tafsir-al-wasit',
    bookSlug: 'al-wasit',
    bookTitle: 'Tafsir al-Wasit',
    author: 'Muhammad Sayyid Tantawi',
    languageCode: 'ar',
    languageName: 'Arabic',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'التفسير الوسيط — محمد سيد طنطاوي (via Quran Foundation)'
  },
  {
    id: 381,
    slug: 'bn-tafsir-fathul-majid',
    bookSlug: 'fathul-majid',
    bookTitle: 'Tafsir Fathul Majid',
    author: 'Abdul Rahman bin Hasan',
    languageCode: 'bn',
    languageName: 'Bengali',
    direction: 'ltr',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'তাফসীর ফাতহুল মাজীদ (via Quran Foundation)'
  },
  {
    id: 165,
    slug: 'bn-tafsir-ahsanul-bayaan',
    bookSlug: 'ahsanul-bayaan',
    bookTitle: 'Tafsir Ahsanul Bayaan',
    author: 'Bayaan Foundation',
    languageCode: 'bn',
    languageName: 'Bengali',
    direction: 'ltr',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'তাফসীর আহসানুল বায়ান (via Quran Foundation)'
  },
  {
    id: 166,
    slug: 'bn-tafsir-abu-bakr-zakaria',
    bookSlug: 'abu-bakr-zakaria',
    bookTitle: 'Tafsir Abu Bakr Zakaria',
    author: 'Dr. Abu Bakr Muhammad Zakaria',
    languageCode: 'bn',
    languageName: 'Bengali',
    direction: 'ltr',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'তাফসীর আবু বকর যাকারিয়া (via Quran Foundation)'
  },
  {
    id: 157,
    slug: 'ur-tafsir-fi-zilal-al-quran',
    bookSlug: 'fi-zilal-al-quran',
    bookTitle: 'Fi Zilal al-Quran',
    author: 'Sayyid Qutb',
    languageCode: 'ur',
    languageName: 'Urdu',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'فی ظلال القرآن — سید قطب (via Quran Foundation)'
  },
  {
    id: 159,
    slug: 'ur-tafsir-bayan-ul-quran',
    bookSlug: 'bayan-ul-quran',
    bookTitle: 'Bayan ul Quran',
    author: 'Dr. Israr Ahmed',
    languageCode: 'ur',
    languageName: 'Urdu',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'بیان القرآن — ڈاکٹر اسرار احمد (via Quran Foundation)'
  },
  {
    id: 804,
    slug: 'kurd-tafsir-rebar',
    bookSlug: 'rebar',
    bookTitle: 'Rebar Kurdish Tafsir',
    author: 'Rebar',
    languageCode: 'ku',
    languageName: 'Kurdish',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'تەفسیری ڕێبەر (via Quran Foundation)'
  },
  {
    id: 817,
    slug: 'en-tafsir-tazkirul-quran',
    bookSlug: 'tazkirul-quran',
    bookTitle: 'Tazkirul Quran',
    author: 'Maulana Wahiduddin Khan',
    languageCode: 'en',
    languageName: 'English',
    direction: 'ltr',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'Tazkirul Quran — Maulana Wahiduddin Khan (via Quran Foundation)'
  },
  {
    id: 818,
    slug: 'ur-tazkirul-quran',
    bookSlug: 'tazkirul-quran',
    bookTitle: 'Tazkirul Quran',
    author: 'Maulana Wahiduddin Khan',
    languageCode: 'ur',
    languageName: 'Urdu',
    direction: 'rtl',
    source: 'qf',
    downloadAllowed: true,
    attribution: 'تذکیر القرآن — مولانا وحید الدین خان (via Quran Foundation)'
  }
];

export const SHAN_E_NUZUL_SNAPSHOT: TafsirEditionRecord[] = [
  {
    id: 'asbab-al-wahidi-ar',
    slug: 'ar-asbab-al-nuzul-al-wahidi',
    bookSlug: 'asbab-al-nuzul-al-wahidi',
    bookTitle: 'Asbab al-Nuzul',
    author: 'Imam Ali ibn Ahmad al-Wahidi',
    languageCode: 'ar',
    languageName: 'Arabic',
    direction: 'rtl',
    source: 'quranpedia',
    isShanENuzul: true,
    isBundledOffline: true,
    downloadAllowed: false,
    attribution: 'أسباب النزول — الإمام علي بن أحمد الواحدي (via Quranpedia, bundled offline · 564 ayahs)'
  },
  {
    id: 'asbab-al-wahidi-en',
    slug: 'en-asbab-al-nuzul-by-al-wahidi',
    bookSlug: 'asbab-al-nuzul-al-wahidi',
    bookTitle: 'Asbab al-Nuzul',
    author: 'Imam Ali ibn Ahmad al-Wahidi',
    languageCode: 'en',
    languageName: 'English',
    direction: 'ltr',
    source: 'spa5k',
    isShanENuzul: true,
    isBundledOffline: false,
    downloadAllowed: false,
    licenseNote: 'online_only_attribution',
    attribution: 'Asbab al-Nuzul by Al-Wahidi (English, via spa5k / Aal al-Bayt — online only)'
  }
];

function inferBookIdentity(slug: string, name: string): { bookSlug: string; bookTitle: string; isGoldStandard: boolean } {
  const s = `${slug} ${name}`.toLowerCase();
  if (s.includes('maarif') || s.includes("ma'arif") || s.includes('marif')) {
    return { bookSlug: 'maarif-ul-quran', bookTitle: "Ma'arif al-Qur'an", isGoldStandard: true };
  }
  if (s.includes('ibn-kathir') || s.includes('ibn-e-kaseer') || s.includes('ibn kathir') || s.includes('ابن كثير') || s.includes('ابن کثیر') || s.includes('ইবনে কাসীর')) {
    return { bookSlug: 'ibn-kathir', bookTitle: 'Tafsir Ibn Kathir', isGoldStandard: true };
  }
  if (s.includes('jalalayn') || s.includes('جلالين')) {
    return { bookSlug: 'al-jalalayn', bookTitle: 'Tafsir al-Jalalayn', isGoldStandard: false };
  }
  if (s.includes('saddi') || s.includes("sa'di") || s.includes('sadi') || s.includes('سعدي')) {
    return { bookSlug: 'as-sadi', bookTitle: "Tafsir as-Sa'di", isGoldStandard: false };
  }
  if (s.includes('tazkir')) {
    return { bookSlug: 'tazkirul-quran', bookTitle: 'Tazkirul Quran', isGoldStandard: false };
  }
  if (s.includes('muyassar') || s.includes('ميسر')) {
    return { bookSlug: 'al-muyassar', bookTitle: 'Tafsir al-Muyassar', isGoldStandard: false };
  }
  if (s.includes('tabari') || s.includes('طبري')) {
    return { bookSlug: 'al-tabari', bookTitle: 'Tafsir al-Tabari', isGoldStandard: false };
  }
  if (s.includes('qurtubi') || s.includes('قرطبي')) {
    return { bookSlug: 'al-qurtubi', bookTitle: 'Tafsir al-Qurtubi', isGoldStandard: false };
  }
  if (s.includes('baghawi') || s.includes('بغوي')) {
    return { bookSlug: 'al-baghawi', bookTitle: 'Tafsir al-Baghawi', isGoldStandard: false };
  }
  if (s.includes('wasit') || s.includes('وسيط')) {
    return { bookSlug: 'al-wasit', bookTitle: 'Tafsir al-Wasit', isGoldStandard: false };
  }
  if (s.includes('fathul-majid') || s.includes('fathul majid')) {
    return { bookSlug: 'fathul-majid', bookTitle: 'Tafsir Fathul Majid', isGoldStandard: false };
  }
  if (s.includes('ahsanul-bayaan') || s.includes('ahsanul bayaan')) {
    return { bookSlug: 'ahsanul-bayaan', bookTitle: 'Tafsir Ahsanul Bayaan', isGoldStandard: false };
  }
  if (s.includes('abu-bakr-zakaria') || s.includes('abu bakr zakaria')) {
    return { bookSlug: 'abu-bakr-zakaria', bookTitle: 'Tafsir Abu Bakr Zakaria', isGoldStandard: false };
  }
  if (s.includes('zilal')) {
    return { bookSlug: 'fi-zilal-al-quran', bookTitle: 'Fi Zilal al-Quran', isGoldStandard: false };
  }
  if (s.includes('bayan-ul-quran') || s.includes('bayan ul quran')) {
    return { bookSlug: 'bayan-ul-quran', bookTitle: 'Bayan ul Quran', isGoldStandard: false };
  }
  if (s.includes('rebar')) {
    return { bookSlug: 'rebar', bookTitle: 'Rebar Kurdish Tafsir', isGoldStandard: false };
  }
  const cleanSlug = (slug || name)
    .toLowerCase()
    .replace(/^(en|ar|ur|bn|ru|fr|es|id|tr|ku|kurd|hi|de|pt)-/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return { bookSlug: cleanSlug || 'tafsir', bookTitle: name || cleanSlug, isGoldStandard: false };
}

export function normalizeUpstreamTafsirResource(
  raw: {
    id: number;
    name?: string;
    author_name?: string;
    slug?: string;
    language_name?: string;
    translated_name?: { name?: string; language_name?: string };
  },
  source: TafsirSourceType
): TafsirEditionRecord {
  const lang = normalizeLanguageCode(raw.language_name || 'en');
  const slug = raw.slug || `${lang.code}-${raw.id}`;
  const displayName = raw.translated_name?.name || raw.name || slug;
  const identity = inferBookIdentity(slug, displayName);
  return {
    id: raw.id,
    slug,
    bookSlug: identity.bookSlug,
    bookTitle: identity.bookTitle,
    author: raw.author_name || '',
    languageCode: lang.code,
    languageName: lang.name,
    direction: getEditionDirection(lang.code),
    source,
    isGoldStandard: identity.isGoldStandard,
    downloadAllowed: true,
    attribution: raw.author_name
      ? `${displayName} — ${raw.author_name}`
      : displayName
  };
}

export function groupEditionsByBook(editions: TafsirEditionRecord[]): TafsirBookGroup[] {
  const map = new Map<string, TafsirBookGroup>();

  for (const ed of editions) {
    const existing = map.get(ed.bookSlug);
    if (!existing) {
      map.set(ed.bookSlug, {
        bookSlug: ed.bookSlug,
        bookTitle: ed.bookTitle,
        author: ed.author,
        isGoldStandard: Boolean(ed.isGoldStandard),
        isShanENuzul: Boolean(ed.isShanENuzul),
        editions: [ed]
      });
    } else {
      if (!existing.editions.some((e) => String(e.id) === String(ed.id))) {
        existing.editions.push(ed);
      }
      if (ed.isGoldStandard) existing.isGoldStandard = true;
      if (!existing.author && ed.author) existing.author = ed.author;
    }
  }

  const priority = (g: TafsirBookGroup) => {
    if (g.bookSlug === 'maarif-ul-quran') return 0;
    if (g.bookSlug === 'ibn-kathir') return 1;
    if (g.bookSlug === 'al-jalalayn') return 2;
    if (g.isGoldStandard) return 3;
    if (g.isShanENuzul) return 99;
    return 10;
  };

  return Array.from(map.values())
    .sort((a, b) => {
      const pa = priority(a);
      const pb = priority(b);
      if (pa !== pb) return pa - pb;
      return a.bookTitle.localeCompare(b.bookTitle);
    })
    .map((group) => ({
      ...group,
      editions: [...group.editions].sort((a, b) => a.languageCode.localeCompare(b.languageCode))
    }));
}
