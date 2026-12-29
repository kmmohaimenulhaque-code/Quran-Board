import type { LangCode } from './i18n';

export interface TafsirUiCopy {
  tabMeaning: string;
  tabTafsir: string;
  booksHeading: string;
  shanHeading: string;
  shanSub: string;
  goldBadge: string;
  backToBooks: string;
  readMore: string;
  showLess: string;
  bookmark: string;
  bookmarked: string;
  offlineBadge: string;
  onlineOnlyBadge: string;
  downloadSurah: string;
  downloadBook: string;
  downloading: string;
  removePack: string;
  surahSaved: string;
  fullBookSaved: string;
  loading: string;
  offlineEmpty: string;
  noReport: string;
  knownGap: string;
  shanPending: string;
  licenseNonCommercial: string;
  onlineOnlyNote: string;
  gradingLabel: string;
  sourceLabel: string;
  resyncNote: string;
}

export const TAFSIR_UI_COPY: Record<LangCode, TafsirUiCopy> = {
  en: {
    tabMeaning: 'Meaning',
    tabTafsir: 'Tafsir',
    booksHeading: 'Tafsir Books',
    shanHeading: 'Shan-e-Nuzul',
    shanSub: 'Context of revelation (Al-Wahidi)',
    goldBadge: 'Gold',
    backToBooks: 'Books',
    readMore: 'Read more',
    showLess: 'Show less',
    bookmark: 'Save',
    bookmarked: 'Saved',
    offlineBadge: 'Offline',
    onlineOnlyBadge: 'Online',
    downloadSurah: 'Save Surah',
    downloadBook: 'Save Book',
    downloading: 'Saving…',
    removePack: 'Remove',
    surahSaved: 'Surah saved offline',
    fullBookSaved: 'Full book saved',
    loading: 'Loading Tafsir…',
    offlineEmpty: 'Offline · Connect once or download pack to read',
    noReport: 'No specific report recorded for this ayah.',
    knownGap: 'Not available in both the Arabic and English Al-Wahidi datasets.',
    shanPending: 'Dataset connection pending. No report fabricated.',
    licenseNonCommercial: 'Non-commercial use only',
    onlineOnlyNote: 'Online only until download permission is granted',
    gradingLabel: 'Grade',
    sourceLabel: 'Source',
    resyncNote: 'Auto-syncs every 7 days when online'
  },
  bn: {
    tabMeaning: 'অর্থ',
    tabTafsir: 'তাফসীর',
    booksHeading: 'তাফসীর গ্রন্থসমূহ',
    shanHeading: 'শানে নুযূল',
    shanSub: 'নাযিলের প্রেক্ষাপট (আল-ওয়াহিদী)',
    goldBadge: 'প্রধান',
    backToBooks: 'তালিকা',
    readMore: 'আরও পড়ুন',
    showLess: 'সংক্ষিপ্ত করুন',
    bookmark: 'সংরক্ষণ',
    bookmarked: 'সংরক্ষিত',
    offlineBadge: 'অফলাইন',
    onlineOnlyBadge: 'অনলাইন',
    downloadSurah: 'সূরা সংরক্ষণ',
    downloadBook: 'সম্পূর্ণ বই',
    downloading: 'সংরক্ষণ হচ্ছে…',
    removePack: 'মুছুন',
    surahSaved: 'সূরা অফলাইনে সংরক্ষিত',
    fullBookSaved: 'সম্পূর্ণ বই সংরক্ষিত',
    loading: 'তাফসীর লোড হচ্ছে…',
    offlineEmpty: 'অফলাইন · পড়তে একবার সংযুক্ত হন বা প্যাক ডাউনলোড করুন',
    noReport: 'এই আয়াতের জন্য নির্দিষ্ট কোনো বর্ণনা পাওয়া যায়নি।',
    knownGap: 'আরবি ও ইংরেজি আল-ওয়াহিদী উভয় ডেটাসেটেই এই আয়াতটি অনুপস্থিত।',
    shanPending: 'ডেটাসেট সংযোগ বাকি। কোনো বর্ণনা বানানো হয়নি।',
    licenseNonCommercial: 'শুধুমাত্র অবাণিজ্যিক ব্যবহারের জন্য',
    onlineOnlyNote: 'অনুমতি না পাওয়া পর্যন্ত শুধুমাত্র অনলাইনে পড়া যাবে',
    gradingLabel: 'মান',
    sourceLabel: 'সূত্র',
    resyncNote: 'অনলাইনে প্রতি ৭ দিনে স্বয়ংক্রিয় সিঙ্ক হয়'
  },
  ar: {
    tabMeaning: 'المعنى',
    tabTafsir: 'التفسير',
    booksHeading: 'كتب التفسير',
    shanHeading: 'أسباب النزول',
    shanSub: 'سياق النزول (الواحدي)',
    goldBadge: 'معتمد',
    backToBooks: 'الكتب',
    readMore: 'اقرأ المزيد',
    showLess: 'إظهار أقل',
    bookmark: 'حفظ',
    bookmarked: 'محفوظ',
    offlineBadge: 'أوفلاين',
    onlineOnlyBadge: 'متصل',
    downloadSurah: 'حفظ السورة',
    downloadBook: 'حفظ الكتاب',
    downloading: 'جارٍ الحفظ…',
    removePack: 'حذف',
    surahSaved: 'تم حفظ السورة',
    fullBookSaved: 'تم حفظ الكتاب',
    loading: 'جارٍ تحميل التفسير…',
    offlineEmpty: 'دون إنترنت · اتصل مرة أو نزّل الحزمة للقراءة',
    noReport: 'لم يرد سبب نزول خاص لهذه الآية.',
    knownGap: 'هذه الآية غير متوفرة في نسختَي الواحدي العربية والإنجليزية.',
    shanPending: 'بانتظار ربط البيانات. لا يتم اختلاق أي رواية.',
    licenseNonCommercial: 'للاستخدام غير التجاري فقط',
    onlineOnlyNote: 'متاح عبر الإنترنت فقط حتى يتوفر إذن التحميل',
    gradingLabel: 'الدرجة',
    sourceLabel: 'المصدر',
    resyncNote: 'يتزامن تلقائياً كل ٧ أيام عند الاتصال'
  },
  ur: {
    tabMeaning: 'معنی',
    tabTafsir: 'تفسیر',
    booksHeading: 'تفسیر کی کتب',
    shanHeading: 'شانِ نزول',
    shanSub: 'پسِ منظرِ نزول (الواحدی)',
    goldBadge: 'ممتاز',
    backToBooks: 'فہرست',
    readMore: 'مزید پڑھیں',
    showLess: 'مختصر کریں',
    bookmark: 'محفوظ',
    bookmarked: 'محفوظ شدہ',
    offlineBadge: 'آف لائن',
    onlineOnlyBadge: 'آن لائن',
    downloadSurah: 'سورت محفوظ',
    downloadBook: 'مکمل کتاب',
    downloading: 'محفوظ ہو رہا ہے…',
    removePack: 'ہٹائیں',
    surahSaved: 'سورت آف لائن محفوظ',
    fullBookSaved: 'مکمل کتاب محفوظ',
    loading: 'تفسیر لوڈ ہو رہی ہے…',
    offlineEmpty: 'آف لائن · پڑھنے کے لیے آن لائن ہوں یا پیک ڈاؤن لوڈ کریں',
    noReport: 'اس آیت کے لیے کوئی مخصوص روایت درج نہیں۔',
    knownGap: 'یہ آیت عربی اور انگریزی دونوں الواحِدی ڈیٹا سیٹس میں موجود نہیں۔',
    shanPending: 'ڈیٹا سیٹ کا ربط باقی ہے۔ کوئی روایت گھڑی نہیں گئی۔',
    licenseNonCommercial: 'صرف غیر تجارتی استعمال کے لیے',
    onlineOnlyNote: 'اجازت ملنے تک صرف آن لائن دستیاب',
    gradingLabel: 'درجہ',
    sourceLabel: 'ماخذ',
    resyncNote: 'آن لائن ہونے پر ہر ۷ دن بعد خودکار مطابقت پذیری'
  },
  fr: {
    tabMeaning: 'Sens',
    tabTafsir: 'Tafsir',
    booksHeading: 'Livres de Tafsir',
    shanHeading: 'Shan-e-Nuzul',
    shanSub: 'Contexte de révélation (Al-Wahidi)',
    goldBadge: 'Réf.',
    backToBooks: 'Livres',
    readMore: 'Lire la suite',
    showLess: 'Réduire',
    bookmark: 'Sauver',
    bookmarked: 'Sauvé',
    offlineBadge: 'Hors ligne',
    onlineOnlyBadge: 'En ligne',
    downloadSurah: 'Sauver sourate',
    downloadBook: 'Sauver livre',
    downloading: 'Téléchargement…',
    removePack: 'Retirer',
    surahSaved: 'Sourate enregistrée',
    fullBookSaved: 'Livre enregistré',
    loading: 'Chargement du Tafsir…',
    offlineEmpty: 'Hors ligne · Connectez-vous ou téléchargez le pack',
    noReport: 'Aucun récit spécifique rapporté pour ce verset.',
    knownGap: 'Absent des éditions arabe et anglaise d’Al-Wahidi.',
    shanPending: 'Connexion des données en attente.',
    licenseNonCommercial: 'Usage non commercial uniquement',
    onlineOnlyNote: 'En ligne uniquement jusqu’à autorisation de téléchargement',
    gradingLabel: 'Degré',
    sourceLabel: 'Source',
    resyncNote: 'Sync auto tous les 7 jours en ligne'
  },
  es: {
    tabMeaning: 'Significado',
    tabTafsir: 'Tafsir',
    booksHeading: 'Libros de Tafsir',
    shanHeading: 'Shan-e-Nuzul',
    shanSub: 'Contexto de revelación (Al-Wahidi)',
    goldBadge: 'Ref.',
    backToBooks: 'Libros',
    readMore: 'Leer más',
    showLess: 'Ver menos',
    bookmark: 'Guardar',
    bookmarked: 'Guardado',
    offlineBadge: 'Offline',
    onlineOnlyBadge: 'En línea',
    downloadSurah: 'Guardar sura',
    downloadBook: 'Guardar libro',
    downloading: 'Guardando…',
    removePack: 'Eliminar',
    surahSaved: 'Sura guardada',
    fullBookSaved: 'Libro guardado',
    loading: 'Cargando Tafsir…',
    offlineEmpty: 'Sin conexión · Conéctese o descargue el paquete',
    noReport: 'No hay reporte específico registrado para esta aleya.',
    knownGap: 'No disponible en los conjuntos árabe e inglés de Al-Wahidi.',
    shanPending: 'Conexión de datos pendiente.',
    licenseNonCommercial: 'Solo uso no comercial',
    onlineOnlyNote: 'Solo en línea hasta obtener permiso de descarga',
    gradingLabel: 'Grado',
    sourceLabel: 'Fuente',
    resyncNote: 'Se sincroniza cada 7 días en línea'
  },
  pt: {
    tabMeaning: 'Significado',
    tabTafsir: 'Tafsir',
    booksHeading: 'Livros de Tafsir',
    shanHeading: 'Shan-e-Nuzul',
    shanSub: 'Contexto de revelação (Al-Wahidi)',
    goldBadge: 'Ref.',
    backToBooks: 'Livros',
    readMore: 'Ler mais',
    showLess: 'Mostrar menos',
    bookmark: 'Salvar',
    bookmarked: 'Salvo',
    offlineBadge: 'Offline',
    onlineOnlyBadge: 'Online',
    downloadSurah: 'Salvar surata',
    downloadBook: 'Salvar livro',
    downloading: 'Salvando…',
    removePack: 'Remover',
    surahSaved: 'Surata salva',
    fullBookSaved: 'Livro salvo',
    loading: 'Carregando Tafsir…',
    offlineEmpty: 'Offline · Conecte-se ou baixe o pacote',
    noReport: 'Nenhum relato específico registrado para este versículo.',
    knownGap: 'Ausente nas edições árabe e inglesa de Al-Wahidi.',
    shanPending: 'Conexão de dados pendente.',
    licenseNonCommercial: 'Apenas uso não comercial',
    onlineOnlyNote: 'Apenas online até permissão de download',
    gradingLabel: 'Grau',
    sourceLabel: 'Fonte',
    resyncNote: 'Sincroniza a cada 7 dias online'
  },
  de: {
    tabMeaning: 'Bedeutung',
    tabTafsir: 'Tafsir',
    booksHeading: 'Tafsir-Bücher',
    shanHeading: 'Shan-e-Nuzul',
    shanSub: 'Offenbarungsanlass (Al-Wahidi)',
    goldBadge: 'Ref.',
    backToBooks: 'Bücher',
    readMore: 'Mehr lesen',
    showLess: 'Weniger',
    bookmark: 'Merken',
    bookmarked: 'Gemerkt',
    offlineBadge: 'Offline',
    onlineOnlyBadge: 'Online',
    downloadSurah: 'Sure speichern',
    downloadBook: 'Buch speichern',
    downloading: 'Speichern…',
    removePack: 'Entfernen',
    surahSaved: 'Sure gespeichert',
    fullBookSaved: 'Buch gespeichert',
    loading: 'Tafsir wird geladen…',
    offlineEmpty: 'Offline · Einmal verbinden oder Paket laden',
    noReport: 'Kein spezifischer Bericht für diese Ayah überliefert.',
    knownGap: 'Weder in der arabischen noch in der englischen Al-Wahidi-Ausgabe vorhanden.',
    shanPending: 'Datenbankanbindung ausstehend.',
    licenseNonCommercial: 'Nur nicht-kommerzielle Nutzung',
    onlineOnlyNote: 'Nur online bis Download-Erlaubnis vorliegt',
    gradingLabel: 'Stufe',
    sourceLabel: 'Quelle',
    resyncNote: 'Synchronisiert alle 7 Tage online'
  },
  ru: {
    tabMeaning: 'Смысл',
    tabTafsir: 'Тафсир',
    booksHeading: 'Книги тафсира',
    shanHeading: 'Шан-е-Нузуль',
    shanSub: 'Причина ниспослания (аль-Вахиди)',
    goldBadge: 'Осн.',
    backToBooks: 'Книги',
    readMore: 'Читать далее',
    showLess: 'Свернуть',
    bookmark: 'Сохранить',
    bookmarked: 'Сохранено',
    offlineBadge: 'Офлайн',
    onlineOnlyBadge: 'Онлайн',
    downloadSurah: 'Скачать суру',
    downloadBook: 'Всю книгу',
    downloading: 'Загрузка…',
    removePack: 'Удалить',
    surahSaved: 'Сура сохранена',
    fullBookSaved: 'Книга сохранена',
    loading: 'Загрузка тафсира…',
    offlineEmpty: 'Офлайн · Подключитесь или скачайте пакет',
    noReport: 'Для этого аята не зафиксировано отдельного сообщения.',
    knownGap: 'Отсутствует в арабской и английской базах аль-Вахиди.',
    shanPending: 'Ожидается подключение данных.',
    licenseNonCommercial: 'Только для некоммерческого использования',
    onlineOnlyNote: 'Только онлайн до получения разрешения на загрузку',
    gradingLabel: 'Оценка',
    sourceLabel: 'Источник',
    resyncNote: 'Автосинхронизация раз в 7 дней онлайн'
  },
  zh: {
    tabMeaning: '词义',
    tabTafsir: '经注',
    booksHeading: '经注书籍',
    shanHeading: '降示背景',
    shanSub: '启示背景（瓦希迪）',
    goldBadge: '精选',
    backToBooks: '书目',
    readMore: '展开全文',
    showLess: '收起',
    bookmark: '收藏',
    bookmarked: '已收藏',
    offlineBadge: '离线',
    onlineOnlyBadge: '在线',
    downloadSurah: '保存本章',
    downloadBook: '保存全书',
    downloading: '保存中…',
    removePack: '移除',
    surahSaved: '本章已离线保存',
    fullBookSaved: '全书已保存',
    loading: '正在加载经注…',
    offlineEmpty: '离线 · 请联网或下载离线包阅读',
    noReport: '此节经文无特定降示背景记载。',
    knownGap: '阿拉伯语和英语版瓦希迪数据集中均无此节。',
    shanPending: '数据集待接入，绝不编造内容。',
    licenseNonCommercial: '仅限非商业用途',
    onlineOnlyNote: '获得下载许可前仅支持在线阅读',
    gradingLabel: '等级',
    sourceLabel: '来源',
    resyncNote: '联网时每 7 天自动同步'
  },
  hi: {
    tabMeaning: 'अर्थ',
    tabTafsir: 'तफ़सीर',
    booksHeading: 'तफ़सीर की किताबें',
    shanHeading: 'शान-ए-नुज़ूल',
    shanSub: 'नुज़ूल का संदर्भ (अल-वाहिदी)',
    goldBadge: 'प्रमुख',
    backToBooks: 'किताबें',
    readMore: 'और पढ़ें',
    showLess: 'कम दिखाएं',
    bookmark: 'सहेजें',
    bookmarked: 'सहेजा गया',
    offlineBadge: 'ऑफ़लाइन',
    onlineOnlyBadge: 'ऑनलाइन',
    downloadSurah: 'सूरह सहेजें',
    downloadBook: 'पूरी किताब',
    downloading: 'सहेजा जा रहा…',
    removePack: 'हटाएं',
    surahSaved: 'सूरह ऑफ़लाइन सहेजी गई',
    fullBookSaved: 'पूरी किताब सहेजी गई',
    loading: 'तफ़सीर लोड हो रही…',
    offlineEmpty: 'ऑफ़लाइन · पढ़ने के लिए कनेक्ट करें या पैक डाउनलोड करें',
    noReport: 'इस आयत के लिए कोई विशेष वर्णन दर्ज नहीं है।',
    knownGap: 'अरबी और अंग्रेज़ी दोनों अल-वाहिदी डेटासेट में यह आयत उपलब्ध नहीं है।',
    shanPending: 'डेटासेट जुड़ना शेष है।',
    licenseNonCommercial: 'केवल गैर-व्यावसायिक उपयोग के लिए',
    onlineOnlyNote: 'डाउनलोड अनुमति मिलने तक केवल ऑनलाइन उपलब्ध',
    gradingLabel: 'दर्जा',
    sourceLabel: 'स्रोत',
    resyncNote: 'ऑनलाइन होने पर हर 7 दिन में सिंक'
  },
  id: {
    tabMeaning: 'Arti',
    tabTafsir: 'Tafsir',
    booksHeading: 'Kitab Tafsir',
    shanHeading: 'Asbabun Nuzul',
    shanSub: 'Sebab turun ayat (Al-Wahidi)',
    goldBadge: 'Utama',
    backToBooks: 'Kitab',
    readMore: 'Baca selengkapnya',
    showLess: 'Ringkas',
    bookmark: 'Simpan',
    bookmarked: 'Tersimpan',
    offlineBadge: 'Offline',
    onlineOnlyBadge: 'Online',
    downloadSurah: 'Simpan Surah',
    downloadBook: 'Simpan Kitab',
    downloading: 'Menyimpan…',
    removePack: 'Hapus',
    surahSaved: 'Surah tersimpan offline',
    fullBookSaved: 'Seluruh kitab tersimpan',
    loading: 'Memuat Tafsir…',
    offlineEmpty: 'Offline · Sambungkan internet atau unduh paket',
    noReport: 'Tidak ada riwayat khusus yang tercatat untuk ayat ini.',
    knownGap: 'Tidak tersedia di dataset Al-Wahidi bahasa Arab maupun Inggris.',
    shanPending: 'Koneksi dataset masih menunggu.',
    licenseNonCommercial: 'Hanya untuk penggunaan non-komersial',
    onlineOnlyNote: 'Hanya online hingga izin unduh diberikan',
    gradingLabel: 'Derajat',
    sourceLabel: 'Sumber',
    resyncNote: 'Sinkronisasi otomatis tiap 7 hari saat online'
  },
  ja: {
    tabMeaning: '意味',
    tabTafsir: 'タフシール',
    booksHeading: 'タフシール一覧',
    shanHeading: '啓示の背景',
    shanSub: '啓示の契機（アル・ワーヒディー）',
    goldBadge: '定番',
    backToBooks: '一覧',
    readMore: '続きを読む',
    showLess: '閉じる',
    bookmark: '保存',
    bookmarked: '保存済み',
    offlineBadge: 'オフライン',
    onlineOnlyBadge: 'オンライン',
    downloadSurah: '章を保存',
    downloadBook: '全書を保存',
    downloading: '保存中…',
    removePack: '削除',
    surahSaved: '章をオフライン保存しました',
    fullBookSaved: '全書を保存しました',
    loading: 'タフシール読込中…',
    offlineEmpty: 'オフライン · 接続するかパックを保存してください',
    noReport: 'この節に関する特定の伝承は記録されていません。',
    knownGap: 'アラビア語版・英語版ワーヒディーの両データセットに未収録です。',
    shanPending: 'データ接続待ちです。',
    licenseNonCommercial: '非商用利用のみ',
    onlineOnlyNote: 'ダウンロード許可が下りるまでオンライン専用',
    gradingLabel: '評価',
    sourceLabel: '出典',
    resyncNote: 'オンライン時に7日ごとに自動同期'
  }
};

