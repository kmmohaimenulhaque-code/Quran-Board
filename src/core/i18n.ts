import surahNamesI18n from '../assets/data/surah-names-i18n.json';

export type LangCode =
  | 'en'
  | 'fr'
  | 'ar'
  | 'es'
  | 'pt'
  | 'de'
  | 'ru'
  | 'zh'
  | 'hi'
  | 'ur'
  | 'bn'
  | 'id'
  | 'ja';

export interface LanguageOption {
  code: LangCode;
  nativeName: string;
  rtl?: boolean;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'en', nativeName: 'English' },
  { code: 'fr', nativeName: 'Français' },
  { code: 'ar', nativeName: 'العربية', rtl: true },
  { code: 'es', nativeName: 'Español' },
  { code: 'pt', nativeName: 'Português' },
  { code: 'de', nativeName: 'Deutsch' },
  { code: 'ru', nativeName: 'Русский' },
  { code: 'zh', nativeName: '普通话' },
  { code: 'hi', nativeName: 'हिन्दी' },
  { code: 'ur', nativeName: 'اردو', rtl: true },
  { code: 'bn', nativeName: 'বাংলা' },
  { code: 'id', nativeName: 'Bahasa Indonesia' },
  { code: 'ja', nativeName: '日本語' }
] as const;

export interface UiStrings {
  reciter: string;
  pageNumber: string;
  verseRanges: string;
  repetition: string;
  faceA: string;
  faceB: string;
  surahs114: string;
  offline: string;
  mp3Slot: string;
  mp3Ok: string;
  deck: string;
  live: string;
  searchPlaceholder: string;
  pageRangeMode: string;
  fullSurahMode: string;
  close: string;
  offlineHeader: string;
  activeSurah: string;
  fullQuranAll114: string;
  cacheSurahPrefix: string;
  cacheAll114: string;
  pause: string;
  resume: string;
  offlineOk: string;
  all114Ok: string;
}

