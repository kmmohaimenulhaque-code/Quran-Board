import type { LangCode } from './i18n';

export interface WordUiCopy {
  meaning: string;
  transliteration: string;
  grammar: string;
  hideGrammar: string;
  root: string;
  lemma: string;
  partOfSpeech: string;
  verbForm: string;
  segments: string;
  prefix: string;
  stem: string;
  suffix: string;
  loading: string;
  noMeaningOffline: string;
  englishGlossTag: string;
  holdMenuTitle: string;
  holdMenuSub: string;
}

export const WORD_UI_COPY: Record<LangCode, WordUiCopy> = {
  en: {
    meaning: 'Meaning',
    transliteration: 'Transliteration',
    grammar: 'Grammar & Forms',
    hideGrammar: 'Hide Grammar',
    root: 'Root',
    lemma: 'Lemma',
    partOfSpeech: 'Part of Speech',
    verbForm: 'Verb Form',
    segments: 'Word Structure',
    prefix: 'Prefix',
    stem: 'Stem',
    suffix: 'Suffix',
    loading: 'Loading meaning…',
    noMeaningOffline: 'Offline · Connect once to cache word meanings',
    englishGlossTag: 'EN',
    holdMenuTitle: 'Quick Actions',
    holdMenuSub: 'Hold an ayah anytime'
  },
  fr: {
    meaning: 'Sens',
    transliteration: 'Translittération',
    grammar: 'Grammaire & Formes',
    hideGrammar: 'Masquer la grammaire',
    root: 'Racine',
    lemma: 'Lemme',
    partOfSpeech: 'Nature',
    verbForm: 'Forme verbale',
    segments: 'Structure',
    prefix: 'Préfixe',
    stem: 'Radical',
    suffix: 'Suffixe',
    loading: 'Chargement…',
    noMeaningOffline: 'Hors ligne · Connectez-vous pour mettre en cache',
    englishGlossTag: 'EN',
    holdMenuTitle: 'Actions rapides',
    holdMenuSub: 'Maintenez une ayah'
  },
  ar: {
    meaning: 'المعنى',
    transliteration: 'النطق',
    grammar: 'الصرف والنحو',
    hideGrammar: 'إخفاء الصرف',
    root: 'الجذر',
    lemma: 'الأصل',
    partOfSpeech: 'نوع الكلمة',
    verbForm: 'الوزن',
    segments: 'بنية الكلمة',
    prefix: 'سابقة',
    stem: 'جذع',
    suffix: 'لاحقة',
    loading: 'جارٍ التحميل…',
    noMeaningOffline: 'دون إنترنت · اتصل لحفظ المعاني',
    englishGlossTag: 'EN',
    holdMenuTitle: 'إجراءات سريعة',
    holdMenuSub: 'اضغط مطولاً على أي آية'
  },
  es: {
    meaning: 'Significado',
    transliteration: 'Transliteración',
    grammar: 'Gramática y formas',
    hideGrammar: 'Ocultar gramática',
    root: 'Raíz',
    lemma: 'Lema',
    partOfSpeech: 'Categoría',
    verbForm: 'Forma verbal',
    segments: 'Estructura',
    prefix: 'Prefijo',
    stem: 'Raíz base',
    suffix: 'Sufijo',
    loading: 'Cargando…',
    noMeaningOffline: 'Sin conexión · Conéctate para guardar',
    englishGlossTag: 'EN',
    holdMenuTitle: 'Acciones rápidas',
    holdMenuSub: 'Mantén pulsada una aleya'
  },
  pt: {
    meaning: 'Significado',
    transliteration: 'Transliteração',
    grammar: 'Gramática e formas',
    hideGrammar: 'Ocultar gramática',
    root: 'Raiz',
    lemma: 'Lema',
    partOfSpeech: 'Classe',
    verbForm: 'Forma verbal',
    segments: 'Estrutura',
    prefix: 'Prefixo',
    stem: 'Radical',
    suffix: 'Sufixo',
    loading: 'Carregando…',
    noMeaningOffline: 'Offline · Conecte para salvar',
    englishGlossTag: 'EN',
    holdMenuTitle: 'Ações rápidas',
    holdMenuSub: 'Segure qualquer versículo'
  },
  de: {
    meaning: 'Bedeutung',
    transliteration: 'Umschrift',
    grammar: 'Grammatik & Formen',
    hideGrammar: 'Grammatik ausblenden',
    root: 'Wurzel',
    lemma: 'Lemma',
    partOfSpeech: 'Wortart',
    verbForm: 'Verbform',
    segments: 'Wortaufbau',
    prefix: 'Präfix',
    stem: 'Stamm',
    suffix: 'Suffix',
    loading: 'Wird geladen…',
    noMeaningOffline: 'Offline · Einmal online laden',
    englishGlossTag: 'EN',
    holdMenuTitle: 'Schnellaktionen',
    holdMenuSub: 'Vers gedrückt halten'
  },
  ru: {
    meaning: 'Значение',
    transliteration: 'Транслитерация',
    grammar: 'Грамматика и формы',
    hideGrammar: 'Скрыть грамматику',
    root: 'Корень',
    lemma: 'Лемма',
    partOfSpeech: 'Часть речи',
    verbForm: 'Порода глагола',
    segments: 'Состав слова',
    prefix: 'Префикс',
    stem: 'Основа',
    suffix: 'Суффикс',
    loading: 'Загрузка…',
    noMeaningOffline: 'Офлайн · Подключитесь для кэша',
    englishGlossTag: 'EN',
    holdMenuTitle: 'Быстрые действия',
    holdMenuSub: 'Удерживайте аят'
  },
  zh: {
    meaning: '词义',
    transliteration: '音译',
    grammar: '语法与词形',
    hideGrammar: '收起语法',
    root: '词根',
    lemma: '词元',
    partOfSpeech: '词性',
    verbForm: '动词形态',
    segments: '构词结构',
    prefix: '前缀',
    stem: '词干',
    suffix: '后缀',
    loading: '加载中…',
    noMeaningOffline: '离线 · 联网后缓存词义',
    englishGlossTag: 'EN',
    holdMenuTitle: '快捷操作',
    holdMenuSub: '长按任意经文'
  },
  hi: {
    meaning: 'अर्थ',
    transliteration: 'उच्चारण',
    grammar: 'व्याकरण और रूप',
    hideGrammar: 'व्याकरण छिपाएँ',
    root: 'धातु (Root)',
    lemma: 'मूल शब्द',
    partOfSpeech: 'शब्द-भेद',
    verbForm: 'क्रिया रूप',
    segments: 'शब्द संरचना',
    prefix: 'उपसर्ग',
    stem: 'मूल भाग',
    suffix: 'प्रत्यय',
    loading: 'लोड हो रहा है…',
    noMeaningOffline: 'ऑफ़लाइन · अर्थ सहेजने के लिए ऑनलाइन हों',
    englishGlossTag: 'EN',
    holdMenuTitle: 'त्वरित क्रियाएँ',
    holdMenuSub: 'आयत को दबाए रखें'
  },
  ur: {
    meaning: 'معنی',
    transliteration: 'تلفظ',
    grammar: 'صرف و نحو',
    hideGrammar: 'صرف و نحو چھپائیں',
    root: 'مادہ',
    lemma: 'اصل لفظ',
    partOfSpeech: 'قسمِ کلمہ',
    verbForm: 'باب',
    segments: 'لفظ کی ساخت',
    prefix: 'سابقہ',
    stem: 'جذر',
    suffix: 'لاحقہ',
    loading: 'لوڈ ہو رہا ہے…',
    noMeaningOffline: 'آف لائن · معنی محفوظ کرنے کے لیے آن لائن ہوں',
    englishGlossTag: 'EN',
    holdMenuTitle: 'فوری اقدامات',
    holdMenuSub: 'آیت کو دبا کر رکھیں'
  },
  bn: {
    meaning: 'অর্থ',
    transliteration: 'উচ্চারণ',
    grammar: 'ব্যাকরণ ও রূপ',
    hideGrammar: 'ব্যাকরণ লুকান',
    root: 'মূল ধাতু (Root)',
    lemma: 'মূল শব্দ',
    partOfSpeech: 'পদ প্রকরণ',
    verbForm: 'ক্রিয়ার রূপ',
    segments: 'শব্দ গঠন',
    prefix: 'উপসর্গ',
    stem: 'মূল অংশ',
    suffix: 'প্রত্যয়',
    loading: 'লোড হচ্ছে…',
    noMeaningOffline: 'অফলাইন · অর্থ সংরক্ষণে একবার ইন্টারনেটে সংযুক্ত হন',
    englishGlossTag: 'EN',
    holdMenuTitle: 'দ্রুত অপশন',
    holdMenuSub: 'যেকোনো আয়াত চেপে ধরুন'
  },
  id: {
    meaning: 'Arti',
    transliteration: 'Transliterasi',
    grammar: 'Tata Bahasa & Bentuk',
    hideGrammar: 'Tutup Tata Bahasa',
    root: 'Akar Kata',
    lemma: 'Lema',
    partOfSpeech: 'Jenis Kata',
    verbForm: 'Bentuk Kata Kerja',
    segments: 'Struktur Kata',
    prefix: 'Awalan',
    stem: 'Batang',
    suffix: 'Akhiran',
    loading: 'Memuat arti…',
    noMeaningOffline: 'Luring · Hubungkan sekali untuk menyimpan arti',
    englishGlossTag: 'EN',
    holdMenuTitle: 'Aksi Cepat',
    holdMenuSub: 'Tekan tahan ayat mana saja'
  },
  ja: {
    meaning: '意味',
    transliteration: '音訳',
    grammar: '文法・語形',
    hideGrammar: '文法を閉じる',
    root: '語根',
    lemma: '見出し語',
    partOfSpeech: '品詞',
    verbForm: '動詞語形',
    segments: '語構成',
    prefix: '接頭辞',
    stem: '語幹',
    suffix: '接尾辞',
    loading: '読み込み中…',
    noMeaningOffline: 'オフライン · オンライン時に保存されます',
    englishGlossTag: 'EN',
    holdMenuTitle: 'クイック操作',
    holdMenuSub: '節を長押し'
  }
};

