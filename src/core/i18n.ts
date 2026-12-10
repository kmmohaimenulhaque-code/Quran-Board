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
  notDownloaded: string;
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
    notDownloaded: 'Nicht heruntergeladen',
    notDownloaded: 'Não baixado',
    notDownloaded: 'Not Downloaded',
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
    notDownloaded: 'Non téléchargé',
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
    notDownloaded: 'غير محمّل',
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
    cacheSurahPrefix: 'حفظ سورة ',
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
    notDownloaded: 'No descargado',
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
    notDownloaded: 'Не скачано',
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
    notDownloaded: '未下载',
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
    notDownloaded: 'डाउनलोड नहीं',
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
    notDownloaded: 'ڈاؤن لوڈ نہیں',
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
    cacheSurahPrefix: 'محفوظ سورت ',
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
    notDownloaded: 'ডাউনলোড করা নেই',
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
    notDownloaded: 'Belum diunduh',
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
    notDownloaded: '未ダウンロード',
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
    2: { name: 'Sheikh Abdur Rahman As-Sudais', shortName: 'SUDAIS' },
    3: { name: 'Sheikh Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Sheikh Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Sheikh Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Sheikh Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  fr: {
    1: { name: 'Cheikh Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Cheikh Abdur Rahman As-Sudais', shortName: 'SUDAIS' },
    3: { name: 'Cheikh Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Cheikh Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Cheikh Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Cheikh Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  ar: {
    1: { name: 'الشيخ محمد هشام', shortName: 'هشام' },
    2: { name: 'الشيخ عبد الرحمن السديس', shortName: 'السديس' },
    3: { name: 'الشيخ محمود خليل الحصري', shortName: 'الحصري' },
    4: { name: 'الشيخ محمد صديق المنشاوي', shortName: 'المنشاوي' },
    5: { name: 'الشيخ عبد الباسط عبد الصمد', shortName: 'عبد الباسط' },
    6: { name: 'الشيخ ياسر الدوسري', shortName: 'الدوسري' }
  },
  es: {
    1: { name: 'Sheij Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Sheij Abdur Rahman As-Sudais', shortName: 'SUDAIS' },
    3: { name: 'Sheij Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Sheij Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Sheij Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Sheij Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  pt: {
    1: { name: 'Xeique Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Xeique Abdur Rahman As-Sudais', shortName: 'SUDAIS' },
    3: { name: 'Xeique Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Xeique Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Xeique Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Xeique Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  de: {
    1: { name: 'Scheich Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Scheich Abdur Rahman As-Sudais', shortName: 'SUDAIS' },
    3: { name: 'Scheich Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Scheich Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Scheich Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Scheich Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  ru: {
    1: { name: 'Шейх Мухаммад Хишам', shortName: 'ХИШАМ' },
    2: { name: 'Шейх Абдур-Рахман ас-Судайс', shortName: 'СУДАЙС' },
    3: { name: 'Шейх Махмуд Халиль аль-Хусари', shortName: 'АЛЬ-ХУСАРИ' },
    4: { name: 'Шейх Мухаммад Сиддик аль-Миншави', shortName: 'АЛЬ-МИНШАВИ' },
    5: { name: 'Шейх Абдуль-Басит Абдус-Самад', shortName: 'АБДУЛЬ-БАСИТ' },
    6: { name: 'Шейх Ясир ад-Досари', shortName: 'АД-ДОСАРИ' }
  },
  zh: {
    1: { name: '谢赫 穆罕默德·希沙姆', shortName: '希沙姆' },
    2: { name: '谢赫 阿卜杜勒-拉赫曼·苏代斯', shortName: '苏代斯' },
    3: { name: '谢赫 马哈茂德·哈利勒·胡萨里', shortName: '胡萨里' },
    4: { name: '谢赫 穆罕默德·西迪克·明沙维', shortName: '明沙维' },
    5: { name: '谢赫 阿卜杜勒·巴西特', shortName: '巴西特' },
    6: { name: '谢赫 亚西尔·多萨里', shortName: '多萨里' }
  },
  hi: {
    1: { name: 'शैख़ मुहम्मद हिशाम', shortName: 'हिशाम' },
    2: { name: 'शैख़ अब्दुर रहमान अस-सुदैस', shortName: 'अस-सुदैस' },
    3: { name: 'शैख़ महमूद ख़लील अल-हुसरी', shortName: 'अल-हुसरी' },
    4: { name: 'शैख़ मुहम्मद सिद्दीक़ अल-मिनशावी', shortName: 'अल-मिनशावी' },
    5: { name: 'शैख़ अब्दुल बासित अब्दुस समद', shortName: 'अब्दुल बासित' },
    6: { name: 'शैख़ यासिर अद-दोसरी', shortName: 'अद-दोसरी' }
  },
  ur: {
    1: { name: 'شیخ محمد ہشام', shortName: 'ہشام' },
    2: { name: 'شیخ عبد الرحمن السدیس', shortName: 'السدیس' },
    3: { name: 'شیخ محمود خلیل الحصری', shortName: 'الحصری' },
    4: { name: 'شیخ محمد صدیق المنشاوی', shortName: 'المنشاوی' },
    5: { name: 'شیخ عبد الباسط عبد الصمد', shortName: 'عبد الباسط' },
    6: { name: 'شیخ یاسر الدوسری', shortName: 'الدوسری' }
  },
  bn: {
    1: { name: 'শাইখ মুহাম্মদ হিশাম', shortName: 'হিশাম' },
    2: { name: 'শাইখ আবদুর রহমান আস-সুদাইস', shortName: 'সুদাইস' },
    3: { name: 'শাইখ মাহমুদ খলিল আল-হুসারি', shortName: 'আল-হুসারি' },
    4: { name: 'শাইখ মুহাম্মদ সিদ্দিক আল-মিনশাউই', shortName: 'আল-মিনশাউই' },
    5: { name: 'শাইখ আব্দুল বাসিত আব্দুস সামাদ', shortName: 'আব্দুল বাসিত' },
    6: { name: 'শাইখ ইয়াসির আদ-দোসারি', shortName: 'আদ-দোসারি' }
  },
  id: {
    1: { name: 'Syekh Muhammad Hisham', shortName: 'HISHAM' },
    2: { name: 'Syekh Abdur Rahman As-Sudais', shortName: 'SUDAIS' },
    3: { name: 'Syekh Mahmoud Khalil Al-Husary', shortName: 'HUSARY' },
    4: { name: 'Syekh Mohamed Siddiq Al-Minshawy', shortName: 'MINSHAWY' },
    5: { name: 'Syekh Abdul Basit Abdus Samad', shortName: 'ABDUL BASIT' },
    6: { name: 'Syekh Yasser Al-Dosari', shortName: 'DOSARI' }
  },
  ja: {
    1: { name: 'シェイク・ムハンマド・ヒシャーム', shortName: 'ヒシャーム' },
    2: { name: 'シェイク・アブドゥル＝ラフマーン・アッ＝スダイス', shortName: 'スダイス' },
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

export interface OfflineCopy {
  surahPrefix: string;
  cachesOnly: (surahLabel: string, ayahsLabel: string) => string;
  cachesHishamBaqarah: (surahLabel: string, rangeLabel: string) => string;
  savedOffline: (surahLabel: string, ayahsLabel?: string) => string;
  caching: (surahLabel: string, done: string, total: string) => string;
  paused: (surahLabel: string) => string;
  partial: (done: string, total: string) => string;
  offlineErr: string;
  fullAllOk: (totalSurahs: string, totalAyahs: string) => string;
  fullHishamSub: (allLabel: string, rangeLabel: string, done: string, total: string) => string;
  fullDefaultSub: (allLabel: string, done: string, total: string) => string;
  fullStarting: (done: string, total: string) => string;
  fullPaused: (done: string, total: string) => string;
  fullNetOffline: (surahLabel: string, done: string, total: string) => string;
  fullPartialSaved: (done: string, total: string) => string;
}

const OFFLINE_COPY: Record<LangCode, OfflineCopy> = {
  en: {
    surahPrefix: 'S.',
    cachesOnly: (s, a) => `Caches only ${s} (${a})`,
    cachesHishamBaqarah: (s, r) => `Caches ${s} (${r} embedded + rest)`,
    savedOffline: (s, a) => (a ? `Saved offline · ${s} (${a})` : `Saved offline · ${s}`),
    caching: (s, d, t) => `Caching ${s} (${d}/${t})…`,
    paused: (s) => `Paused · ${s}`,
    partial: (d, t) => `Partial (${d}/${t}) · Tap to resume online`,
    offlineErr: 'Offline — connect to internet to cache this Surah',
    fullAllOk: (n, a) => `Full Quran offline OK · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} embedded + full cache (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} cached · resumable)`,
    fullStarting: (d, t) => `Starting Full Quran (${d}/${t} saved)…`,
    fullPaused: (d, t) => `Paused at ${d}/${t} · Tap to resume`,
    fullNetOffline: (s, d, t) => `Offline at ${s} (${d}/${t} saved) · Tap to resume`,
    fullPartialSaved: (d, t) => `Saved ${d}/${t} · Tap to resume`
  },
  fr: {
    surahPrefix: 'S.',
    cachesOnly: (s, a) => `Met en cache uniquement ${s} (${a})`,
    cachesHishamBaqarah: (s, r) => `Met en cache ${s} (${r} inclus + reste)`,
    savedOffline: (s, a) => (a ? `Enregistré hors ligne · ${s} (${a})` : `Enregistré hors ligne · ${s}`),
    caching: (s, d, t) => `Mise en cache ${s} (${d}/${t})…`,
    paused: (s) => `En pause · ${s}`,
    partial: (d, t) => `Partiel (${d}/${t}) · Touchez pour reprendre`,
    offlineErr: 'Hors ligne — connectez-vous pour enregistrer cette sourate',
    fullAllOk: (n, a) => `Coran complet prêt · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} inclus + cache complet (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} en cache · reprenable)`,
    fullStarting: (d, t) => `Démarrage (${d}/${t} enregistrées)…`,
    fullPaused: (d, t) => `En pause à ${d}/${t} · Touchez pour reprendre`,
    fullNetOffline: (s, d, t) => `Hors ligne à ${s} (${d}/${t}) · Touchez pour reprendre`,
    fullPartialSaved: (d, t) => `${d}/${t} enregistrées · Touchez pour reprendre`
  },
  ar: {
    surahPrefix: 'سورة ',
    cachesOnly: (s, a) => `يحفظ ${s} فقط (${a})`,
    cachesHishamBaqarah: (s, r) => `يحفظ ${s} (${r} مدمجة + الباقي)`,
    savedOffline: (s, a) => (a ? `محفوظ دون إنترنت · ${s} (${a})` : `محفوظ دون إنترنت · ${s}`),
    caching: (s, d, t) => `جارٍ حفظ ${s} (${d}/${t})…`,
    paused: (s) => `متوقف مؤقتاً · ${s}`,
    partial: (d, t) => `محفوظ جزئياً (${d}/${t}) · اضغط للاستكمال`,
    offlineErr: 'دون إنترنت — اتصل بالإنترنت لحفظ هذه السورة',
    fullAllOk: (n, a) => `القرآن كاملاً جاهز دون إنترنت · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} مدمجة + حفظ كامل (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} محفوظة · قابل للاستكمال)`,
    fullStarting: (d, t) => `بدء حفظ القرآن كاملاً (${d}/${t})…`,
    fullPaused: (d, t) => `متوقف عند ${d}/${t} · اضغط للاستكمال`,
    fullNetOffline: (s, d, t) => `انقطع الاتصال عند ${s} (${d}/${t}) · اضغط للاستكمال`,
    fullPartialSaved: (d, t) => `تم حفظ ${d}/${t} · اضغط للاستكمال`
  },
  es: {
    surahPrefix: 'S.',
    cachesOnly: (s, a) => `Guarda solo ${s} (${a})`,
    cachesHishamBaqarah: (s, r) => `Guarda ${s} (${r} incluidas + resto)`,
    savedOffline: (s, a) => (a ? `Guardado sin conexión · ${s} (${a})` : `Guardado sin conexión · ${s}`),
    caching: (s, d, t) => `Guardando ${s} (${d}/${t})…`,
    paused: (s) => `En pausa · ${s}`,
    partial: (d, t) => `Parcial (${d}/${t}) · Toca para reanudar`,
    offlineErr: 'Sin conexión — conéctate para guardar esta sura',
    fullAllOk: (n, a) => `Corán completo listo · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} incluidas + caché completa (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} guardadas · reanudable)`,
    fullStarting: (d, t) => `Iniciando Corán completo (${d}/${t})…`,
    fullPaused: (d, t) => `Pausado en ${d}/${t} · Toca para reanudar`,
    fullNetOffline: (s, d, t) => `Sin red en ${s} (${d}/${t}) · Toca para reanudar`,
    fullPartialSaved: (d, t) => `Guardadas ${d}/${t} · Toca para reanudar`
  },
  pt: {
    surahPrefix: 'S.',
    cachesOnly: (s, a) => `Salva apenas ${s} (${a})`,
    cachesHishamBaqarah: (s, r) => `Salva ${s} (${r} integrados + restante)`,
    savedOffline: (s, a) => (a ? `Salvo offline · ${s} (${a})` : `Salvo offline · ${s}`),
    caching: (s, d, t) => `Salvando ${s} (${d}/${t})…`,
    paused: (s) => `Pausado · ${s}`,
    partial: (d, t) => `Parcial (${d}/${t}) · Toque para retomar`,
    offlineErr: 'Offline — conecte-se à internet para salvar esta surata',
    fullAllOk: (n, a) => `Alcorão completo offline · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} integrados + cache total (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} salvas · retomável)`,
    fullStarting: (d, t) => `Iniciando Alcorão completo (${d}/${t})…`,
    fullPaused: (d, t) => `Pausado em ${d}/${t} · Toque para retomar`,
    fullNetOffline: (s, d, t) => `Sem rede em ${s} (${d}/${t}) · Toque para retomar`,
    fullPartialSaved: (d, t) => `Salvas ${d}/${t} · Toque para retomar`
  },
  de: {
    surahPrefix: 'S.',
    cachesOnly: (s, a) => `Speichert nur ${s} (${a})`,
    cachesHishamBaqarah: (s, r) => `Speichert ${s} (${r} eingebettet + Rest)`,
    savedOffline: (s, a) => (a ? `Offline gespeichert · ${s} (${a})` : `Offline gespeichert · ${s}`),
    caching: (s, d, t) => `Speichere ${s} (${d}/${t})…`,
    paused: (s) => `Pausiert · ${s}`,
    partial: (d, t) => `Teilweise (${d}/${t}) · Tippen zum Fortsetzen`,
    offlineErr: 'Offline — für diese Sure mit dem Internet verbinden',
    fullAllOk: (n, a) => `Gesamter Koran offline · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} eingebettet + Vollspeicher (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} gespeichert · fortsetzbar)`,
    fullStarting: (d, t) => `Starte gesamten Koran (${d}/${t})…`,
    fullPaused: (d, t) => `Pausiert bei ${d}/${t} · Tippen zum Fortsetzen`,
    fullNetOffline: (s, d, t) => `Offline bei ${s} (${d}/${t}) · Tippen zum Fortsetzen`,
    fullPartialSaved: (d, t) => `${d}/${t} gespeichert · Tippen zum Fortsetzen`
  },
  ru: {
    surahPrefix: 'С.',
    cachesOnly: (s, a) => `Кэширует только ${s} (${a})`,
    cachesHishamBaqarah: (s, r) => `Кэширует ${s} (${r} встроено + остальное)`,
    savedOffline: (s, a) => (a ? `Сохранено офлайн · ${s} (${a})` : `Сохранено офлайн · ${s}`),
    caching: (s, d, t) => `Загрузка ${s} (${d}/${t})…`,
    paused: (s) => `Пауза · ${s}`,
    partial: (d, t) => `Частично (${d}/${t}) · Нажмите для продолжения`,
    offlineErr: 'Нет сети — подключитесь к интернету для сохранения',
    fullAllOk: (n, a) => `Весь Коран офлайн · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} встроено + полный кэш (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} сохранено · с докачкой)`,
    fullStarting: (d, t) => `Запуск загрузки (${d}/${t})…`,
    fullPaused: (d, t) => `Пауза на ${d}/${t} · Нажмите для продолжения`,
    fullNetOffline: (s, d, t) => `Нет сети на ${s} (${d}/${t}) · Нажмите для продолжения`,
    fullPartialSaved: (d, t) => `Сохранено ${d}/${t} · Нажмите для продолжения`
  },
  zh: {
    surahPrefix: '第',
    cachesOnly: (s, a) => `仅缓存 ${s}（${a}）`,
    cachesHishamBaqarah: (s, r) => `缓存 ${s}（内置 ${r} + 其余部分）`,
    savedOffline: (s, a) => (a ? `已离线保存 · ${s}（${a}）` : `已离线保存 · ${s}`),
    caching: (s, d, t) => `正在缓存 ${s}（${d}/${t}）…`,
    paused: (s) => `已暂停 · ${s}`,
    partial: (d, t) => `部分完成（${d}/${t}）· 点击继续`,
    offlineErr: '当前离线 — 请联网后缓存本章',
    fullAllOk: (n, a) => `全古兰经离线就绪 · ${n}/${n}（${a}）`,
    fullHishamSub: (all, r, d, t) => `${all} · 内置 ${r} + 完整缓存（${d}/${t}）`,
    fullDefaultSub: (all, d, t) => `${all}（已缓存 ${d}/${t} · 支持断点续传）`,
    fullStarting: (d, t) => `开始缓存全古兰经（${d}/${t}）…`,
    fullPaused: (d, t) => `已暂停于 ${d}/${t} · 点击继续`,
    fullNetOffline: (s, d, t) => `网络中断于 ${s}（${d}/${t}）· 点击继续`,
    fullPartialSaved: (d, t) => `已保存 ${d}/${t} · 点击继续`
  },
  hi: {
    surahPrefix: 'सू.',
    cachesOnly: (s, a) => `केवल ${s} सहेजता है (${a})`,
    cachesHishamBaqarah: (s, r) => `${s} सहेजता है (${r} अंतर्निहित + शेष)`,
    savedOffline: (s, a) => (a ? `ऑफ़लाइन सहेजा गया · ${s} (${a})` : `ऑफ़लाइन सहेजा गया · ${s}`),
    caching: (s, d, t) => `${s} सहेजा जा रहा है (${d}/${t})…`,
    paused: (s) => `रोका गया · ${s}`,
    partial: (d, t) => `आंशिक (${d}/${t}) · जारी रखने के लिए टैप करें`,
    offlineErr: 'ऑफ़लाइन — इस सूरह को सहेजने के लिए इंटरनेट से जुड़ें',
    fullAllOk: (n, a) => `पूर्ण क़ुरआन ऑफ़लाइन तैयार · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} अंतर्निहित + पूर्ण कैश (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} सहेजे गए · फिर से शुरू योग्य)`,
    fullStarting: (d, t) => `पूर्ण क़ुरआन शुरू (${d}/${t})…`,
    fullPaused: (d, t) => `${d}/${t} पर रुका · जारी रखने के लिए टैप करें`,
    fullNetOffline: (s, d, t) => `${s} पर नेटवर्क बंद (${d}/${t}) · टैप करें`,
    fullPartialSaved: (d, t) => `${d}/${t} सहेजे गए · जारी रखने के लिए टैप करें`
  },
  ur: {
    surahPrefix: 'سورت ',
    cachesOnly: (s, a) => `صرف ${s} محفوظ کرتا ہے (${a})`,
    cachesHishamBaqarah: (s, r) => `${s} محفوظ کرتا ہے (${r} شامل + باقی)`,
    savedOffline: (s, a) => (a ? `آف لائن محفوظ · ${s} (${a})` : `آف لائن محفوظ · ${s}`),
    caching: (s, d, t) => `${s} محفوظ ہو رہی ہے (${d}/${t})…`,
    paused: (s) => `رکا ہوا · ${s}`,
    partial: (d, t) => `جزوی (${d}/${t}) · جاری رکھنے کے لیے ٹیپ کریں`,
    offlineErr: 'آف لائن — یہ سورت محفوظ کرنے کے لیے انٹرنیٹ سے جڑیں',
    fullAllOk: (n, a) => `مکمل قرآن آف لائن تیار · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} شامل + مکمل کیش (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} محفوظ · قابلِ تسلسل)`,
    fullStarting: (d, t) => `مکمل قرآن شروع (${d}/${t})…`,
    fullPaused: (d, t) => `${d}/${t} پر رکا · جاری رکھنے کے لیے ٹیپ کریں`,
    fullNetOffline: (s, d, t) => `${s} پر نیٹ ورک بند (${d}/${t}) · ٹیپ کریں`,
    fullPartialSaved: (d, t) => `${d}/${t} محفوظ · جاری رکھنے کے لیے ٹیپ کریں`
  },
  bn: {
    surahPrefix: 'সূরা ',
    cachesOnly: (s, a) => `শুধু ${s} সংরক্ষণ করে (${a})`,
    cachesHishamBaqarah: (s, r) => `${s} সংরক্ষণ করে (${r} অন্তর্ভুক্ত + বাকি)`,
    savedOffline: (s, a) => (a ? `অফলাইনে সংরক্ষিত · ${s} (${a})` : `অফলাইনে সংরক্ষিত · ${s}`),
    caching: (s, d, t) => `${s} সংরক্ষণ হচ্ছে (${d}/${t})…`,
    paused: (s) => `বিরতি · ${s}`,
    partial: (d, t) => `আংশিক (${d}/${t}) · পুনরায় শুরু করতে ট্যাপ করুন`,
    offlineErr: 'অফলাইন — এই সূরা সংরক্ষণ করতে ইন্টারনেটে যুক্ত হোন',
    fullAllOk: (n, a) => `সম্পূর্ণ কুরআন অফলাইনে প্রস্তুত · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} অন্তর্ভুক্ত + পূর্ণ ক্যাশ (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} সংরক্ষিত · পুনরায় শুরুযোগ্য)`,
    fullStarting: (d, t) => `সম্পূর্ণ কুরআন শুরু (${d}/${t})…`,
    fullPaused: (d, t) => `${d}/${t} এ বিরতি · পুনরায় শুরু করতে ট্যাপ করুন`,
    fullNetOffline: (s, d, t) => `${s} এ নেটওয়ার্ক বিচ্ছিন্ন (${d}/${t}) · ট্যাপ করুন`,
    fullPartialSaved: (d, t) => `${d}/${t} সংরক্ষিত · পুনরায় শুরু করতে ট্যাপ করুন`
  },
  id: {
    surahPrefix: 'S.',
    cachesOnly: (s, a) => `Menyimpan hanya ${s} (${a})`,
    cachesHishamBaqarah: (s, r) => `Menyimpan ${s} (${r} tertanam + sisa)`,
    savedOffline: (s, a) => (a ? `Tersimpan offline · ${s} (${a})` : `Tersimpan offline · ${s}`),
    caching: (s, d, t) => `Menyimpan ${s} (${d}/${t})…`,
    paused: (s) => `Dijeda · ${s}`,
    partial: (d, t) => `Sebagian (${d}/${t}) · Ketuk untuk melanjutkan`,
    offlineErr: 'Offline — hubungkan ke internet untuk menyimpan surah ini',
    fullAllOk: (n, a) => `Al-Qur'an lengkap offline · ${n}/${n} (${a})`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} tertanam + cache penuh (${d}/${t})`,
    fullDefaultSub: (all, d, t) => `${all} (${d}/${t} tersimpan · dapat dilanjutkan)`,
    fullStarting: (d, t) => `Memulai Al-Qur'an lengkap (${d}/${t})…`,
    fullPaused: (d, t) => `Dijeda di ${d}/${t} · Ketuk untuk melanjutkan`,
    fullNetOffline: (s, d, t) => `Jaringan terputus di ${s} (${d}/${t}) · Ketuk untuk lanjut`,
    fullPartialSaved: (d, t) => `Tersimpan ${d}/${t} · Ketuk untuk melanjutkan`
  },
  ja: {
    surahPrefix: '第',
    cachesOnly: (s, a) => `${s} のみ保存（${a}）`,
    cachesHishamBaqarah: (s, r) => `${s} を保存（${r} 内蔵＋残り）`,
    savedOffline: (s, a) => (a ? `オフライン保存済 · ${s}（${a}）` : `オフライン保存済 · ${s}`),
    caching: (s, d, t) => `${s} を保存中（${d}/${t}）…`,
    paused: (s) => `一時停止 · ${s}`,
    partial: (d, t) => `一部保存（${d}/${t}）· タップで再開`,
    offlineErr: 'オフライン — この章を保存するにはネットに接続してください',
    fullAllOk: (n, a) => `全クルアーン保存完了 · ${n}/${n}（${a}）`,
    fullHishamSub: (all, r, d, t) => `${all} · ${r} 内蔵＋全保存（${d}/${t}）`,
    fullDefaultSub: (all, d, t) => `${all}（${d}/${t} 保存済 · 再開可能）`,
    fullStarting: (d, t) => `全クルアーン保存開始（${d}/${t}）…`,
    fullPaused: (d, t) => `${d}/${t} で一時停止 · タップで再開`,
    fullNetOffline: (s, d, t) => `${s} で通信切断（${d}/${t}）· タップで再開`,
    fullPartialSaved: (d, t) => `${d}/${t} 保存済 · タップで再開`
  }
};

export function getOfflineCopy(lang: LangCode): OfflineCopy {
  return OFFLINE_COPY[lang] ?? OFFLINE_COPY.en;
}

export function formatSurahShortLabel(surahId: number, lang: LangCode): string {
  const num = formatLocalizedDigits(surahId, lang);
  const name = getSurahDisplayName(surahId, lang);
  if (lang === 'zh' || lang === 'ja') {
    return `第${num}章 ${name}`;
  }
  return `${getOfflineCopy(lang).surahPrefix}${num} ${name}`;
}

const PASS_LABELS: Record<LangCode, string> = {
  en: 'PASS',
  fr: 'TOUR',
  ar: 'تكرار',
  es: 'PASO',
  pt: 'PASSO',
  de: 'DURCHG.',
  ru: 'КРУГ',
  zh: '第',
  hi: 'चक्र',
  ur: 'دور',
  bn: 'বার',
  id: 'ULANG',
  ja: '反復'
};

export interface FaceBTelemetryParams {
  currentPass: number;
  repetition: number;
  playbackMode: 'page' | 'surah';
  selectedSurahId: number | null;
  page: number;
  verseSpan: string;
  lang: LangCode;
}

export function formatFaceBTelemetry({
  currentPass,
  repetition,
  playbackMode,
  selectedSurahId,
  page,
  verseSpan,
  lang
}: FaceBTelemetryParams): string {
  const passCur = formatLocalizedDigits(currentPass, lang, 2);
  const passTot = formatLocalizedDigits(repetition, lang, 2);
  const passLabel = PASS_LABELS[lang] ?? 'PASS';
  const passChunk = lang === 'zh' ? `第${passCur}/${passTot}遍` : `${passLabel} ${passCur}/${passTot}`;

  let scopeTag: string;
  if (playbackMode === 'surah' && selectedSurahId !== null) {
    const sNum = formatLocalizedDigits(selectedSurahId, lang, 3);
    if (lang === 'zh' || lang === 'ja') {
      scopeTag = `第${sNum}章`;
    } else {
      scopeTag = `${getOfflineCopy(lang).surahPrefix}${sNum}`;
    }
  } else {
    const pNum = formatLocalizedDigits(page, lang, 2);
    const pUnit = SURAH_META_UNITS[lang]?.page ?? 'P.';
    scopeTag = `${pUnit}${pNum}`;
  }

  const localizedSpan = formatLocalizedDigits(verseSpan, lang);
  return `${passChunk} · ${scopeTag} · ${localizedSpan}`;
}

export function formatScopePeek(
  pageNum: number,
  surahId: number | null,
  verseSpan: string,
  lang: LangCode
): string {
  const pUnit = SURAH_META_UNITS[lang]?.page ?? 'P.';
  const pNum = formatLocalizedDigits(pageNum, lang, 3);
  const localizedSpan = formatLocalizedDigits(verseSpan, lang);
  if (surahId !== null) {
    const sName = getSurahDisplayName(surahId, lang);
    return `${pUnit}${pNum} · ${sName} · ${localizedSpan}`;
  }
  return `${pUnit}${pNum} · ${localizedSpan}`;
}

export interface BookmarkCopy {
  title: string;
  popupTitle: string;
  bookmarkAyah: string;
  bookmarkSurah: string;
  saved: string;
  remove: string;
  empty: string;
  ayahLabel: (surahName: string, surahNum: string, ayahNum: string) => string;
  surahLabel: (surahName: string, surahNum: string) => string;
  pageTag: (pageNum: string) => string;
}

const BOOKMARK_COPY: Record<LangCode, BookmarkCopy> = {
  en: {
    title: 'Bookmarks',
    popupTitle: 'Save Bookmark',
    bookmarkAyah: 'Bookmark Ayah',
    bookmarkSurah: 'Bookmark Full Surah',
    saved: 'Saved ✓',
    remove: 'Remove',
    empty: 'Tap any verse during recitation on Face B to bookmark an Ayah or Full Surah.',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (Full Surah)`,
    pageTag: (p) => `P.${p}`
  },
  fr: {
    title: 'Favoris',
    popupTitle: 'Enregistrer un favori',
    bookmarkAyah: 'Enregistrer ce verset',
    bookmarkSurah: 'Enregistrer la sourate entière',
    saved: 'Enregistré ✓',
    remove: 'Supprimer',
    empty: 'Touchez un verset sur la Face B pendant la récitation pour enregistrer un verset ou une sourate.',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (Sourate entière)`,
    pageTag: (p) => `P.${p}`
  },
  ar: {
    title: 'العلامات المرجعية',
    popupTitle: 'حفظ علامة مرجعية',
    bookmarkAyah: 'حفظ هذه الآية',
    bookmarkSurah: 'حفظ السورة كاملة',
    saved: 'تم الحفظ ✓',
    remove: 'حذف',
    empty: 'اضغط على أي آية أثناء التلاوة في صفحة التلاوة لحفظ آية أو سورة كاملة.',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (السورة كاملة)`,
    pageTag: (p) => `ص ${p}`
  },
  es: {
    title: 'Marcadores',
    popupTitle: 'Guardar marcador',
    bookmarkAyah: 'Guardar aleya',
    bookmarkSurah: 'Guardar sura completa',
    saved: 'Guardado ✓',
    remove: 'Eliminar',
    empty: 'Toca cualquier aleya durante la recitación en la Cara B para guardar una aleya o sura completa.',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (Sura completa)`,
    pageTag: (p) => `P.${p}`
  },
  pt: {
    title: 'Marcadores',
    popupTitle: 'Salvar marcador',
    bookmarkAyah: 'Salvar versículo',
    bookmarkSurah: 'Salvar surata completa',
    saved: 'Salvo ✓',
    remove: 'Remover',
    empty: 'Toque em qualquer versículo na Face B durante a recitação para salvar um versículo ou surata.',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (Surata completa)`,
    pageTag: (p) => `P.${p}`
  },
  de: {
    title: 'Lesezeichen',
    popupTitle: 'Lesezeichen speichern',
    bookmarkAyah: 'Vers speichern',
    bookmarkSurah: 'Ganze Sure speichern',
    saved: 'Gespeichert ✓',
    remove: 'Entfernen',
    empty: 'Tippen Sie auf der Rezitationsseite auf einen Vers, um ihn oder die ganze Sure zu speichern.',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (Ganze Sure)`,
    pageTag: (p) => `S.${p}`
  },
  ru: {
    title: 'Закладки',
    popupTitle: 'Сохранить закладку',
    bookmarkAyah: 'Сохранить аят',
    bookmarkSurah: 'Сохранить суру целиком',
    saved: 'Сохранено ✓',
    remove: 'Удалить',
    empty: 'Нажмите на любой аят во время чтения на стороне B, чтобы сохранить аят или всю суру.',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (Вся сура)`,
    pageTag: (p) => `С.${p}`
  },
  zh: {
    title: '书签库',
    popupTitle: '添加书签',
    bookmarkAyah: '收藏此节经文',
    bookmarkSurah: '收藏整章',
    saved: '已收藏 ✓',
    remove: '删除',
    empty: '在诵读面点击任意经文，即可收藏单节经文或整章。',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name}（整章）`,
    pageTag: (p) => `页${p}`
  },
  hi: {
    title: 'बुकमार्क',
    popupTitle: 'बुकमार्क सहेजें',
    bookmarkAyah: 'इस आयत को बुकमार्क करें',
    bookmarkSurah: 'पूरी सूरह बुकमार्क करें',
    saved: 'सहेजा गया ✓',
    remove: 'हटाएँ',
    empty: 'तिलावत के दौरान किसी भी आयत पर टैप करके आयत या पूरी सूरह बुकमार्क करें।',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (पूरी सूरह)`,
    pageTag: (p) => `पृ.${p}`
  },
  ur: {
    title: 'بک مارکس',
    popupTitle: 'بک مارک محفوظ کریں',
    bookmarkAyah: 'یہ آیت محفوظ کریں',
    bookmarkSurah: 'مکمل سورت محفوظ کریں',
    saved: 'محفوظ ہو گیا ✓',
    remove: 'حذف کریں',
    empty: 'تلاوت کے دوران کسی بھی آیت پر ٹیپ کر کے آیت یا مکمل سورت محفوظ کریں۔',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (مکمل سورت)`,
    pageTag: (p) => `ص ${p}`
  },
  bn: {
    title: 'বুকমার্ক',
    popupTitle: 'বুকমার্ক সংরক্ষণ করুন',
    bookmarkAyah: 'এই আয়াতটি সংরক্ষণ করুন',
    bookmarkSurah: 'সম্পূর্ণ সূরা সংরক্ষণ করুন',
    saved: 'সংরক্ষিত ✓',
    remove: 'মুছুন',
    empty: 'তেলাওয়াতের সময় যেকোনো আয়াতে ট্যাপ করে আয়াত বা সম্পূর্ণ সূরা বুকমার্ক করুন।',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (সম্পূর্ণ সূরা)`,
    pageTag: (p) => `পৃ.${p}`
  },
  id: {
    title: 'Penanda',
    popupTitle: 'Simpan Penanda',
    bookmarkAyah: 'Tandai Ayat Ini',
    bookmarkSurah: 'Tandai Surah Penuh',
    saved: 'Tersimpan ✓',
    remove: 'Hapus',
    empty: 'Ketuk ayat mana saja saat tilawah di Sisi B untuk menandai ayat atau surah penuh.',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name} (Surah Penuh)`,
    pageTag: (p) => `H.${p}`
  },
  ja: {
    title: 'ブックマーク',
    popupTitle: 'ブックマーク保存',
    bookmarkAyah: 'この節を保存',
    bookmarkSurah: '章全体を保存',
    saved: '保存済 ✓',
    remove: '削除',
    empty: '朗誦面で任意の節をタップすると、節または章全体をブックマークできます。',
    ayahLabel: (name, s, a) => `${name} · ${s}:${a}`,
    surahLabel: (name, s) => `${s} · ${name}（全章）`,
    pageTag: (p) => `頁${p}`
  }
};

export function getBookmarkCopy(lang: LangCode): BookmarkCopy {
  return BOOKMARK_COPY[lang] ?? BOOKMARK_COPY.en;
}

export interface NotificationCopy {
  title: string;
  markAllRead: string;
  clear: string;
  empty: string;
  updateAvailableTitle: (v: string) => string;
  updateAvailableBody: (cur: string, next: string) => string;
  updateNow: string;
  downloading: string;
  installing: string;
  upToDate: string;
  bookmarkReminderTitle: string;
  bookmarkReminderBody: (label: string) => string;
  openBookmark: string;
  offlineHintTitle: string;
  offlineHintBody: string;
}

const NOTIFICATION_COPY: Record<LangCode, NotificationCopy> = {
  en: {
    title: 'Notifications',
    markAllRead: 'Mark read',
    clear: 'Clear',
    empty: 'You are all caught up.',
    updateAvailableTitle: (v) => `Update Available · v${v}`,
    updateAvailableBody: (c, n) => `Version ${n} is ready (current: ${c}).`,
    updateNow: 'Update Now',
    downloading: 'Downloading…',
    installing: 'Installing & restarting…',
    upToDate: 'Up to date',
    bookmarkReminderTitle: 'Resume Bookmark',
    bookmarkReminderBody: (l) => `Continue reciting from ${l}`,
    openBookmark: 'Resume',
    offlineHintTitle: 'Offline Ready',
    offlineHintBody: 'Cache Surahs in Offline to recite anywhere without internet.'
  },
  fr: {
    title: 'Notifications',
    markAllRead: 'Tout lire',
    clear: 'Effacer',
    empty: 'Aucune notification.',
    updateAvailableTitle: (v) => `Mise à jour · v${v}`,
    updateAvailableBody: (c, n) => `La version ${n} est prête (actuelle : ${c}).`,
    updateNow: 'Mettre à jour',
    downloading: 'Téléchargement…',
    installing: 'Installation…',
    upToDate: 'À jour',
    bookmarkReminderTitle: 'Reprendre le favori',
    bookmarkReminderBody: (l) => `Continuer depuis ${l}`,
    openBookmark: 'Ouvrir',
    offlineHintTitle: 'Mode hors ligne',
    offlineHintBody: 'Enregistrez des sourates dans Hors ligne pour réciter sans internet.'
  },
  ar: {
    title: 'الإشعارات',
    markAllRead: 'تحديد كمقروء',
    clear: 'مسح',
    empty: 'لا توجد إشعارات جديدة.',
    updateAvailableTitle: (v) => `تحديث متاح · ${v}`,
    updateAvailableBody: (c, n) => `الإصدار ${n} جاهز (الحالي: ${c}).`,
    updateNow: 'تحديث الآن',
    downloading: 'جارٍ التنزيل…',
    installing: 'جارٍ التثبيت وإعادة التشغيل…',
    upToDate: 'محدّث لآخر إصدار',
    bookmarkReminderTitle: 'تذكير بالعلامة المرجعية',
    bookmarkReminderBody: (l) => `تابع التلاوة من ${l}`,
    openBookmark: 'متابعة',
    offlineHintTitle: 'القراءة دون إنترنت',
    offlineHintBody: 'احفظ السور في قسم دون إنترنت للتلاوة في أي وقت.'
  },
  es: {
    title: 'Notificaciones',
    markAllRead: 'Marcar leídas',
    clear: 'Limpiar',
    empty: 'Estás al día.',
    updateAvailableTitle: (v) => `Actualización · v${v}`,
    updateAvailableBody: (c, n) => `La versión ${n} está lista (actual: ${c}).`,
    updateNow: 'Actualizar',
    downloading: 'Descargando…',
    installing: 'Instalando y reiniciando…',
    upToDate: 'Actualizado',
    bookmarkReminderTitle: 'Retomar marcador',
    bookmarkReminderBody: (l) => `Continuar desde ${l}`,
    openBookmark: 'Ir',
    offlineHintTitle: 'Listo sin conexión',
    offlineHintBody: 'Guarda suras en Sin conexión para recitar sin internet.'
  },
  pt: {
    title: 'Notificações',
    markAllRead: 'Marcar lidas',
    clear: 'Limpar',
    empty: 'Tudo em dia.',
    updateAvailableTitle: (v) => `Atualização · v${v}`,
    updateAvailableBody: (c, n) => `A versão ${n} está pronta (atual: ${c}).`,
    updateNow: 'Atualizar',
    downloading: 'Baixando…',
    installing: 'Instalando e reiniciando…',
    upToDate: 'Atualizado',
    bookmarkReminderTitle: 'Retomar marcador',
    bookmarkReminderBody: (l) => `Continuar de ${l}`,
    openBookmark: 'Ir',
    offlineHintTitle: 'Modo offline',
    offlineHintBody: 'Salve suratas em Offline para recitar sem internet.'
  },
  de: {
    title: 'Mitteilungen',
    markAllRead: 'Gelesen',
    clear: 'Leeren',
    empty: 'Alles auf dem neuesten Stand.',
    updateAvailableTitle: (v) => `Update verfügbar · v${v}`,
    updateAvailableBody: (c, n) => `Version ${n} ist bereit (aktuell: ${c}).`,
    updateNow: 'Jetzt aktualisieren',
    downloading: 'Wird heruntergeladen…',
    installing: 'Installiere & starte neu…',
    upToDate: 'Aktuell',
    bookmarkReminderTitle: 'Lesezeichen fortsetzen',
    bookmarkReminderBody: (l) => `Weiterlesen ab ${l}`,
    openBookmark: 'Öffnen',
    offlineHintTitle: 'Offline bereit',
    offlineHintBody: 'Speichern Sie Suren unter Offline, um ohne Internet zu rezitieren.'
  },
  ru: {
    title: 'Уведомления',
    markAllRead: 'Прочитано',
    clear: 'Очистить',
    empty: 'Новых уведомлений нет.',
    updateAvailableTitle: (v) => `Доступно обновление · v${v}`,
    updateAvailableBody: (c, n) => `Версия ${n} готова (текущая: ${c}).`,
    updateNow: 'Обновить',
    downloading: 'Загрузка…',
    installing: 'Установка и перезапуск…',
    upToDate: 'Актуальная версия',
    bookmarkReminderTitle: 'Продолжить закладку',
    bookmarkReminderBody: (l) => `Продолжить чтение с ${l}`,
    openBookmark: 'Открыть',
    offlineHintTitle: 'Офлайн-режим',
    offlineHintBody: 'Сохраните суры в разделе Офлайн для чтения без сети.'
  },
  zh: {
    title: '通知中心',
    markAllRead: '全部已读',
    clear: '清空',
    empty: '暂无新通知。',
    updateAvailableTitle: (v) => `发现新版本 · ${v}`,
    updateAvailableBody: (c, n) => `版本 ${n} 已就绪（当前：${c}）。`,
    updateNow: '立即更新',
    downloading: '正在下载…',
    installing: '正在安装并重启…',
    upToDate: '已是最新版本',
    bookmarkReminderTitle: '继续上次书签',
    bookmarkReminderBody: (l) => `从 ${l} 继续诵读`,
    openBookmark: '继续',
    offlineHintTitle: '离线诵读',
    offlineHintBody: '在离线缓存中保存章节，随时随地无网诵读。'
  },
  hi: {
    title: 'सूचनाएँ',
    markAllRead: 'पढ़ा हुआ',
    clear: 'साफ़ करें',
    empty: 'कोई नई सूचना नहीं है।',
    updateAvailableTitle: (v) => `नया अपडेट · ${v}`,
    updateAvailableBody: (c, n) => `संस्करण ${n} तैयार है (वर्तमान: ${c})।`,
    updateNow: 'अभी अपडेट करें',
    downloading: 'डाउनलोड हो रहा है…',
    installing: 'इंस्टॉल और रीस्टार्ट हो रहा है…',
    upToDate: 'अपडेटेड है',
    bookmarkReminderTitle: 'बुकमार्क से जारी रखें',
    bookmarkReminderBody: (l) => `${l} से तिलावत जारी रखें`,
    openBookmark: 'खोलें',
    offlineHintTitle: 'ऑफ़लाइन सुविधा',
    offlineHintBody: 'बिना इंटरनेट तिलावत के लिए ऑफ़लाइन टैब में सूरतें सेव करें।'
  },
  ur: {
    title: 'اطلاعات',
    markAllRead: 'پڑھا ہوا',
    clear: 'صاف کریں',
    empty: 'کوئی نئی اطلاع نہیں۔',
    updateAvailableTitle: (v) => `نیا اپڈیٹ دستیاب · ${v}`,
    updateAvailableBody: (c, n) => `ورژن ${n} تیار ہے (موجودہ: ${c})۔`,
    updateNow: 'ابھی اپڈیٹ کریں',
    downloading: 'ڈاؤن لوڈ ہو رہا ہے…',
    installing: 'انسٹال اور ری اسٹارٹ ہو رہا ہے…',
    upToDate: 'تازہ ترین ہے',
    bookmarkReminderTitle: 'بک مارک یاددہانی',
    bookmarkReminderBody: (l) => `${l} سے تلاوت جاری رکھیں`,
    openBookmark: 'جاری رکھیں',
    offlineHintTitle: 'آف لائن سہولت',
    offlineHintBody: 'انٹرنیٹ کے بغیر تلاوت کے لیے آف لائن ٹیب میں سورتیں محفوظ کریں۔'
  },
  bn: {
    title: 'নোটিফিকেশন',
    markAllRead: 'পঠিত',
    clear: 'মুছুন',
    empty: 'নতুন কোনো নোটিফিকেশন নেই।',
    updateAvailableTitle: (v) => `নতুন আপডেট · ${v}`,
    updateAvailableBody: (c, n) => `সংস্করণ ${n} প্রস্তুত (বর্তমান: ${c})।`,
    updateNow: 'আপডেট করুন',
    downloading: 'ডাউনলোড হচ্ছে…',
    installing: 'ইনস্টল ও রিস্টার্ট হচ্ছে…',
    upToDate: 'সর্বশেষ সংস্করণ',
    bookmarkReminderTitle: 'বুকমার্ক থেকে শুরু করুন',
    bookmarkReminderBody: (l) => `${l} থেকে তেলাওয়াত চালিয়ে যান`,
    openBookmark: 'খুলুন',
    offlineHintTitle: 'অফলাইন সুবিধা',
    offlineHintBody: 'ইন্টারনেট ছাড়া শুনতে অফলাইন ট্যাবে সূরা সংরক্ষণ করুন।'
  },
  id: {
    title: 'Notifikasi',
    markAllRead: 'Tandai dibaca',
    clear: 'Bersihkan',
    empty: 'Tidak ada notifikasi baru.',
    updateAvailableTitle: (v) => `Pembaruan Tersedia · v${v}`,
    updateAvailableBody: (c, n) => `Versi ${n} siap (saat ini: ${c}).`,
    updateNow: 'Perbarui Sekarang',
    downloading: 'Mengunduh…',
    installing: 'Memasang & memulai ulang…',
    upToDate: 'Sudah terbaru',
    bookmarkReminderTitle: 'Lanjutkan Penanda',
    bookmarkReminderBody: (l) => `Lanjutkan tilawah dari ${l}`,
    openBookmark: 'Buka',
    offlineHintTitle: 'Siap Offline',
    offlineHintBody: 'Simpan surah di tab Offline untuk membaca tanpa internet.'
  },
  ja: {
    title: '通知',
    markAllRead: '既読にする',
    clear: '消去',
    empty: '新しい通知はありません。',
    updateAvailableTitle: (v) => `アップデート可能 · ${v}`,
    updateAvailableBody: (c, n) => `バージョン ${n} が利用可能です（現在: ${c}）。`,
    updateNow: '今すぐ更新',
    downloading: 'ダウンロード中…',
    installing: 'インストール・再起動中…',
    upToDate: '最新です',
    bookmarkReminderTitle: 'ブックマーク再開',
    bookmarkReminderBody: (l) => `${l} から朗誦を再開`,
    openBookmark: '開く',
    offlineHintTitle: 'オフライン対応',
    offlineHintBody: 'オフラインタブで章を保存すると、ネットなしで朗誦できます。'
  }
};

export interface SettingsCopy {
  title: string;
  updatesSection: string;
  autoCheckUpdates: string;
  checkUpdatesNow: string;
  checking: string;
  playbackSection: string;
  clickSfx: string;
  bookmarkReminders: string;
  displaySection: string;
  slateLines: string;
  textSize: string;
  languageLabel: string;
  on: string;
  off: string;
  versionLabel: string;
}

const SETTINGS_COPY: Record<LangCode, SettingsCopy> = {
  en: {
    title: 'Settings',
    updatesSection: 'App Updates',
    autoCheckUpdates: 'Auto-check when online',
    checkUpdatesNow: 'Check for Updates',
    checking: 'Checking…',
    playbackSection: 'Playback & Audio',
    clickSfx: 'Mechanical Click SFX',
    bookmarkReminders: 'Bookmark Reminders',
    displaySection: 'Reading Slate',
    slateLines: 'Ruled Lines',
    textSize: 'Arabic Text Size',
    languageLabel: 'Language',
    on: 'ON',
    off: 'OFF',
    versionLabel: 'Version'
  },
  fr: {
    title: 'Paramètres',
    updatesSection: 'Mises à jour',
    autoCheckUpdates: 'Vérifier auto en ligne',
    checkUpdatesNow: 'Vérifier les mises à jour',
    checking: 'Vérification…',
    playbackSection: 'Lecture & Audio',
    clickSfx: 'Son de clic mécanique',
    bookmarkReminders: 'Rappels de favoris',
    displaySection: 'Ardoise de lecture',
    slateLines: 'Lignes',
    textSize: 'Taille du texte arabe',
    languageLabel: 'Langue',
    on: 'OUI',
    off: 'NON',
    versionLabel: 'Version'
  },
  ar: {
    title: 'الإعدادات',
    updatesSection: 'تحديثات التطبيق',
    autoCheckUpdates: 'فحص تلقائي عند الاتصال',
    checkUpdatesNow: 'التحقق من التحديثات',
    checking: 'جارٍ الفحص…',
    playbackSection: 'التلاوة والصوت',
    clickSfx: 'صوت النقر الميكانيكي',
    bookmarkReminders: 'تذكير العلامات المرجعية',
    displaySection: 'لوحة التلاوة',
    slateLines: 'عدد الأسطر',
    textSize: 'حجم النص العربي',
    languageLabel: 'اللغة',
    on: 'تشغيل',
    off: 'إيقاف',
    versionLabel: 'الإصدار'
  },
  es: {
    title: 'Ajustes',
    updatesSection: 'Actualizaciones',
    autoCheckUpdates: 'Comprobar al conectar',
    checkUpdatesNow: 'Buscar actualizaciones',
    checking: 'Comprobando…',
    playbackSection: 'Reproducción y Audio',
    clickSfx: 'Sonido de clic mecánico',
    bookmarkReminders: 'Recordatorios de marcadores',
    displaySection: 'Pizarra de lectura',
    slateLines: 'Líneas',
    textSize: 'Tamaño del texto árabe',
    languageLabel: 'Idioma',
    on: 'SÍ',
    off: 'NO',
    versionLabel: 'Versión'
  },
  pt: {
    title: 'Configurações',
    updatesSection: 'Atualizações',
    autoCheckUpdates: 'Verificar ao conectar',
    checkUpdatesNow: 'Verificar atualizações',
    checking: 'Verificando…',
    playbackSection: 'Reprodução e Áudio',
    clickSfx: 'Som de clique mecânico',
    bookmarkReminders: 'Lembretes de marcadores',
    displaySection: 'Quadro de leitura',
    slateLines: 'Linhas',
    textSize: 'Tamanho do texto árabe',
    languageLabel: 'Idioma',
    on: 'SIM',
    off: 'NÃO',
    versionLabel: 'Versão'
  },
  de: {
    title: 'Einstellungen',
    updatesSection: 'App-Updates',
    autoCheckUpdates: 'Automatisch prüfen',
    checkUpdatesNow: 'Nach Updates suchen',
    checking: 'Prüfe…',
    playbackSection: 'Wiedergabe & Audio',
    clickSfx: 'Mechanischer Klick-Ton',
    bookmarkReminders: 'Lesezeichen-Erinnerungen',
    displaySection: 'Lesetafel',
    slateLines: 'Zeilen',
    textSize: 'Arabische Textgröße',
    languageLabel: 'Sprache',
    on: 'EIN',
    off: 'AUS',
    versionLabel: 'Version'
  },
  ru: {
    title: 'Настройки',
    updatesSection: 'Обновления',
    autoCheckUpdates: 'Автопроверка в сети',
    checkUpdatesNow: 'Проверить обновления',
    checking: 'Проверка…',
    playbackSection: 'Воспроизведение и звук',
    clickSfx: 'Звук щелчка кнопок',
    bookmarkReminders: 'Напоминания о закладках',
    displaySection: 'Экран чтения',
    slateLines: 'Строк',
    textSize: 'Размер арабского текста',
    languageLabel: 'Язык',
    on: 'ВКЛ',
    off: 'ВЫКЛ',
    versionLabel: 'Версия'
  },
  zh: {
    title: '设置',
    updatesSection: '应用更新',
    autoCheckUpdates: '联网自动检查更新',
    checkUpdatesNow: '检查更新',
    checking: '正在检查…',
    playbackSection: '诵读与音效',
    clickSfx: '机械按键音效',
    bookmarkReminders: '书签提醒',
    displaySection: '诵读板显示',
    slateLines: '行距行数',
    textSize: '阿拉伯文字号',
    languageLabel: '界面语言',
    on: '开',
    off: '关',
    versionLabel: '版本'
  },
  hi: {
    title: 'सेटिंग्स',
    updatesSection: 'ऐप अपडेट',
    autoCheckUpdates: 'ऑनलाइन होने पर स्वतः जाँच',
    checkUpdatesNow: 'अपडेट जाँचें',
    checking: 'जाँच हो रही है…',
    playbackSection: 'तिलावत और ध्वनि',
    clickSfx: 'मैकेनिकल क्लिक ध्वनि',
    bookmarkReminders: 'बुकमार्क अनुस्मारक',
    displaySection: 'तिलावत स्लेट',
    slateLines: 'पंक्तियाँ',
    textSize: 'अरबी पाठ आकार',
    languageLabel: 'भाषा',
    on: 'चालू',
    off: 'बंद',
    versionLabel: 'संस्करण'
  },
  ur: {
    title: 'ترتیبات',
    updatesSection: 'ایپ اپڈیٹس',
    autoCheckUpdates: 'آن لائن خودکار جانچ',
    checkUpdatesNow: 'اپڈیٹس چیک کریں',
    checking: 'جانچ ہو رہی ہے…',
    playbackSection: 'تلاوت اور آواز',
    clickSfx: 'بٹن کلک آواز',
    bookmarkReminders: 'بک مارک یاددہانی',
    displaySection: 'تلاوت سلیٹ',
    slateLines: 'سطریں',
    textSize: 'عربی متن کا سائز',
    languageLabel: 'زبان',
    on: 'چالو',
    off: 'بند',
    versionLabel: 'ورژن'
  },
  bn: {
    title: 'সেটিংস',
    updatesSection: 'অ্যাপ আপডেট',
    autoCheckUpdates: 'অনলাইনে স্বয়ংক্রিয় যাচাই',
    checkUpdatesNow: 'আপডেট যাচাই করুন',
    checking: 'যাচাই হচ্ছে…',
    playbackSection: 'তেলাওয়াত ও শব্দ',
    clickSfx: 'বোতাম ক্লিক শব্দ',
    bookmarkReminders: 'বুকমার্ক রিমাইন্ডার',
    displaySection: 'তেলাওয়াত স্লেট',
    slateLines: 'লাইন সংখ্যা',
    textSize: 'আরবি লেখার আকার',
    languageLabel: 'ভাষা',
    on: 'চালু',
    off: 'বন্ধ',
    versionLabel: 'সংস্করণ'
  },
  id: {
    title: 'Pengaturan',
    updatesSection: 'Pembaruan Aplikasi',
    autoCheckUpdates: 'Periksa otomatis saat online',
    checkUpdatesNow: 'Periksa Pembaruan',
    checking: 'Memeriksa…',
    playbackSection: 'Pemutaran & Audio',
    clickSfx: 'Suara Klik Mekanis',
    bookmarkReminders: 'Pengingat Penanda',
    displaySection: 'Layar Bacaan',
    slateLines: 'Baris Garis',
    textSize: 'Ukuran Teks Arab',
    languageLabel: 'Bahasa',
    on: 'AKTIF',
    off: 'MATI',
    versionLabel: 'Versi'
  },
  ja: {
    title: '設定',
    updatesSection: 'アップデート',
    autoCheckUpdates: 'オンライン時に自動確認',
    checkUpdatesNow: 'アップデートを確認',
    checking: '確認中…',
    playbackSection: '朗誦とオーディオ',
    clickSfx: 'メカニカルクリック音',
    bookmarkReminders: 'ブックマーク通知',
    displaySection: '朗誦スレート',
    slateLines: '行数',
    textSize: 'アラビア文字サイズ',
    languageLabel: '言語',
    on: 'ON',
    off: 'OFF',
    versionLabel: 'バージョン'
  }
};

export function getNotificationCopy(lang: LangCode): NotificationCopy {
  return NOTIFICATION_COPY[lang] ?? NOTIFICATION_COPY.en;
}

export function getSettingsCopy(lang: LangCode): SettingsCopy {
  return SETTINGS_COPY[lang] ?? SETTINGS_COPY.en;
}

export interface ReadingModeCopy {
  title: string;
  subtitle: string;
  holdHint: string;
  pageDivider: (pageNum: string, surahName: string) => string;
}

const READING_MODE_COPY: Record<LangCode, ReadingModeCopy> = {
  en: {
    title: 'Reading Mode',
    subtitle: 'Full-Quran continuous scroll',
    holdHint: 'Hold slate 1s anytime',
    pageDivider: (p, s) => `P.${p} · ${s}`
  },
  fr: {
    title: 'Mode Lecture',
    subtitle: 'Défilement continu du Coran',
    holdHint: 'Maintenir 1s sur la page',
    pageDivider: (p, s) => `P.${p} · ${s}`
  },
  ar: {
    title: 'وضع القراءة',
    subtitle: 'تصفح متواصل للمصحف كاملاً',
    holdHint: 'اضغط مطولاً ١ ث على الصفحة',
    pageDivider: (p, s) => `ص ${p} · ${s}`
  },
  es: {
    title: 'Modo Lectura',
    subtitle: 'Desplazamiento continuo del Corán',
    holdHint: 'Mantén 1s en la pizarra',
    pageDivider: (p, s) => `P.${p} · ${s}`
  },
  pt: {
    title: 'Modo Leitura',
    subtitle: 'Rolagem contínua do Alcorão',
    holdHint: 'Segure 1s na tela',
    pageDivider: (p, s) => `P.${p} · ${s}`
  },
  de: {
    title: 'Lesemodus',
    subtitle: 'Fortlaufendes Lesen im Koran',
    holdHint: '1s auf die Tafel drücken',
    pageDivider: (p, s) => `S.${p} · ${s}`
  },
  ru: {
    title: 'Режим чтения',
    subtitle: 'Непрерывная прокрутка Корана',
    holdHint: 'Удерживайте 1с на экране',
    pageDivider: (p, s) => `С.${p} · ${s}`
  },
  zh: {
    title: '阅读模式',
    subtitle: '整部古兰经连续滚动阅读',
    holdHint: '长按诵读板 1 秒呼出',
    pageDivider: (p, s) => `页${p} · ${s}`
  },
  hi: {
    title: 'रीडिंग मोड',
    subtitle: 'संपूर्ण क़ुरआन निरंतर स्क्रॉल',
    holdHint: 'स्लेट पर 1 सेकंड दबाए रखें',
    pageDivider: (p, s) => `पृ.${p} · ${s}`
  },
  ur: {
    title: 'مطالعہ موڈ',
    subtitle: 'مکمل قرآن مسلسل اسکرول',
    holdHint: 'سلیٹ پر ۱ سیکنڈ دبا کر رکھیں',
    pageDivider: (p, s) => `ص ${p} · ${s}`
  },
  bn: {
    title: 'রিডিং মোড',
    subtitle: 'সম্পূর্ণ কুরআন নিরবচ্ছিন্ন স্ক্রল',
    holdHint: 'স্লেটে ১ সেকেন্ড ধরে রাখুন',
    pageDivider: (p, s) => `পৃ.${p} · ${s}`
  },
  id: {
    title: 'Mode Baca',
    subtitle: "Gulir penuh Al-Qur'an",
    holdHint: 'Tahan 1 detik di layar',
    pageDivider: (p, s) => `H.${p} · ${s}`
  },
  ja: {
    title: 'リーディングモード',
    subtitle: 'クルアーン全巻連続スクロール',
    holdHint: 'スレートを1秒長押し',
    pageDivider: (p, s) => `頁${p} · ${s}`
  }
};

export function getReadingModeCopy(lang: LangCode): ReadingModeCopy {
  return READING_MODE_COPY[lang] ?? READING_MODE_COPY.en;
}

export interface UpdateSoundFeedCopy {
  versionAvailable: (v: string) => string;
  updatedTitle: string;
  updatedBody: (v: string) => string;
  autoUpdateLabel: string;
  notifSoundLabel: string;
  soundOff: string;
  soundSoftChime: string;
  soundCrystalBell: string;
  soundWarmWood: string;
  soundCustom: string;
  uploadLabel: string;
}

const UPDATE_SOUND_FEED_COPY: Record<LangCode, UpdateSoundFeedCopy> = {
  en: {
    versionAvailable: (v) => `Version ${v} is available.`,
    updatedTitle: 'App Updated',
    updatedBody: (v) => `Quran-Board has been updated to version ${v}.`,
    autoUpdateLabel: 'Auto-update when online',
    notifSoundLabel: 'Notification Sound',
    soundOff: 'Off',
    soundSoftChime: 'Soft Chime',
    soundCrystalBell: 'Crystal Bell',
    soundWarmWood: 'Warm Wood',
    soundCustom: 'Custom',
    uploadLabel: 'Upload'
  },
  fr: {
    versionAvailable: (v) => `La version ${v} est disponible.`,
    updatedTitle: 'Application mise à jour',
    updatedBody: (v) => `Quran-Board a été mis à jour vers la version ${v}.`,
    autoUpdateLabel: 'Mise à jour auto en ligne',
    notifSoundLabel: 'Son de notification',
    soundOff: 'Désactivé',
    soundSoftChime: 'Carillon doux',
    soundCrystalBell: 'Cloche cristal',
    soundWarmWood: 'Bois chaud',
    soundCustom: 'Personnalisé',
    uploadLabel: 'Importer'
  },
  ar: {
    versionAvailable: (v) => `الإصدار ${v} متاح الآن.`,
    updatedTitle: 'تم تحديث التطبيق',
    updatedBody: (v) => `تم تحديث Quran-Board إلى الإصدار ${v}.`,
    autoUpdateLabel: 'تحديث تلقائي عند الاتصال',
    notifSoundLabel: 'صوت الإشعارات',
    soundOff: 'إيقاف',
    soundSoftChime: 'رنين ناعم',
    soundCrystalBell: 'جرس بلوري',
    soundWarmWood: 'خشب دافئ',
    soundCustom: 'مخصص',
    uploadLabel: 'رفع'
  },
  es: {
    versionAvailable: (v) => `La versión ${v} está disponible.`,
    updatedTitle: 'Aplicación actualizada',
    updatedBody: (v) => `Quran-Board se ha actualizado a la versión ${v}.`,
    autoUpdateLabel: 'Actualizar auto en línea',
    notifSoundLabel: 'Sonido de notificación',
    soundOff: 'No',
    soundSoftChime: 'Campana suave',
    soundCrystalBell: 'Cristal',
    soundWarmWood: 'Madera cálida',
    soundCustom: 'Personalizado',
    uploadLabel: 'Subir'
  },
  pt: {
    versionAvailable: (v) => `A versão ${v} está disponível.`,
    updatedTitle: 'Aplicativo atualizado',
    updatedBody: (v) => `Quran-Board foi atualizado para a versão ${v}.`,
    autoUpdateLabel: 'Atualizar auto online',
    notifSoundLabel: 'Som de notificação',
    soundOff: 'Não',
    soundSoftChime: 'Carrilhão suave',
    soundCrystalBell: 'Sino cristal',
    soundWarmWood: 'Madeira suave',
    soundCustom: 'Personalizado',
    uploadLabel: 'Enviar'
  },
  de: {
    versionAvailable: (v) => `Version ${v} ist verfügbar.`,
    updatedTitle: 'App aktualisiert',
    updatedBody: (v) => `Quran-Board wurde auf Version ${v} aktualisiert.`,
    autoUpdateLabel: 'Auto-Update bei Internet',
    notifSoundLabel: 'Benachrichtigungston',
    soundOff: 'Aus',
    soundSoftChime: 'Sanfter Klang',
    soundCrystalBell: 'Kristallglocke',
    soundWarmWood: 'Warmes Holz',
    soundCustom: 'Eigenes',
    uploadLabel: 'Laden'
  },
  ru: {
    versionAvailable: (v) => `Доступна версия ${v}.`,
    updatedTitle: 'Приложение обновлено',
    updatedBody: (v) => `Quran-Board обновлён до версии ${v}.`,
    autoUpdateLabel: 'Автообновление в сети',
    notifSoundLabel: 'Звук уведомлений',
    soundOff: 'Выкл',
    soundSoftChime: 'Мягкий звон',
    soundCrystalBell: 'Хрусталь',
    soundWarmWood: 'Тёплое дерево',
    soundCustom: 'Свой',
    uploadLabel: 'Файл'
  },
  zh: {
    versionAvailable: (v) => `版本 ${v} 已可用。`,
    updatedTitle: '应用已更新',
    updatedBody: (v) => `Quran-Board 已更新至版本 ${v}。`,
    autoUpdateLabel: '联网自动更新',
    notifSoundLabel: '通知提示音',
    soundOff: '关闭',
    soundSoftChime: '柔和风铃',
    soundCrystalBell: '水晶铃声',
    soundWarmWood: '温润木琴',
    soundCustom: '自定义',
    uploadLabel: '上传'
  },
  hi: {
    versionAvailable: (v) => `संस्करण ${v} उपलब्ध है।`,
    updatedTitle: 'ऐप अपडेट हो गया',
    updatedBody: (v) => `Quran-Board को संस्करण ${v} पर अपडेट कर दिया गया है।`,
    autoUpdateLabel: 'ऑनलाइन होने पर स्वतः अपडेट',
    notifSoundLabel: 'सूचना ध्वनि',
    soundOff: 'बंद',
    soundSoftChime: 'सॉफ्ट चाइम',
    soundCrystalBell: 'क्रिस्टल बेल',
    soundWarmWood: 'वॉर्म वुड',
    soundCustom: 'कस्टम',
    uploadLabel: 'अपलोड'
  },
  ur: {
    versionAvailable: (v) => `ورژن ${v} دستیاب ہے۔`,
    updatedTitle: 'ایپ اپڈیٹ ہو گئی',
    updatedBody: (v) => `Quran-Board کو ورژن ${v} پر اپڈیٹ کر دیا گیا ہے۔`,
    autoUpdateLabel: 'آن لائن خودکار اپڈیٹ',
    notifSoundLabel: 'اطلاع کی آواز',
    soundOff: 'بند',
    soundSoftChime: 'نرم گھنٹی',
    soundCrystalBell: 'کرسٹل بیل',
    soundWarmWood: 'وارم ووڈ',
    soundCustom: 'اپنی آواز',
    uploadLabel: 'اپ لوڈ'
  },
  bn: {
    versionAvailable: (v) => `সংস্করণ ${v} উপলব্ধ।`,
    updatedTitle: 'অ্যাপ আপডেট হয়েছে',
    updatedBody: (v) => `Quran-Board সংস্করণ ${v}-এ আপডেট করা হয়েছে।`,
    autoUpdateLabel: 'অনলাইনে স্বয়ংক্রিয় আপডেট',
    notifSoundLabel: 'নোটিফিকেশন শব্দ',
    soundOff: 'বন্ধ',
    soundSoftChime: 'সফট চাইম',
    soundCrystalBell: 'ক্রিস্টাল বেল',
    soundWarmWood: 'ওয়ার্ম উড',
    soundCustom: 'কাস্টম',
    uploadLabel: 'আপলোড'
  },
  id: {
    versionAvailable: (v) => `Versi ${v} tersedia.`,
    updatedTitle: 'Aplikasi Diperbarui',
    updatedBody: (v) => `Quran-Board telah diperbarui ke versi ${v}.`,
    autoUpdateLabel: 'Perbarui otomatis saat online',
    notifSoundLabel: 'Suara Notifikasi',
    soundOff: 'Mati',
    soundSoftChime: 'Lonceng Lembut',
    soundCrystalBell: 'Bel Kristal',
    soundWarmWood: 'Kayu Hangat',
    soundCustom: 'Kustom',
    uploadLabel: 'Unggah'
  },
  ja: {
    versionAvailable: (v) => `バージョン ${v} が利用可能です。`,
    updatedTitle: 'アプリを更新しました',
    updatedBody: (v) => `Quran-Board はバージョン ${v} に更新されました。`,
    autoUpdateLabel: 'オンライン時に自動更新',
    notifSoundLabel: '通知サウンド',
    soundOff: 'オフ',
    soundSoftChime: 'ソフトチャイム',
    soundCrystalBell: 'クリスタルベル',
    soundWarmWood: 'ウォームウッド',
    soundCustom: 'カスタム',
    uploadLabel: '選択'
  }
};

export function getUpdateSoundFeedCopy(lang: LangCode): UpdateSoundFeedCopy {
  return UPDATE_SOUND_FEED_COPY[lang] ?? UPDATE_SOUND_FEED_COPY.en;
}

export interface OsNotifCopy {
  osNotificationsLabel: string;
}

const OS_NOTIF_COPY: Record<LangCode, OsNotifCopy> = {
  en: { osNotificationsLabel: 'System & Browser Alerts' },
  fr: { osNotificationsLabel: 'Alertes système / navigateur' },
  ar: { osNotificationsLabel: 'إشعارات النظام والمتصفح' },
  es: { osNotificationsLabel: 'Alertas del sistema / navegador' },
  pt: { osNotificationsLabel: 'Alertas do sistema / navegador' },
  de: { osNotificationsLabel: 'System- & Browser-Hinweise' },
  ru: { osNotificationsLabel: 'Системные уведомления' },
  zh: { osNotificationsLabel: '系统与浏览器通知' },
  hi: { osNotificationsLabel: 'सिस्टम और ब्राउज़र सूचनाएँ' },
  ur: { osNotificationsLabel: 'سسٹم اور براؤزر اطلاعات' },
  bn: { osNotificationsLabel: 'সিস্টেম ও ব্রাউজার অ্যালার্ট' },
  id: { osNotificationsLabel: 'Notifikasi Sistem & Browser' },
  ja: { osNotificationsLabel: 'システム・ブラウザ通知' }
};

export function getOsNotifCopy(lang: LangCode): OsNotifCopy {
  return OS_NOTIF_COPY[lang] ?? OS_NOTIF_COPY.en;
}