export const UI_TRANSLATIONS: Record<LangCode, UiStrings> = {
  en: {
    reciter: 'Reciter',
    pageNumber: 'Page number',
    verseRanges: 'Verse ranges',
    repetition: 'Repetition',
    faceA: 'Face A',
    faceB: 'Face B',
    surahs114: '114 Surahs',
    offline: 'Offline',
    mp3Slot: 'MP3 SLOT',
    mp3Ok: 'MP3 OK',
    deck: '↺ DECK',
    live: '↓ LIVE',
    searchPlaceholder: 'Search 114 Surahs (e.g. Baqarah, 36, يس)...',
    pageRangeMode: 'Page Range Mode',
    fullSurahMode: 'Full Surah Mode',
    close: 'ESC',
    offlineHeader: 'Offline Audio · Persistent Cache',
    activeSurah: 'Active Surah',
    fullQuranAll114: 'Full Quran Offline · All 114 Surahs',
    cacheSurahPrefix: 'Cache S.',
    cacheAll114: 'Cache All 114',
    pause: 'Pause',
    resume: 'Resume',
    offlineOk: 'Offline OK',
    all114Ok: '114/114 OK'
  },
  fr: {
    reciter: 'Récitateur',
    pageNumber: 'Numéro de page',
    verseRanges: 'Plage de versets',
    repetition: 'Répétition',
    faceA: 'Face A',
    faceB: 'Face B',
    surahs114: '114 Sourates',
    offline: 'Hors ligne',
    mp3Slot: 'FENTE MP3',
    mp3Ok: 'MP3 OK',
    deck: '↺ DECK',
    live: '↓ DIRECT',
    searchPlaceholder: 'Rechercher 114 sourates…',
    pageRangeMode: 'Mode Page',
    fullSurahMode: 'Mode Sourate complète',
    close: 'FERMER',
    offlineHeader: 'Audio hors ligne',
    activeSurah: 'Sourate active',
    fullQuranAll114: 'Coran complet · 114 sourates',
    cacheSurahPrefix: 'Sauver S.',
    cacheAll114: 'Tout (114)',
    pause: 'Pause',
    resume: 'Reprendre',
    offlineOk: 'Hors ligne OK',
    all114Ok: '114/114 OK'
  },
  ar: {
    reciter: 'القارئ',
    pageNumber: 'رقم الصفحة',
    verseRanges: 'نطاق الآيات',
    repetition: 'التكرار',
    faceA: 'التحكم',
    faceB: 'التلاوة',
    surahs114: '١١٤ سورة',
    offline: 'دون إنترنت',
    mp3Slot: 'منفذ MP3',
    mp3Ok: 'تم MP3',
    deck: '↺ التحكم',
    live: '↓ مباشر',
    searchPlaceholder: 'ابحث في ١١٤ سورة…',
    pageRangeMode: 'وضع الصفحة',
    fullSurahMode: 'وضع السورة الكاملة',
    close: 'إغلاق',
    offlineHeader: 'الصوت دون إنترنت',
    activeSurah: 'السورة الحالية',
    fullQuranAll114: 'المصحف الكامل · ١١٤ سورة',
    cacheSurahPrefix: 'حفظ س.',
    cacheAll114: 'حفظ ١١٤',
    pause: 'إيقاف',
    resume: 'استئناف',
    offlineOk: 'محفوظ',
    all114Ok: '١١٤/١١٤ تم'
  },
  es: {
    reciter: 'Recitador',
    pageNumber: 'Número de página',
    verseRanges: 'Rango de aleyas',
    repetition: 'Repetición',
    faceA: 'Cara A',
    faceB: 'Cara B',
    surahs114: '114 Suras',
    offline: 'Sin conexión',
    mp3Slot: 'RANURA MP3',
    mp3Ok: 'MP3 OK',
    deck: '↺ PANEL',
    live: '↓ EN VIVO',
    searchPlaceholder: 'Buscar 114 suras…',
    pageRangeMode: 'Modo Página',
    fullSurahMode: 'Modo Sura completa',
    close: 'CERRAR',
    offlineHeader: 'Audio sin conexión',
    activeSurah: 'Sura activa',
    fullQuranAll114: 'Corán completo · 114 suras',
    cacheSurahPrefix: 'Guardar S.',
    cacheAll114: 'Todas (114)',
    pause: 'Pausa',
    resume: 'Reanudar',
    offlineOk: 'Guardado',
    all114Ok: '114/114 OK'
  },
  pt: {
    reciter: 'Recitador',
    pageNumber: 'Número da página',
    verseRanges: 'Intervalo de versos',
    repetition: 'Repetição',
    faceA: 'Face A',
    faceB: 'Face B',
    surahs114: '114 Suratas',
    offline: 'Offline',
    mp3Slot: 'SLOT MP3',
    mp3Ok: 'MP3 OK',
    deck: '↺ PAINEL',
    live: '↓ AO VIVO',
    searchPlaceholder: 'Pesquisar 114 suratas…',
    pageRangeMode: 'Modo Página',
    fullSurahMode: 'Modo Surata completa',
    close: 'FECHAR',
    offlineHeader: 'Áudio offline',
    activeSurah: 'Surata ativa',
    fullQuranAll114: 'Alcorão completo · 114 suratas',
    cacheSurahPrefix: 'Salvar S.',
    cacheAll114: 'Todas (114)',
    pause: 'Pausar',
    resume: 'Retomar',
    offlineOk: 'Offline OK',
    all114Ok: '114/114 OK'
  },
  de: {
    reciter: 'Rezitator',
    pageNumber: 'Seitenzahl',
    verseRanges: 'Versbereich',
    repetition: 'Wiederholung',
    faceA: 'Seite A',
    faceB: 'Seite B',
    surahs114: '114 Suren',
    offline: 'Offline',
    mp3Slot: 'MP3-SLOT',
    mp3Ok: 'MP3 OK',
    deck: '↺ DECK',
    live: '↓ LIVE',
    searchPlaceholder: '114 Suren suchen…',
    pageRangeMode: 'Seitenmodus',
    fullSurahMode: 'Ganze Sure',
    close: 'SCHLIESSEN',
    offlineHeader: 'Offline-Audio',
    activeSurah: 'Aktive Sure',
    fullQuranAll114: 'Ganzer Koran · 114 Suren',
    cacheSurahPrefix: 'Speichern S.',
    cacheAll114: 'Alle 114',
    pause: 'Pause',
    resume: 'Weiter',
    offlineOk: 'Offline OK',
    all114Ok: '114/114 OK'
  },
  ru: {
    reciter: 'Чтец',
    pageNumber: 'Номер страницы',
    verseRanges: 'Диапазон аятов',
    repetition: 'Повторение',
    faceA: 'Панель',
    faceB: 'Чтение',
    surahs114: '114 Сур',
    offline: 'Офлайн',
    mp3Slot: 'СЛОТ MP3',
    mp3Ok: 'MP3 ОК',
    deck: '↺ ПАНЕЛЬ',
    live: '↓ ЭФИР',
    searchPlaceholder: 'Поиск среди 114 сур…',
    pageRangeMode: 'По странице',
    fullSurahMode: 'Вся сура целиком',
    close: 'ЗАКРЫТЬ',
    offlineHeader: 'Офлайн-аудио',
    activeSurah: 'Текущая сура',
    fullQuranAll114: 'Весь Коран · 114 сур',
    cacheSurahPrefix: 'Скачать С.',
    cacheAll114: 'Все 114',
    pause: 'Пауза',
    resume: 'Продолжить',
    offlineOk: 'Офлайн ОК',
    all114Ok: '114/114 ОК'
  },
  zh: {
    reciter: '诵读家',
    pageNumber: '页码',
    verseRanges: '经文范围',
    repetition: '重复次数',
    faceA: '控制面',
    faceB: '诵读面',
    surahs114: '一一四 章',
    offline: '离线缓存',
    mp3Slot: 'MP3 插槽',
    mp3Ok: 'MP3 就绪',
    deck: '↺ 返回',
    live: '↓ 跟随',
    searchPlaceholder: '搜索 一一四 章…',
    pageRangeMode: '按页范围',
    fullSurahMode: '完整章诵读',
    close: '关闭',
    offlineHeader: '离线音频缓存',
    activeSurah: '当前章',
    fullQuranAll114: '完整古兰经 · 一一四 章',
    cacheSurahPrefix: '缓存章 ',
    cacheAll114: '全部 一一四 章',
    pause: '暂停',
    resume: '继续',
    offlineOk: '已离线',
    all114Ok: '一一四/一一四 完'
  },
  hi: {
    reciter: 'क़ारी',
    pageNumber: 'पृष्ठ संख्या',
    verseRanges: 'आयत सीमा',
    repetition: 'दोहराव',
    faceA: 'नियंत्रण',
    faceB: 'तिलावत',
    surahs114: '११४ सूरतें',
    offline: 'ऑफ़लाइन',
    mp3Slot: 'MP3 स्लॉट',
    mp3Ok: 'MP3 ठीक',
    deck: '↺ डेक',
    live: '↓ लाइव',
    searchPlaceholder: '११४ सूरतें खोजें…',
    pageRangeMode: 'पृष्ठ मोड',
    fullSurahMode: 'पूर्ण सूरह मोड',
    close: 'बंद करें',
    offlineHeader: 'ऑफ़लाइन ऑडियो',
    activeSurah: 'सक्रिय सूरह',
    fullQuranAll114: 'पूर्ण क़ुरआन · ११४ सूरतें',
    cacheSurahPrefix: 'सेव सू.',
    cacheAll114: 'सभी ११४',
    pause: 'रोकें',
    resume: 'जारी',
    offlineOk: 'ऑफ़लाइन ठीक',
    all114Ok: '११४/११४ ठीक'
  },
  ur: {
    reciter: 'قاری',
    pageNumber: 'صفحہ نمبر',
    verseRanges: 'آیات کی حد',
    repetition: 'تکرار',
    faceA: 'کنٹرول',
    faceB: 'تلاوت',
    surahs114: '۱۱۴ سورتیں',
    offline: 'آف لائن',
    mp3Slot: 'MP3 سلاٹ',
    mp3Ok: 'MP3 تیار',
    deck: '↺ ڈیک',
    live: '↓ لائیو',
    searchPlaceholder: '۱۱۴ سورتیں تلاش کریں…',
    pageRangeMode: 'صفحہ موڈ',
    fullSurahMode: 'مکمل سورت موڈ',
    close: 'بند کریں',
    offlineHeader: 'آف لائن آڈیو',
    activeSurah: 'موجودہ سورت',
    fullQuranAll114: 'مکمل قرآن · ۱۱۴ سورتیں',
    cacheSurahPrefix: 'محفوظ س.',
    cacheAll114: 'تمام ۱۱۴',
    pause: 'وقفہ',
    resume: 'جاری',
    offlineOk: 'محفوظ',
    all114Ok: '۱۱۴/۱۱۴ تم'
  },
  bn: {
    reciter: 'তেলাওয়াতকারী',
    pageNumber: 'পৃষ্ঠা নম্বর',
    verseRanges: 'আয়াত পরিসর',
    repetition: 'পুনরাবৃত্তি',
    faceA: 'কন্ট্রোল',
    faceB: 'তেলাওয়াত',
    surahs114: '১১৪ সূরা',
    offline: 'অফলাইন',
    mp3Slot: 'MP3 স্লট',
    mp3Ok: 'MP3 প্রস্তুত',
    deck: '↺ ডেক',
    live: '↓ লাইভ',
    searchPlaceholder: '১১৪ সূরা খুঁজুন…',
    pageRangeMode: 'পৃষ্ঠা মোড',
    fullSurahMode: 'সম্পূর্ণ সূরা মোড',
    close: 'বন্ধ',
    offlineHeader: 'অফলাইন অডিও',
    activeSurah: 'সক্রিয় সূরা',
    fullQuranAll114: 'সম্পূর্ণ কুরআন · ১১৪ সূরা',
    cacheSurahPrefix: 'সংরক্ষণ সূ.',
    cacheAll114: 'সব ১১৪',
    pause: 'বিরতি',
    resume: 'চালু',
    offlineOk: 'সংরক্ষিত',
    all114Ok: '১১৪/১১৪ ঠিক'
  },
  id: {
    reciter: 'Qari',
    pageNumber: 'Nomor halaman',
    verseRanges: 'Rentang ayat',
    repetition: 'Pengulangan',
    faceA: 'Panel',
    faceB: 'Tilawah',
    surahs114: '114 Surah',
    offline: 'Luring',
    mp3Slot: 'SLOT MP3',
    mp3Ok: 'MP3 SIAP',
    deck: '↺ PANEL',
    live: '↓ IKUTI',
    searchPlaceholder: 'Cari 114 Surah…',
    pageRangeMode: 'Mode Halaman',
    fullSurahMode: 'Mode Surah Penuh',
    close: 'TUTUP',
    offlineHeader: 'Audio Luring',
    activeSurah: 'Surah Aktif',
    fullQuranAll114: "Al-Qur'an Penuh · 114 Surah",
    cacheSurahPrefix: 'Simpan S.',
    cacheAll114: 'Semua 114',
    pause: 'Jeda',
    resume: 'Lanjut',
    offlineOk: 'Siap Luring',
    all114Ok: '114/114 OK'
  },
  ja: {
    reciter: '朗誦者',
    pageNumber: 'ページ番号',
    verseRanges: '節の範囲',
    repetition: '反復回数',
    faceA: '操作面',
    faceB: '朗誦面',
    surahs114: '一一四 章',
    offline: 'オフライン',
    mp3Slot: 'MP3',
    mp3Ok: 'MP3 済',
    deck: '↺ 戻る',
    live: '↓ 追従',
    searchPlaceholder: '一一四 章を検索…',
    pageRangeMode: 'ページ範囲',
    fullSurahMode: '全章モード',
    close: '閉じる',
    offlineHeader: 'オフライン音声',
    activeSurah: '現在の章',
    fullQuranAll114: '全クルアーン · 一一四 章',
    cacheSurahPrefix: '章を保存 ',
    cacheAll114: '全 一一四 章',
    pause: '一時停止',
    resume: '再開',
    offlineOk: '保存済',
    all114Ok: '一一四/一一四 済'
  }
};