export function getWordUiCopy(lang: LangCode): WordUiCopy {
  return WORD_UI_COPY[lang] ?? WORD_UI_COPY.en;
}

type TagTable = Record<string, Record<LangCode, string>>;

const TAG_LABELS: TagTable = {
  N: { en: 'Noun', fr: 'Nom', ar: 'اسم', es: 'Sustantivo', pt: 'Substantivo', de: 'Nomen', ru: 'Сущ.', zh: '名词', hi: 'संज्ञा', ur: 'اسم', bn: 'বিশেষ্য', id: 'Kata Benda', ja: '名詞' },
  V: { en: 'Verb', fr: 'Verbe', ar: 'فعل', es: 'Verbo', pt: 'Verbo', de: 'Verb', ru: 'Глагол', zh: '动词', hi: 'क्रिया', ur: 'فعل', bn: 'ক্রিয়া', id: 'Kata Kerja', ja: '動詞' },
  P: { en: 'Particle / Preposition', fr: 'Particule', ar: 'حرف', es: 'Partícula', pt: 'Partícula', de: 'Partikel', ru: 'Частица', zh: '虚词/介词', hi: 'अव्यय', ur: 'حرف', bn: 'অব্যয়', id: 'Partikel', ja: '助詞/前置詞' },
  PN: { en: 'Proper Noun', fr: 'Nom propre', ar: 'اسم علم', es: 'Nombre propio', pt: 'Nome próprio', de: 'Eigenname', ru: 'Имя собств.', zh: '专有名词', hi: 'व्यक्तिवाचक', ur: 'اسم علم', bn: 'নামবাচক বিশেষ্য', id: 'Nama Diri', ja: '固有名詞' },
  PRON: { en: 'Pronoun', fr: 'Pronom', ar: 'ضمير', es: 'Pronombre', pt: 'Pronome', de: 'Pronomen', ru: 'Местоимение', zh: '代词', hi: 'सर्वनाम', ur: 'ضمیر', bn: 'সর্বনাম', id: 'Kata Ganti', ja: '代名詞' },
  ADJ: { en: 'Adjective', fr: 'Adjectif', ar: 'صفة', es: 'Adjetivo', pt: 'Adjetivo', de: 'Adjektiv', ru: 'Прилаг.', zh: '形容词', hi: 'विशेषण', ur: 'صفت', bn: 'বিশেষণ', id: 'Kata Sifat', ja: '形容詞' },
  DEM: { en: 'Demonstrative', fr: 'Démonstratif', ar: 'اسم إشارة', es: 'Demostrativo', pt: 'Demonstrativo', de: 'Demonstrativ', ru: 'Указат.', zh: '指示词', hi: 'संकेतवाचक', ur: 'اسم اشارہ', bn: 'নির্দেশক', id: 'Penunjuk', ja: '指示詞' },
  REL: { en: 'Relative Pronoun', fr: 'Relatif', ar: 'اسم موصول', es: 'Relativo', pt: 'Relativo', de: 'Relativ', ru: 'Относит.', zh: '关系代词', hi: 'संबंधवाचक', ur: 'اسم موصول', bn: 'সম্বন্ধসূচক', id: 'Penghubung', ja: '関係代名詞' },
  DET: { en: 'Determiner (Al-)', fr: 'Déterminant (Al-)', ar: 'أداة تعريف', es: 'Artículo (Al-)', pt: 'Artigo (Al-)', de: 'Artikel (Al-)', ru: 'Артикль (Al-)', zh: '定冠词', hi: 'निश्चयवाचक (अल)', ur: 'حرف تعریف', bn: 'নির্দিষ্টতাবাচক (আল)', id: 'Kata Sandang (Al-)', ja: '定冠詞 (Al-)' },
  CONJ: { en: 'Conjunction', fr: 'Conjonction', ar: 'حرف عطف', es: 'Conjunción', pt: 'Conjunção', de: 'Konjunktion', ru: 'Союз', zh: '连词', hi: 'समुच्चयबोधक', ur: 'حرف عطف', bn: 'সংযোজক অব্যয়', id: 'Kata Hubung', ja: '接続詞' },
  NEG: { en: 'Negative', fr: 'Négatif', ar: 'نفي', es: 'Negación', pt: 'Negação', de: 'Negation', ru: 'Отрицание', zh: '否定词', hi: 'नकारात्मक', ur: 'نفی', bn: 'নঞর্থক', id: 'Negasi', ja: '否定' },
  LOC: { en: 'Location Adverb', fr: 'Lieu', ar: 'ظرف مكان', es: 'Lugar', pt: 'Lugar', de: 'Ort', ru: 'Место', zh: '地点副词', hi: 'स्थानवाचक', ur: 'ظرف مکان', bn: 'স্থানবাচক', id: 'Tempat', ja: '場所' },
  T: { en: 'Time Adverb', fr: 'Temps', ar: 'ظرف زمان', es: 'Tiempo', pt: 'Tempo', de: 'Zeit', ru: 'Время', zh: '时间副词', hi: 'कालवाचक', ur: 'ظرف زمان', bn: 'কালবাচক', id: 'Waktu', ja: '時' },
  COND: { en: 'Conditional', fr: 'Conditionnel', ar: 'شرط', es: 'Condicional', pt: 'Condicional', de: 'Konditional', ru: 'Условие', zh: '条件词', hi: 'शर्तवाचक', ur: 'شرط', bn: 'শর্তবাচক', id: 'Syarat', ja: '条件' },
  INTG: { en: 'Interrogative', fr: 'Interrogatif', ar: 'استفهام', es: 'Interrogativo', pt: 'Interrogativo', de: 'Fragewort', ru: 'Вопросит.', zh: '疑问词', hi: 'प्रश्नवाचक', ur: 'استفہام', bn: 'প্রশ্নবোধক', id: 'Tanya', ja: '疑問' },
  VOC: { en: 'Vocative', fr: 'Vocatif', ar: 'نداء', es: 'Vocativo', pt: 'Vocativo', de: 'Vokativ', ru: 'Обращение', zh: '呼格词', hi: 'संबोधन', ur: 'ندا', bn: 'সম্বোধন', id: 'Seruan', ja: '呼格' },
  EMPH: { en: 'Emphatic', fr: 'Emphatique', ar: 'توكيد', es: 'Enfático', pt: 'Enfático', de: 'Betonung', ru: 'Усилительный', zh: '强调词', hi: 'बलसूचक', ur: 'تاکید', bn: 'জোরবাচক', id: 'Penegasan', ja: '強調' },
  FUT: { en: 'Future Marker', fr: 'Futur', ar: 'استقبال', es: 'Futuro', pt: 'Futuro', de: 'Futur', ru: 'Будущее', zh: '将来时标记', hi: 'भविष्य सूचक', ur: 'مستقبل', bn: 'ভবিষ্যৎ সূচক', id: 'Masa Depan', ja: '未来標識' },
  PRO: { en: 'Prohibitive', fr: 'Prohibitif', ar: 'نهي', es: 'Prohibitivo', pt: 'Proibitivo', de: 'Verbot', ru: 'Запрет', zh: '禁止词', hi: 'निषेध', ur: 'نہی', bn: 'নিষেধাজ্ঞা', id: 'Larangan', ja: '禁止' },
  SUB: { en: 'Subordinating', fr: 'Subordonnant', ar: 'حرف مصدر/نصب', es: 'Subordinante', pt: 'Subordinante', de: 'Subjunktion', ru: 'Подчинит.', zh: '从属词', hi: 'अधीनस्थ', ur: 'مصدری/ناصب', bn: 'অধীনসংযোজক', id: 'Subordinatif', ja: '従属' },
  ACT_PCPL: { en: 'Active Participle', fr: 'Participe actif', ar: 'اسم فاعل', es: 'Participio activo', pt: 'Particípio ativo', de: 'Aktivpartizip', ru: 'Действ. причастие', zh: '主动分词', hi: 'कर्तृवाच्य कृदंत', ur: 'اسم فاعل', bn: 'কর্তৃবাচক ক্রিয়াবিশেষণ', id: 'Isim Fa’il', ja: '能動分詞' },
  PASS_PCPL: { en: 'Passive Participle', fr: 'Participe passif', ar: 'اسم مفعول', es: 'Participio pasivo', pt: 'Particípio passivo', de: 'Passivpartizip', ru: 'Страд. причастие', zh: '被动分词', hi: 'कर्मवाच्य कृदंत', ur: 'اسم مفعول', bn: 'কর্মবাচক ক্রিয়াবিশেষণ', id: 'Isim Maf’ul', ja: '受動分詞' },
  VN: { en: 'Verbal Noun', fr: 'Nom verbal', ar: 'مصدر', es: 'Nombre verbal', pt: 'Nome verbal', de: 'Verbalnomen', ru: 'Отглаг. сущ.', zh: '动名词', hi: 'भाववाचक क्रिया', ur: 'مصدر', bn: 'ক্রিয়াবিশেষ্য', id: 'Masdar', ja: '動名詞' },
  PERF: { en: 'Perfect (Past)', fr: 'Accompli (Passé)', ar: 'ماضٍ', es: 'Perfecto (Pasado)', pt: 'Perfeito (Passado)', de: 'Perfekt', ru: 'Прош. время', zh: '完成体(过去)', hi: 'भूतकाल', ur: 'ماضی', bn: 'অতীত কাল', id: 'Lampau (Madhi)', ja: '完了形(過去)' },
  IMPF: { en: 'Imperfect (Present)', fr: 'Inaccompli (Présent)', ar: 'مضارع', es: 'Imperfecto (Presente)', pt: 'Imperfeito (Presente)', de: 'Imperfekt', ru: 'Наст./буд. время', zh: '未完成体(现在)', hi: 'वर्तमान/भविष्य', ur: 'مضارع', bn: 'বর্তমান/ভবিষ্যৎ', id: 'Sekarang (Mudhari’)', ja: '未完了形(現在)' },
  IMPV: { en: 'Imperative (Command)', fr: 'Impératif', ar: 'أمر', es: 'Imperativo', pt: 'Imperativo', de: 'Imperativ', ru: 'Повелит.', zh: '祈使式', hi: 'आज्ञार्थक', ur: 'امر', bn: 'অনুজ্ঞাসূচক', id: 'Perintah (Amr)', ja: '命令形' },
  PASS: { en: 'Passive Voice', fr: 'Voix passive', ar: 'مبني للمجهول', es: 'Voz pasiva', pt: 'Voz passiva', de: 'Passiv', ru: 'Страд. залог', zh: '被动语态', hi: 'कर्मवाच्य', ur: 'مجہول', bn: 'কর্মবাচ্য', id: 'Pasif', ja: '受動態' },
  NOM: { en: 'Nominative', fr: 'Nominatif', ar: 'مرفوع', es: 'Nominativo', pt: 'Nominativo', de: 'Nominativ', ru: 'Именит. падеж', zh: '主格', hi: 'कर्ता कारक', ur: 'مرفوع', bn: 'কর্তৃকারক (মারফু)', id: 'Rafa’ (Nominatif)', ja: '主格' },
  ACC: { en: 'Accusative', fr: 'Accusatif', ar: 'منصوب', es: 'Acusativo', pt: 'Acusativo', de: 'Akkusativ', ru: 'Винит. падеж', zh: '宾格', hi: 'कर्म कारक', ur: 'منصوب', bn: 'কর্মকারক (মানসুব)', id: 'Nashab (Akusatif)', ja: '対格' },
  GEN: { en: 'Genitive', fr: 'Génitif', ar: 'مجرور', es: 'Genitivo', pt: 'Genitivo', de: 'Genitiv', ru: 'Родит. падеж', zh: '属格', hi: 'संबंध कारक', ur: 'مجرور', bn: 'সম্বন্ধ পদ (মাজরুর)', id: 'Jar (Genitif)', ja: '属格' },
  'MOOD:IND': { en: 'Indicative', fr: 'Indicatif', ar: 'مرفوع', es: 'Indicativo', pt: 'Indicativo', de: 'Indikativ', ru: 'Изъяв. накл.', zh: '陈述语气', hi: 'सामान्य वृत्ति', ur: 'مرفوع', bn: 'সাধারণ ভাব', id: 'Indikatif', ja: '直説法' },
  'MOOD:SUBJ': { en: 'Subjunctive', fr: 'Subjonctif', ar: 'منصوب', es: 'Subjuntivo', pt: 'Subjuntivo', de: 'Konjunktiv', ru: 'Сослаг. накл.', zh: '虚拟语气', hi: 'संभाव्य वृत्ति', ur: 'منصوب', bn: 'নসব ভাব', id: 'Subjunktif', ja: '接続法' },
  'MOOD:JUS': { en: 'Jussive', fr: 'Jussif', ar: 'مجزوم', es: 'Yusivo', pt: 'Jussivo', de: 'Jussiv', ru: 'Усечённое накл.', zh: '短音语气', hi: 'जज़्म वृत्ति', ur: 'مجزوم', bn: 'জজম ভাব', id: 'Jazm (Jusif)', ja: '短音法' },
  M: { en: 'Masculine', fr: 'Masculin', ar: 'مذكر', es: 'Masculino', pt: 'Masculino', de: 'Maskulin', ru: 'Муж. род', zh: '阳性', hi: 'पुल्लिंग', ur: 'مذکر', bn: 'পুংলিঙ্গ', id: 'Maskulin', ja: '男性' },
  F: { en: 'Feminine', fr: 'Féminin', ar: 'مؤنث', es: 'Femenino', pt: 'Feminino', de: 'Feminin', ru: 'Жен. род', zh: '阴性', hi: 'स्त्रीलिंग', ur: 'مؤنث', bn: 'স্ত্রীলিঙ্গ', id: 'Feminin', ja: '女性' },
  S: { en: 'Singular', fr: 'Singulier', ar: 'مفرد', es: 'Singular', pt: 'Singular', de: 'Singular', ru: 'Ед. число', zh: '单数', hi: 'एकवचन', ur: 'واحد', bn: 'একবচন', id: 'Tunggal', ja: '単数' },
  D: { en: 'Dual', fr: 'Duel', ar: 'مثنى', es: 'Dual', pt: 'Dual', de: 'Dual', ru: 'Двойств.', zh: '双数', hi: 'द्विवचन', ur: 'تثنیہ', bn: 'দ্বিবচন', id: 'Ganda', ja: '双数' },
  PL: { en: 'Plural', fr: 'Pluriel', ar: 'جمع', es: 'Plural', pt: 'Plural', de: 'Plural', ru: 'Мн. число', zh: '复数', hi: 'बहुवचन', ur: 'جمع', bn: 'বহুবচন', id: 'Jamak', ja: '複数' },
  MS: { en: 'Masc. Singular', fr: 'Masc. sing.', ar: 'مفرد مذكر', es: 'Masc. sing.', pt: 'Masc. sing.', de: 'Mask. Sg.', ru: 'Муж. ед.', zh: '阳性单数', hi: 'पुं. एकवचन', ur: 'واحد مذکر', bn: 'পুং. একবচন', id: 'Mask. Tunggal', ja: '男・単' },
  FS: { en: 'Fem. Singular', fr: 'Fém. sing.', ar: 'مفرد مؤنث', es: 'Fem. sing.', pt: 'Fem. sing.', de: 'Fem. Sg.', ru: 'Жен. ед.', zh: '阴性单数', hi: 'स्त्री. एकवचन', ur: 'واحد مؤنث', bn: 'স্ত্রী. একবচন', id: 'Fem. Tunggal', ja: '女・単' },
  MP: { en: 'Masc. Plural', fr: 'Masc. plur.', ar: 'جمع مذكر', es: 'Masc. plur.', pt: 'Masc. plur.', de: 'Mask. Pl.', ru: 'Муж. мн.', zh: '阳性复数', hi: 'पुं. बहुवचन', ur: 'جمع مذکر', bn: 'পুং. বহুবচন', id: 'Mask. Jamak', ja: '男・複' },
  FP: { en: 'Fem. Plural', fr: 'Fém. plur.', ar: 'جمع مؤنث', es: 'Fem. plur.', pt: 'Fem. plur.', de: 'Fem. Pl.', ru: 'Жен. мн.', zh: '阴性复数', hi: 'स्त्री. बहुवचन', ur: 'جمع مؤنث', bn: 'স্ত্রী. বহুবচন', id: 'Fem. Jamak', ja: '女・複' },
  MD: { en: 'Masc. Dual', fr: 'Masc. duel', ar: 'مثنى مذكر', es: 'Masc. dual', pt: 'Masc. dual', de: 'Mask. Dual', ru: 'Муж. дв.', zh: '阳性双数', hi: 'पुं. द्विवचन', ur: 'تثنیہ مذکر', bn: 'পুং. দ্বিবচন', id: 'Mask. Ganda', ja: '男・双' },
  FD: { en: 'Fem. Dual', fr: 'Fém. duel', ar: 'مثنى مؤنث', es: 'Fem. dual', pt: 'Fem. dual', de: 'Fem. Dual', ru: 'Жен. дв.', zh: '阴性双数', hi: 'स्त्री. द्विवचन', ur: 'تثنیہ مؤنث', bn: 'স্ত্রী. দ্বিবচন', id: 'Fem. Ganda', ja: '女・双' },
  INDEF: { en: 'Indefinite', fr: 'Indéfini', ar: 'نكرة', es: 'Indefinido', pt: 'Indefinido', de: 'Indefinit', ru: 'Неопред.', zh: '泛指', hi: 'अनिश्चित', ur: 'نکرہ', bn: 'অনির্দিষ্ট', id: 'Nakirah', ja: '不定' },
  DEF: { en: 'Definite', fr: 'Défini', ar: 'معرفة', es: 'Definido', pt: 'Definido', de: 'Definit', ru: 'Опред.', zh: '特指', hi: 'निश्चित', ur: 'معرفہ', bn: 'নির্দিষ্ট', id: 'Ma’rifah', ja: '定' }
};