export function getTafsirUiCopy(lang: LangCode): TafsirUiCopy {
  return TAFSIR_UI_COPY[lang] ?? TAFSIR_UI_COPY.en;
}

const BOOK_TITLES_I18N: Record<string, Partial<Record<LangCode, string>>> = {
  'maarif-ul-quran': {
    en: "Ma'arif al-Qur'an",
    bn: 'মাআরিফুল কুরআন',
    ar: 'معارف القرآن',
    ur: 'معارف القرآن',
    hi: 'मआरिफ़ुल क़ुरआन',
    fr: "Ma'arif al-Qur'an",
    es: "Ma'arif al-Qur'an",
    pt: "Ma'arif al-Qur'an",
    de: "Ma'arif al-Qur'an",
    ru: 'Маариф аль-Коран',
    zh: '《古兰经知识》',
    id: "Ma'arif al-Qur'an",
    ja: 'マアーリフル・クルアーン'
  },
  'ibn-kathir': {
    en: 'Tafsir Ibn Kathir',
    bn: 'তাফসীর ইবনে কাসীর',
    ar: 'تفسير ابن كثير',
    ur: 'تفسیر ابن کثیر',
    hi: 'तफ़सीर इब्न कसीर',
    fr: 'Tafsir Ibn Kathir',
    es: 'Tafsir Ibn Kathir',
    pt: 'Tafsir Ibn Kathir',
    de: 'Tafsir Ibn Kathir',
    ru: 'Тафсир Ибн Касира',
    zh: '伊本·凯西尔经注',
    id: 'Tafsir Ibnu Katsir',
    ja: 'タフシール・イブン・カスィール'
  },
  'al-jalalayn': {
    en: 'Tafsir al-Jalalayn',
    bn: 'তাফসীরুল জালালাইন',
    ar: 'تفسير الجلالين',
    ur: 'تفسیر الجلالین',
    hi: 'तफ़सीर अल-जलालैन',
    fr: 'Tafsir al-Jalalayn',
    es: 'Tafsir al-Jalalayn',
    pt: 'Tafsir al-Jalalayn',
    de: 'Tafsir al-Jalalayn',
    ru: 'Тафсир аль-Джалалайн',
    zh: '哲拉莱因经注',
    id: 'Tafsir Jalalain',
    ja: 'タフシール・アル＝ジャラーライン'
  },
  'al-muyassar': {
    en: 'Tafsir al-Muyassar',
    bn: 'তাফসীরুল মুয়াসসার',
    ar: 'التفسير الميسر',
    ur: 'التفسیر المیسر',
    hi: 'तफ़सीर अल-मुयस्सर',
    ru: 'Тафсир аль-Муяссар',
    zh: '简明经注',
    id: 'Tafsir al-Muyassar',
    ja: 'タフシール・アル＝ムヤッサル'
  },
  'al-tabari': {
    en: 'Tafsir al-Tabari',
    bn: 'তাফসীর আত-তাবারী',
    ar: 'تفسير الطبري',
    ur: 'تفسیر الطبری',
    hi: 'तफ़सीर अत-तबरी',
    ru: 'Тафсир ат-Табари',
    zh: '塔巴里经注',
    id: 'Tafsir ath-Thabari',
    ja: 'タフシール・アッ＝タバリー'
  },
  'al-qurtubi': {
    en: 'Tafsir al-Qurtubi',
    bn: 'তাফসীর আল-কুরতুবী',
    ar: 'تفسير القرطبي',
    ur: 'تفسیر القرطبی',
    hi: 'तफ़सीर अल-क़ुर्तुबी',
    ru: 'Тафсир аль-Куртуби',
    zh: '古尔图比经注',
    id: 'Tafsir al-Qurtubi',
    ja: 'タフシール・アル＝クルトゥビー'
  },
  'as-sadi': {
    en: "Tafsir as-Sa'di",
    bn: 'তাফসীর আস-সাদী',
    ar: 'تفسير السعدي',
    ur: 'تفسیر السعدی',
    hi: 'तफ़सीर अस-सादी',
    ru: 'Тафсир ас-Саади',
    zh: '萨迪经注',
    id: "Tafsir as-Sa'di",
    ja: 'タフシール・アッ＝サアディー'
  },
  'al-baghawi': {
    en: 'Tafsir al-Baghawi',
    bn: 'তাফসীর আল-বাগাভী',
    ar: 'تفسير البغوي',
    ur: 'تفسیر البغوی',
    hi: 'तफ़सीर अल-बग़वी',
    ru: 'Тафсир аль-Багави',
    zh: '巴加维经注',
    id: 'Tafsir al-Baghawi',
    ja: 'タフシール・アル＝バガウィー'
  },
  'al-wasit': {
    en: 'Tafsir al-Wasit',
    bn: 'তাফসীর আল-ওয়াসীত',
    ar: 'التفسير الوسيط',
    ur: 'التفسیر الوسیط',
    hi: 'तफ़सीर अल-वसीत',
    ru: 'Тафсир аль-Васит',
    zh: '温和经注',
    id: 'Tafsir al-Wasit',
    ja: 'タフシール・アル＝ワシート'
  },
  'fathul-majid': {
    en: 'Tafsir Fathul Majid',
    bn: 'তাফসীর ফাতহুল মাজীদ',
    ar: 'تفسير فتح المجيد',
    ur: 'تفسیر فتح المجید',
    hi: 'तफ़सीर फ़तहुल मजीद',
    ru: 'Тафсир Фатхуль Маджид',
    zh: '法特胡勒·马吉德经注',
    id: 'Tafsir Fathul Majid',
    ja: 'タフシール・ファトフル・マジード'
  },
  'ahsanul-bayaan': {
    en: 'Tafsir Ahsanul Bayaan',
    bn: 'তাফসীর আহসানুল বায়ান',
    ar: 'تفسير أحسن البيان',
    ur: 'تفسیر احسن البیان',
    hi: 'तफ़सीर अहसनुल बयान',
    ru: 'Тафсир Ахсануль Баян',
    zh: '艾赫桑经注',
    id: 'Tafsir Ahsanul Bayan',
    ja: 'タフシール・アフサヌル・バヤーン'
  },
  'abu-bakr-zakaria': {
    en: 'Tafsir Abu Bakr Zakaria',
    bn: 'তাফসীর আবু বকর যাকারিয়া',
    ar: 'تفسير أبو بكر زكريا',
    ur: 'تفسیر ابو بکر زکریا',
    hi: 'तफ़सीर अबू बक्र ज़करिया',
    ru: 'Тафсир Абу Бакра Закарии',
    zh: '阿布·伯克尔·扎卡里亚经注',
    id: 'Tafsir Abu Bakr Zakaria',
    ja: 'タフシール・アブー・バクル・ザカリーヤー'
  },
  'fi-zilal-al-quran': {
    en: 'Fi Zilal al-Quran',
    bn: 'ফী যিলালিল কুরআন',
    ar: 'في ظلال القرآن',
    ur: 'فی ظلال القرآن',
    hi: 'फ़ी ज़िलालिल क़ुरआन',
    ru: 'Фи Зиляль аль-Коран',
    zh: '《古兰经荫影下》',
    id: 'Fi Zhilalil Quran',
    ja: 'フィー・ズィラーリル・クルアーン'
  },
  'bayan-ul-quran': {
    en: 'Bayan ul Quran',
    bn: 'বায়ানুল কুরআন',
    ar: 'بيان القرآن',
    ur: 'بیان القرآن',
    hi: 'बयानुल क़ुरआन',
    ru: 'Баянуль Коран',
    zh: '《古兰经阐释》',
    id: 'Bayanul Quran',
    ja: 'バヤーヌル・クルアーン'
  },
  rebar: {
    en: 'Rebar Kurdish Tafsir',
    bn: 'রেবার কুর্দি তাফসীর',
    ar: 'تفسير ريبر الكردي',
    ur: 'ریبر کردش تفسیر',
    hi: 'रेबर कुर्द तफ़सीर',
    ru: 'Курдский тафсир Ребар',
    zh: '雷巴尔库尔德语经注',
    id: 'Tafsir Kurdi Rebar',
    ja: 'レバー・クルド語タフシール'
  },
  'tazkirul-quran': {
    en: 'Tazkirul Quran',
    bn: 'তাযকিরুল কুরআন',
    ar: 'تذكير القرآن',
    ur: 'تذکیر القرآن',
    hi: 'तज़किरुल क़ुरआन',
    ru: 'Тазкируль Коран',
    zh: '《古兰经提醒》',
    id: 'Tazkirul Quran',
    ja: 'タズキールル・クルアーン'
  },
  'asbab-al-nuzul-al-wahidi': {
    en: 'Asbab al-Nuzul',
    bn: 'আসবাবুন নুযূল',
    ar: 'أسباب النزول',
    ur: 'اسباب النزول',
    hi: 'अस्बाबुन नुज़ूल',
    fr: 'Asbab al-Nuzul',
    es: 'Asbab al-Nuzul',
    pt: 'Asbab al-Nuzul',
    de: 'Asbab al-Nuzul',
    ru: 'Асбаб ан-Нузуль',
    zh: '降示背景',
    id: 'Asbabun Nuzul',
    ja: 'アスバーブ・アン＝ヌズール'
  }
};