export const LANG_STORAGE_KEY = 'quran-instrument-lang-v1';

const VALID_CODES = new Set<string>(LANGUAGE_OPTIONS.map((o) => o.code));

export function loadSavedLanguage(): LangCode {
  try {
    const raw = localStorage.getItem(LANG_STORAGE_KEY);
    if (raw && VALID_CODES.has(raw)) {
      return raw as LangCode;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'en';
}

export function saveLanguage(code: LangCode): void {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, code);
  } catch {
    // Ignore storage quota errors
  }
}

export interface LocalizedReciterName {
  name: string;
  shortName: string;
}

export const RECITER_TRANSLATIONS: Record<LangCode, Record<number, LocalizedReciterName>> = {
  en: {
    1: { name: 'Sheikh Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Sheikh Mishary Rashid Alafasy', shortName: 'ALAFASY' },
    3: { name: 'Sheikh Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Sheikh Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Sheikh Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Sheikh Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  fr: {
    1: { name: 'Cheikh Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Cheikh Mishary Rashid Alafasy', shortName: 'ALAFASY' },
    3: { name: 'Cheikh Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Cheikh Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Cheikh Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Cheikh Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  ar: {
    1: { name: 'الشيخ محمد هشام', shortName: 'هشام' },
    2: { name: 'الشيخ مشاري راشد العفاسي', shortName: 'العفاسي' },
    3: { name: 'الشيخ محمود خليل الحصري', shortName: 'الحصري' },
    4: { name: 'الشيخ محمد صديق المنشاوي', shortName: 'المنشاوي' },
    5: { name: 'الشيخ عبد الباسط عبد الصمد', shortName: 'عبد الباسط' },
    6: { name: 'الشيخ ياسر الدوسري', shortName: 'الدوسري' }
  },
  es: {
    1: { name: 'Sheij Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Sheij Mishary Rashid Alafasy', shortName: 'ALAFASY' },
    3: { name: 'Sheij Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Sheij Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Sheij Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Sheij Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  pt: {
    1: { name: 'Xeique Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Xeique Mishary Rashid Alafasy', shortName: 'ALAFASY' },
    3: { name: 'Xeique Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Xeique Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Xeique Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Xeique Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  de: {
    1: { name: 'Scheich Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Scheich Mishary Rashid Alafasy', shortName: 'ALAFASY' },
    3: { name: 'Scheich Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Scheich Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Scheich Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Scheich Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  ru: {
    1: { name: 'Шейх Мухаммад Хишам', shortName: 'ХИШАМ' },
    2: { name: 'Шейх Мишари Рашид аль-Афаси', shortName: 'АЛЬ-АФАСИ' },
    3: { name: 'Шейх Махмуд Халиль аль-Хусари', shortName: 'АЛЬ-ХУСАРИ' },
    4: { name: 'Шейх Мухаммад Сиддик аль-Миншави', shortName: 'АЛЬ-МИНШАВИ' },
    5: { name: 'Шейх Абдуль-Басит Абдус-Самад', shortName: 'АБДУЛЬ-БАСИТ' },
    6: { name: 'Шейх Ясир ад-Досари', shortName: 'АД-ДОСАРИ' }
  },
  zh: {
    1: { name: '谢赫 穆罕默德·希沙姆', shortName: '希沙姆' },
    2: { name: '谢赫 米沙里·拉希德·阿法西', shortName: '阿法西' },
    3: { name: '谢赫 马哈茂德·哈利勒·胡萨里', shortName: '胡萨里' },
    4: { name: '谢赫 穆罕默德·西迪克·明沙维', shortName: '明沙维' },
    5: { name: '谢赫 阿卜杜勒·巴西特', shortName: '巴西特' },
    6: { name: '谢赫 亚西尔·多萨里', shortName: '多萨里' }
  },
  hi: {
    1: { name: 'शैख़ मुहम्मद हिशाम', shortName: 'हिशाम' },
    2: { name: 'शैख़ मिशारी राशिद अल-अफ़ासी', shortName: 'अल-अफ़ासी' },
    3: { name: 'शैख़ महमूद ख़लील अल-हुसरी', shortName: 'अल-हुसरी' },
    4: { name: 'शैख़ मुहम्मद सिद्दीक़ अल-मिनशावी', shortName: 'अल-मिनशावी' },
    5: { name: 'शैख़ अब्दुल बासित अब्दुस समद', shortName: 'अब्दुल बासित' },
    6: { name: 'शैख़ यासिर अद-दोसरी', shortName: 'अद-दोसरी' }
  },
  ur: {
    1: { name: 'شیخ محمد ہشام', shortName: 'ہشام' },
    2: { name: 'شیخ مشاری راشد العفاسی', shortName: 'العفاسی' },
    3: { name: 'شیخ محمود خلیل الحصری', shortName: 'الحصری' },
    4: { name: 'شیخ محمد صدیق المنشاوی', shortName: 'المنشاوی' },
    5: { name: 'شیخ عبد الباسط عبد الصمد', shortName: 'عبد الباسط' },
    6: { name: 'شیخ یاسر الدوسری', shortName: 'الدوسری' }
  },
  bn: {
    1: { name: 'শাইখ মুহাম্মদ হিশাম', shortName: 'হিশাম' },
    2: { name: 'শাইখ মিশারি রশিদ আল-আফাসি', shortName: 'আল-আফাসি' },
    3: { name: 'শাইখ মাহমুদ খলিল আল-হুসারি', shortName: 'আল-হুসারি' },
    4: { name: 'শাইখ মুহাম্মদ সিদ্দিক আল-মিনশাউই', shortName: 'আল-মিনশাউই' },
    5: { name: 'শাইখ আব্দুল বাসিত আব্দুস সামাদ', shortName: 'আব্দুল বাসিত' },
    6: { name: 'শাইখ ইয়াসির আদ-দোসারি', shortName: 'আদ-দোসারি' }
  },
  id: {
    1: { name: 'Syekh Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Syekh Mishary Rashid Alafasy', shortName: 'ALAFASY' },
    3: { name: 'Syekh Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Syekh Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Syekh Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Syekh Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  ja: {
    1: { name: 'シェイク・ムハンマド・ヒシャーム', shortName: 'ヒシャーム' },
    2: { name: 'シェイク・ミシャーリー・アル＝アファースィー', shortName: 'アファースィー' },
    3: { name: 'シェイク・マフムード・アル＝フサリー', shortName: 'フサリー' },
    4: { name: 'シェイク・ムハンマド・アル＝ミンシャーウィー', shortName: 'ミンシャーウィー' },
    5: { name: 'シェイク・アブドゥル＝バースィト', shortName: 'バースィト' },
    6: { name: 'シェイク・ヤースィル・アッ＝ドーサリー', shortName: 'ドーサリー' }
  }
};

export function getReciterDisplayName(reciterId: number, lang: LangCode): string {
  return RECITER_TRANSLATIONS[lang]?.[reciterId]?.name ?? RECITER_TRANSLATIONS.en[reciterId]?.name ?? `Sheikh ${reciterId}`;
}

export function getReciterShortName(reciterId: number, lang: LangCode): string {
  return RECITER_TRANSLATIONS[lang]?.[reciterId]?.shortName ?? RECITER_TRANSLATIONS.en[reciterId]?.shortName ?? String(reciterId);
}

const SURAH_NAMES_MAP = surahNamesI18n as Record<LangCode, string[]>;

export function isRtlLanguage(lang: LangCode): boolean {
  return lang === 'ar' || lang === 'ur';
}

export function getSurahDisplayName(surahId: number, lang: LangCode): string {
  const idx = surahId - 1;
  return SURAH_NAMES_MAP[lang]?.[idx] ?? SURAH_NAMES_MAP.en?.[idx] ?? `Surah ${surahId}`;
}

const NATIVE_DIGIT_SETS: Partial<Record<LangCode, string>> = {
  ar: '٠١٢٣٤٥٦٧٨٩',
  ur: '۰۱۲۳۴۵۶۷۸۹',
  bn: '০১২৩৪৫৬৭৮৯',
  hi: '०१२३४५६७८९',
  zh: '〇一二三四五六七八九',
  ja: '〇一二三四五六七八九'
};

export function usesNativeNumerals(lang: LangCode): boolean {
  return Boolean(NATIVE_DIGIT_SETS[lang]);
}

export function formatLocalizedDigits(value: number | string, lang: LangCode, minDigits = 0): string {
  const raw = String(value);
  const padded = minDigits > 0 ? raw.padStart(minDigits, '0') : raw;
  const digitSet = NATIVE_DIGIT_SETS[lang];
  if (!digitSet) return padded;
  let out = '';
  for (let i = 0; i < padded.length; i++) {
    const code = padded.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      out += digitSet[code - 48];
    } else {
      out += padded[i];
    }
  }
  return out;
}

export function normalizeNativeDigitsToAscii(input: string): string {
  let out = '';
  for (const ch of input) {
    let mapped: string | null = null;
    for (const digitSet of Object.values(NATIVE_DIGIT_SETS)) {
      if (!digitSet) continue;
      const idx = digitSet.indexOf(ch);
      if (idx !== -1) {
        mapped = String(idx);
        break;
      }
    }
    out += mapped ?? ch;
  }
  return out;
}

const SURAH_META_UNITS: Record<LangCode, { page: string; verse: string }> = {
  en: { page: 'P.', verse: 'v' },
  fr: { page: 'P.', verse: ' v.' },
  ar: { page: 'ص ', verse: ' آ' },
  es: { page: 'P.', verse: ' a.' },
  pt: { page: 'P.', verse: ' v.' },
  de: { page: 'S.', verse: ' V.' },
  ru: { page: 'С.', verse: ' а.' },
  zh: { page: '页', verse: '节' },
  hi: { page: 'पृ.', verse: ' आ.' },
  ur: { page: 'ص ', verse: ' آ' },
  bn: { page: 'পৃ.', verse: ' আ.' },
  id: { page: 'H.', verse: ' a.' },
  ja: { page: '頁', verse: '節' }
};

export function formatAyahCount(ayahs: number, lang: LangCode): string {
  const unit = SURAH_META_UNITS[lang]?.verse ?? 'v';
  return `${formatLocalizedDigits(ayahs, lang)}${unit}`;
}

export function formatSurahMeta(startPage: number, ayahs: number, lang: LangCode): string {
  const units = SURAH_META_UNITS[lang] ?? SURAH_META_UNITS.en;
  const pageNum = formatLocalizedDigits(startPage, lang, 3);
  const ayahNum = formatLocalizedDigits(ayahs, lang);
  return `${units.page}${pageNum} · ${ayahNum}${units.verse}`;
}