const PERSON_LABELS: Record<'1' | '2' | '3', Record<LangCode, string>> = {
  '1': { en: '1st', fr: '1re', ar: 'متكلم', es: '1.ª', pt: '1.ª', de: '1.', ru: '1-е л.', zh: '第一人称', hi: 'उत्तम', ur: 'متکلم', bn: 'উত্তম পুরুষ', id: 'Org. 1', ja: '1人称' },
  '2': { en: '2nd', fr: '2e', ar: 'مخاطب', es: '2.ª', pt: '2.ª', de: '2.', ru: '2-е л.', zh: '第二人称', hi: 'मध्यम', ur: 'حاضر', bn: 'মধ্যম পুরুষ', id: 'Org. 2', ja: '2人称' },
  '3': { en: '3rd', fr: '3e', ar: 'غائب', es: '3.ª', pt: '3.ª', de: '3.', ru: '3-е л.', zh: '第三人称', hi: 'अन्य', ur: 'غائب', bn: 'নাম পুরুষ', id: 'Org. 3', ja: '3人称' }
};

const ROMAN_FORMS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function localizeMorphTag(rawTag: string, lang: LangCode): string {
  const tag = rawTag.trim();
  if (!tag) return '';

  if (tag.startsWith('VF:')) {
    const num = Number(tag.slice(3));
    const roman = ROMAN_FORMS[num] ?? String(num);
    const label = getWordUiCopy(lang).verbForm;
    return `${label} ${roman}`;
  }

  const direct = TAG_LABELS[tag];
  if (direct) return direct[lang] ?? direct.en;

  // Compact person/gender/number like 3MS, 2MP, 1P, 1S, 2D
  const pgn = tag.match(/^([123])([MF]?)([SDP])$/);
  if (pgn) {
    const [, p, g, n] = pgn;
    const pStr = PERSON_LABELS[p as '1' | '2' | '3'][lang] ?? p;
    const nKey = n === 'P' ? 'PL' : n;
    const gStr = g ? (TAG_LABELS[g]?.[lang] ?? TAG_LABELS[g]?.en ?? g) : '';
    const nStr = TAG_LABELS[nKey]?.[lang] ?? TAG_LABELS[nKey]?.en ?? n;
    return [pStr, gStr, nStr].filter(Boolean).join(' · ');
  }

  if (tag === 'PREF') return getWordUiCopy(lang).prefix;
  if (tag === 'SUFF') return getWordUiCopy(lang).suffix;

  return tag;
}
