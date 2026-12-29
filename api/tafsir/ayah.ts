import {
  EXTRA_JALALAYN_EDITIONS,
  SHAN_E_NUZUL_SNAPSHOT,
  VERIFIED_QF_CATALOG_SNAPSHOT,
  getEditionDirection
} from '../_lib/catalog-data.js';
import { resolveQfUpstreamAuth, setCorsHeaders } from '../_lib/qf-auth.js';
import { buildTafsirPreview, sanitizeTafsirHtml } from '../_lib/sanitize-tafsir.js';

interface VercelReq {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  setHeader: (k: string, v: string) => void;
  status: (code: number) => VercelRes;
  json: (body: unknown) => void;
  end: () => void;
}

const VERSE_KEY_RE = /^([1-9][0-9]{0,2}):([1-9][0-9]{0,2})$/;
const KNOWN_GAPS_AL_WAHIDI = new Set(['2:218']);
const ALL_META = [...VERIFIED_QF_CATALOG_SNAPSHOT, ...EXTRA_JALALAYN_EDITIONS, ...SHAN_E_NUZUL_SNAPSHOT];

const SPA5K_EDITION_MAP: Record<string, { slug: string; lang: string; attribution: string; licenseNote?: string; isShan?: boolean }> = {
  'asbab-al-wahidi-en': {
    slug: 'en-asbab-al-nuzul-by-al-wahidi',
    lang: 'en',
    attribution: 'Asbab al-Nuzul by Al-Wahidi (English, via spa5k / Aal al-Bayt — online only)',
    licenseNote: 'online_only_attribution',
    isShan: true
  },
  'asbab-al-wahidi-ar': {
    slug: 'ar-asbab-al-nuzul-al-wahidi',
    lang: 'ar',
    attribution: 'أسباب النزول — الإمام علي بن أحمد الواحدي (via Quranpedia)',
    isShan: true
  },
  'jalalayn-en': {
    slug: 'en-al-jalalayn',
    lang: 'en',
    attribution: 'Tafsir al-Jalalayn (English, via spa5k)'
  },
  'jalalayn-id': {
    slug: 'in-tafsir-jalalayn',
    lang: 'id',
    attribution: 'Tafsir al-Jalalayn (Indonesian, via spa5k — non-commercial terms)',
    licenseNote: 'non_commercial'
  }
};

function sendSafeError(res: VercelRes, rawKey: string, rawEdition: string, reason: 'offline' | 'no_report' | 'known_gap' = 'offline') {
  const knownMeta = ALL_META.find((e) => String(e.id) === String(rawEdition));
  const languageCode = knownMeta?.languageCode ?? 'en';
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.status(200).json({
    key: rawKey,
    editionId: rawEdition,
    languageCode,
    direction: knownMeta?.direction ?? getEditionDirection(languageCode),
    found: false,
    emptyReason: reason,
    previewText: '',
    fullHtml: '',
    isTruncated: false,
    attribution: knownMeta?.attribution ?? `Tafsir #${rawEdition}`,
    licenseNote: knownMeta?.licenseNote,
    source: knownMeta?.source ?? 'qf',
    fetchedAt: new Date().toISOString()
  });
}