const AUTHORS_I18N: Record<string, Partial<Record<LangCode, string>>> = {
  'maarif-ul-quran': {
    en: 'Mufti Muhammad Shafi',
    bn: 'মুফতি মুহাম্মদ শফী',
    ar: 'المفتي محمد شفيع',
    ur: 'مفتی محمد شفیع',
    hi: 'मुफ़्ती मुहम्मद शफ़ी',
    ru: 'Муфтий Мухаммад Шафи',
    zh: '穆夫提·穆罕默德·沙菲',
    id: 'Mufti Muhammad Syafi',
    ja: 'ムフティー・ムハンマド・シャフィー'
  },
  'ibn-kathir': {
    en: 'Hafiz Ibn Kathir',
    bn: 'হাফিয ইবনে কাসীর',
    ar: 'الحافظ ابن كثير',
    ur: 'حافظ ابن کثیر',
    hi: 'हाफ़िज़ इब्न कसीर',
    ru: 'Хафиз Ибн Касир',
    zh: '哈菲兹·伊本·凯西尔',
    id: 'Hafizh Ibnu Katsir',
    ja: 'ハーフィズ・イブン・カスィール'
  },
  'al-jalalayn': {
    en: 'Jalal al-Din al-Mahalli & al-Suyuti',
    bn: 'জালালুদ্দীন আল-মাহাল্লী ও আস-সুয়ূতী',
    ar: 'جلال الدين المحلي والسيوطي',
    ur: 'جلال الدین محلی و سیوطی',
    hi: 'जलालुद्दीन अल-महल्ली व अस-सुयूती',
    ru: 'Джалалуддин аль-Махалли и ас-Суюти',
    zh: '马哈利与苏尤提',
    id: 'Jalaluddin al-Mahalli & as-Suyuthi',
    ja: 'アル＝マハッリー & アッ＝スユーティー'
  },
  'al-muyassar': {
    en: 'King Fahd Quran Complex',
    bn: 'কিং ফাহাদ কুরআন কমপ্লেক্স',
    ar: 'مجمع الملك فهد لطباعة المصحف',
    ur: 'کنگ فہد قرآن کمپلیکس',
    hi: 'किंग फ़हद क़ुरआन कॉम्प्लेक्स',
    ru: 'Комплекс короля Фахда',
    id: 'Kompleks Percetakan Quran Raja Fahd'
  },
  'al-tabari': {
    en: 'Imam Ibn Jarir al-Tabari',
    bn: 'ইমাম ইবনে জারীর আত-তাবারী',
    ar: 'الإمام ابن جرير الطبري',
    ur: 'امام ابن جریر الطبری',
    hi: 'इमाम इब्न जरीर अत-तबरी',
    ru: 'Имам ат-Табари'
  },
  'al-qurtubi': {
    en: 'Imam al-Qurtubi',
    bn: 'ইমাম আল-কুরতুবী',
    ar: 'الإمام القرطبي',
    ur: 'امام القرطبی',
    hi: 'इमाम अल-क़ुर्तुबी',
    ru: 'Имам аль-Куртуби'
  },
  'as-sadi': {
    en: "Shaykh Abdur-Rahman as-Sa'di",
    bn: 'শায়খ আবদুর রহমান আস-সাদী',
    ar: 'الشيخ عبد الرحمن السعدي',
    ur: 'شیخ عبد الرحمن السعدی',
    hi: 'शैख़ अब्दुर रहमान अस-सादी',
    ru: 'Шейх ас-Саади'
  },
  'al-baghawi': {
    en: 'Imam al-Baghawi',
    bn: 'ইমাম আল-বাগাভী',
    ar: 'الإمام البغوي',
    ur: 'امام البغوی',
    hi: 'इमाम अल-बग़वी',
    ru: 'Имам аль-Багави'
  },
  'al-wasit': {
    en: 'Muhammad Sayyid Tantawi',
    bn: 'মুহাম্মদ সাইয়্যিদ তানতাভী',
    ar: 'محمد سيد طنطاوي',
    ur: 'محمد سید طنطاوی',
    hi: 'मुहम्मद सैय्यद तनतावी'
  },
  'fathul-majid': {
    en: 'Abdul Rahman bin Hasan',
    bn: 'আব্দুর রহমান ইবনে হাসান',
    ar: 'عبد الرحمن بن حسن',
    ur: 'عبد الرحمن بن حسن'
  },
  'ahsanul-bayaan': {
    en: 'Bayaan Foundation',
    bn: 'বায়ান ফাউন্ডেশন',
    ar: 'مؤسسة بيان',
    ur: 'بیان فاؤنڈیشن'
  },
  'abu-bakr-zakaria': {
    en: 'Dr. Abu Bakr Muhammad Zakaria',
    bn: 'ড. আবু বকর মুহাম্মদ যাকারিয়া',
    ar: 'د. أبو بكر محمد زكريا',
    ur: 'ڈاکٹر ابو بکر محمد زکریا'
  },
  'fi-zilal-al-quran': {
    en: 'Sayyid Qutb',
    bn: 'সাইয়্যিদ কুতুব',
    ar: 'سيد قطب',
    ur: 'سید قطب',
    hi: 'सैय्यद क़ुतुब'
  },
  'bayan-ul-quran': {
    en: 'Dr. Israr Ahmed',
    bn: 'ড. ইসরার আহমেদ',
    ar: 'د. إسرار أحمد',
    ur: 'ڈاکٹر اسرار احمد',
    hi: 'डॉ. इसरार अहमद'
  },
  rebar: {
    en: 'Rebar',
    bn: 'রেবার',
    ar: 'ريبر',
    ur: 'ریبر',
    hi: 'रेबर'
  },
  'tazkirul-quran': {
    en: 'Maulana Wahiduddin Khan',
    bn: 'মাওলানা ওয়াহিদুদ্দিন খান',
    ar: 'مولانا وحيد الدين خان',
    ur: 'مولانا وحید الدین خان',
    hi: 'मौलाना वहीदुद्दीन ख़ान'
  },
  'asbab-al-nuzul-al-wahidi': {
    en: 'Imam Ali ibn Ahmad al-Wahidi',
    bn: 'ইমাম আলী ইবনে আহমদ আল-ওয়াহিদী',
    ar: 'الإمام علي بن أحمد الواحدي',
    ur: 'امام علی بن احمد الواحدی',
    hi: 'इमाम अली इब्न अहमद अल-वाहिदी',
    ru: 'Имам аль-Вахиди',
    zh: '伊玛目瓦希迪',
    id: 'Imam Ali bin Ahmad al-Wahidi',
    ja: 'イマーム・アル＝ワーヒディー'
  }
};

const LANG_NAMES_I18N: Record<string, Partial<Record<LangCode, string>>> = {
  en: {
    en: 'English', bn: 'ইংরেজি', ar: 'الإنجليزية', ur: 'انگریزی', hi: 'अंग्रेज़ी',
    fr: 'Anglais', es: 'Inglés', pt: 'Inglês', de: 'Englisch', ru: 'Английский',
    zh: '英语', id: 'Inggris', ja: '英語'
  },
  ar: {
    en: 'Arabic', bn: 'আরবি', ar: 'العربية', ur: 'عربی', hi: 'अरबी',
    fr: 'Arabe', es: 'Árabe', pt: 'Árabe', de: 'Arabisch', ru: 'Арабский',
    zh: '阿拉伯语', id: 'Arab', ja: 'アラビア語'
  },
  ur: {
    en: 'Urdu', bn: 'উর্দু', ar: 'الأردية', ur: 'اردو', hi: 'उर्दू',
    fr: 'Ourdou', es: 'Urdu', pt: 'Urdu', de: 'Urdu', ru: 'Урду',
    zh: '乌尔都语', id: 'Urdu', ja: 'ウルドゥー語'
  },
  bn: {
    en: 'Bengali', bn: 'বাংলা', ar: 'البنغالية', ur: 'بنگالی', hi: 'बंगाली',
    fr: 'Bengali', es: 'Bengalí', pt: 'Bengali', de: 'Bengalisch', ru: 'Бенгальский',
    zh: '孟加拉语', id: 'Bengali', ja: 'ベンガル語'
  },
  ru: {
    en: 'Russian', bn: 'রুশ', ar: 'الروسية', ur: 'روسی', hi: 'रूसी',
    fr: 'Russe', es: 'Ruso', pt: 'Russo', de: 'Russisch', ru: 'Русский',
    zh: '俄语', id: 'Rusia', ja: 'ロシア語'
  },
  ku: {
    en: 'Kurdish', bn: 'কুর্দি', ar: 'الكردية', ur: 'کردی', hi: 'कुर्दिश',
    fr: 'Kurde', es: 'Kurdo', pt: 'Curdo', de: 'Kurdisch', ru: 'Курдский',
    zh: '库尔德语', id: 'Kurdi', ja: 'クルド語'
  },
  id: {
    en: 'Indonesian', bn: 'ইন্দোনেশীয়', ar: 'الإندونيسية', ur: 'انڈونیشیائی', hi: 'इंडोनेशियाई',
    fr: 'Indonésien', es: 'Indonesio', pt: 'Indonésio', de: 'Indonesisch', ru: 'Индонезийский',
    zh: '印尼语', id: 'Indonesia', ja: 'インドネシア語'
  },
  fr: {
    en: 'French', bn: 'ফরাসি', ar: 'الفرنسية', ur: 'فرانسیسی', hi: 'फ़्रेंच',
    fr: 'Français', es: 'Francés', pt: 'Francês', de: 'Französisch', ru: 'Французский',
    zh: '法语', id: 'Prancis', ja: 'フランス語'
  },
  es: {
    en: 'Spanish', bn: 'স্প্যানিশ', ar: 'الإسبانية', ur: 'ہسپانوی', hi: 'स्पेनिश',
    fr: 'Espagnol', es: 'Español', pt: 'Espanhol', de: 'Spanisch', ru: 'Испанский',
    zh: '西班牙语', id: 'Spanyol', ja: 'スペイン語'
  },
  pt: {
    en: 'Portuguese', bn: 'পর্তুগিজ', ar: 'البرتغالية', ur: 'پرتگالی', hi: 'पुर्तगाली',
    fr: 'Portugais', es: 'Portugués', pt: 'Português', de: 'Portugiesisch', ru: 'Португальский',
    zh: '葡萄牙语', id: 'Portugis', ja: 'ポルトガル語'
  },
  de: {
    en: 'German', bn: 'জার্মান', ar: 'الألمانية', ur: 'جرمن', hi: 'जर्मन',
    fr: 'Allemand', es: 'Alemán', pt: 'Alemão', de: 'Deutsch', ru: 'Немецкий',
    zh: '德语', id: 'Jerman', ja: 'ドイツ語'
  },
  hi: {
    en: 'Hindi', bn: 'হিন্দি', ar: 'الهندية', ur: 'ہندی', hi: 'हिन्दी',
    fr: 'Hindi', es: 'Hindi', pt: 'Hindi', de: 'Hindi', ru: 'Хинди',
    zh: '印地语', id: 'Hindi', ja: 'ヒンディー語'
  },
  zh: {
    en: 'Chinese', bn: 'চীনা', ar: 'الصينية', ur: 'چینی', hi: 'चीनी',
    fr: 'Chinois', es: 'Chino', pt: 'Chinês', de: 'Chinesisch', ru: 'Китайский',
    zh: '中文', id: 'Mandarin', ja: '中国語'
  },
  ja: {
    en: 'Japanese', bn: 'জাপানি', ar: 'اليابانية', ur: 'جاپانی', hi: 'जापानी',
    fr: 'Japonais', es: 'Japonés', pt: 'Japonês', de: 'Japanisch', ru: 'Японский',
    zh: '日语', id: 'Jepang', ja: '日本語'
  }
};

export function localizeTafsirBookTitle(bookSlug: string, fallbackTitle: string, lang: LangCode): string {
  return BOOK_TITLES_I18N[bookSlug]?.[lang] ?? fallbackTitle;
}

export function localizeTafsirAuthor(bookSlug: string, fallbackAuthor: string, lang: LangCode): string {
  return AUTHORS_I18N[bookSlug]?.[lang] ?? fallbackAuthor;
}

export function localizeTafsirLanguageName(langCode: string, fallbackName: string, uiLang: LangCode): string {
  const code = (langCode || '').toLowerCase().split('-')[0];
  return LANG_NAMES_I18N[code]?.[uiLang] ?? fallbackName;
}