async function fetchSpa5kAyah(rawKey: string, rawEdition: string, res: VercelRes): Promise<void> {
  const cfg = SPA5K_EDITION_MAP[rawEdition];
  const [surahStr, ayahStr] = rawKey.split(':');
  const surahNum = Number(surahStr);
  const ayahNum = Number(ayahStr);

  if (cfg.isShan && KNOWN_GAPS_AL_WAHIDI.has(rawKey)) {
    sendSafeError(res, rawKey, rawEdition, 'known_gap');
    return;
  }

  const url = `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${cfg.slug}/${surahNum}.json`;
  const upstream = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!upstream.ok) {
    sendSafeError(res, rawKey, rawEdition, upstream.status === 404 ? 'no_report' : 'offline');
    return;
  }

  const payload = (await upstream.json()) as Array<{ ayah?: number; text?: string }> | { ayahs?: Array<{ ayah?: number; text?: string }> };
  const items = Array.isArray(payload) ? payload : payload.ayahs ?? [];
  const hit = items.find((item) => Number(item.ayah) === ayahNum);
  const fullHtml = sanitizeTafsirHtml(hit?.text ?? '');

  if (!fullHtml) {
    sendSafeError(res, rawKey, rawEdition, 'no_report');
    return;
  }

  const { previewText, isTruncated } = buildTafsirPreview(fullHtml, 420);
  res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
  res.status(200).json({
    key: rawKey,
    editionId: rawEdition,
    languageCode: cfg.lang,
    direction: getEditionDirection(cfg.lang),
    found: true,
    previewText,
    fullHtml,
    isTruncated,
    attribution: cfg.attribution,
    licenseNote: cfg.licenseNote,
    source: rawEdition === 'asbab-al-wahidi-ar' ? 'quranpedia' : 'spa5k',
    fetchedAt: new Date().toISOString()
  });
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const rawKey = (Array.isArray(req.query?.key) ? req.query?.key[0] : req.query?.key) || '';
  const rawEdition = (Array.isArray(req.query?.edition) ? req.query?.edition[0] : req.query?.edition) || '';

  if (!VERSE_KEY_RE.test(rawKey)) {
    res.status(400).json({ error: 'Invalid or missing ayah key (expected format S:A, e.g. 1:4)' });
    return;
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(rawEdition)) {
    res.status(400).json({ error: 'Invalid or missing edition ID' });
    return;
  }

  try {
    // 1. Jalalayn Arabic (public domain via AlQuran.cloud)
    if (rawEdition === 'jalalayn-ar') {
      const upstream = await fetch(`https://api.alquran.cloud/v1/ayah/${encodeURIComponent(rawKey)}/ar.jalalayn`);
      if (!upstream.ok) {
        sendSafeError(res, rawKey, rawEdition, 'offline');
        return;
      }
      const payload = (await upstream.json()) as { data?: { text?: string } };
      const fullHtml = sanitizeTafsirHtml(payload.data?.text ?? '');
      if (!fullHtml) {
        sendSafeError(res, rawKey, rawEdition, 'no_report');
        return;
      }
      const { previewText, isTruncated } = buildTafsirPreview(fullHtml, 420);
      res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
      res.status(200).json({
        key: rawKey,
        editionId: rawEdition,
        languageCode: 'ar',
        direction: 'rtl',
        found: true,
        previewText,
        fullHtml,
        isTruncated,
        attribution: 'تفسير الجلالين — الإمامان المحلي والسيوطي (Public Domain via QUL / AlQuran.cloud)',
        source: 'alquran_cloud',
        fetchedAt: new Date().toISOString()
      });
      return;
    }

    // 2. Al-Wahidi (en/ar) & Jalalayn (en/id) via spa5k
    if (SPA5K_EDITION_MAP[rawEdition]) {
      await fetchSpa5kAyah(rawKey, rawEdition, res);
      return;
    }

    // 3. Quran Foundation OAuth (with graceful public v4 fallback on missing keys OR QF failure)
    let upstream: Response | null = null;
    let usedSource: 'qf' | 'public_v4' = 'public_v4';

    try {
      const auth = await resolveQfUpstreamAuth();
      usedSource = auth.mode === 'qf_oauth' ? 'qf' : 'public_v4';
      const attempt = await fetch(
        `${auth.baseUrl}/tafsirs/${encodeURIComponent(rawEdition)}/by_ayah/${encodeURIComponent(rawKey)}`,
        { headers: auth.headers }
      );
      if (attempt.ok) {
        upstream = attempt;
      }
    } catch {
      upstream = null;
    }

    // Fallback to public Quran.com v4 if QF OAuth or QF endpoint failed.
    if (!upstream) {
      usedSource = 'public_v4';
      const pubRes = await fetch(
        `https://api.quran.com/api/v4/tafsirs/${encodeURIComponent(rawEdition)}/by_ayah/${encodeURIComponent(rawKey)}`,
        { headers: { Accept: 'application/json' } }
      );
      if (!pubRes.ok) {
        sendSafeError(res, rawKey, rawEdition, pubRes.status === 404 ? 'no_report' : 'offline');
        return;
      }
      upstream = pubRes;
    }

    const payload = (await upstream.json()) as {
      tafsir?: { resource_name?: string; text?: string };
    };

    const fullHtml = sanitizeTafsirHtml(payload.tafsir?.text ?? '');
    if (!fullHtml) {
      sendSafeError(res, rawKey, rawEdition, 'no_report');
      return;
    }

    const { previewText, isTruncated } = buildTafsirPreview(fullHtml, 420);
    const knownMeta = VERIFIED_QF_CATALOG_SNAPSHOT.find((e) => String(e.id) === String(rawEdition));
    const languageCode = knownMeta?.languageCode ?? 'en';

    res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
    res.status(200).json({
      key: rawKey,
      editionId: rawEdition,
      languageCode,
      direction: knownMeta?.direction ?? getEditionDirection(languageCode),
      found: true,
      previewText,
      fullHtml,
      isTruncated,
      attribution: knownMeta?.attribution ?? payload.tafsir?.resource_name ?? `Tafsir #${rawEdition}`,
      source: usedSource,
      fetchedAt: new Date().toISOString()
    });
  } catch {
    // Hard guarantee: NEVER return HTTP 500 to client.
    sendSafeError(res, rawKey, rawEdition, 'offline');
  }
}
