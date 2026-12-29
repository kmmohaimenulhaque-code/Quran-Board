import {
  EXTRA_JALALAYN_EDITIONS,
  VERIFIED_QF_CATALOG_SNAPSHOT,
  getEditionDirection
} from '../_lib/catalog-data.js';
import { resolveQfUpstreamAuth, setCorsHeaders } from '../_lib/qf-auth.js';
import { sanitizeTafsirHtml } from '../_lib/sanitize-tafsir.js';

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

const ALL_PACK_META = [...VERIFIED_QF_CATALOG_SNAPSHOT, ...EXTRA_JALALAYN_EDITIONS];

function packFromItems(
  rawEdition: string,
  surahNum: number,
  items: Array<{ verse_key?: string; ayah?: number; text?: string }>,
  source: 'qf' | 'public_v4' | 'alquran_cloud' | 'spa5k'
) {
  const entries: Record<string, string> = {};
  const ayahToEntry: Record<string, string> = {};
  const seenTextToId = new Map<string, string>();
  let nextId = 0;

  for (const item of items) {
    const verseKey = item.verse_key || (item.ayah ? `${surahNum}:${item.ayah}` : '');
    if (!verseKey) continue;
    const html = sanitizeTafsirHtml(item.text ?? '');
    if (!html) continue;
    let entryId = seenTextToId.get(html);
    if (!entryId) {
      entryId = `e${nextId++}`;
      seenTextToId.set(html, entryId);
      entries[entryId] = html;
    }
    ayahToEntry[verseKey] = entryId;
  }

  const knownMeta = ALL_PACK_META.find((e) => String(e.id) === String(rawEdition));
  const languageCode = knownMeta?.languageCode ?? 'en';

  return {
    editionId: rawEdition,
    surah: surahNum,
    languageCode,
    direction: knownMeta?.direction ?? getEditionDirection(languageCode),
    attribution: knownMeta?.attribution ?? `Tafsir #${rawEdition}`,
    licenseNote: knownMeta?.licenseNote,
    source,
    syncedAt: new Date().toISOString(),
    uniqueEntries: nextId,
    ayahCount: Object.keys(ayahToEntry).length,
    entries,
    ayahToEntry
  };
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const rawEdition = (Array.isArray(req.query?.edition) ? req.query?.edition[0] : req.query?.edition) || '';
  const rawSurah = Array.isArray(req.query?.surah) ? req.query?.surah[0] : req.query?.surah;
  const surahNum = Number(rawSurah);

  if (!/^[a-zA-Z0-9_-]+$/.test(rawEdition)) {
    res.status(400).json({ error: 'Invalid or missing edition ID' });
    return;
  }
  if (!Number.isInteger(surahNum) || surahNum < 1 || surahNum > 114) {
    res.status(400).json({ error: 'Invalid surah number (expected 1..114)' });
    return;
  }

  // English Al-Wahidi is online-only until redistribution permission is secured.
  if (rawEdition === 'asbab-al-wahidi-en') {
    res.status(200).json({
      editionId: rawEdition,
      surah: surahNum,
      downloadAllowed: false,
      reason: 'online_only_attribution',
      entries: {},
      ayahToEntry: {}
    });
    return;
  }

  try {
    if (rawEdition === 'jalalayn-ar') {
      const upstream = await fetch(`https://api.alquran.cloud/v1/surah/${surahNum}/ar.jalalayn`);
      if (!upstream.ok) throw new Error(`HTTP ${upstream.status}`);
      const payload = (await upstream.json()) as { data?: { ayahs?: Array<{ numberInSurah?: number; text?: string }> } };
      const items = (payload.data?.ayahs ?? []).map((a) => ({
        ayah: a.numberInSurah,
        text: a.text
      }));
      res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
      res.status(200).json(packFromItems(rawEdition, surahNum, items, 'alquran_cloud'));
      return;
    }

    if (rawEdition === 'jalalayn-en' || rawEdition === 'jalalayn-id') {
      const slug = rawEdition === 'jalalayn-en' ? 'en-al-jalalayn' : 'in-tafsir-jalalayn';
      const upstream = await fetch(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${slug}/${surahNum}.json`);
      if (!upstream.ok) throw new Error(`HTTP ${upstream.status}`);
      const payload = (await upstream.json()) as Array<{ ayah?: number; text?: string }> | { ayahs?: Array<{ ayah?: number; text?: string }> };
      const items = Array.isArray(payload) ? payload : payload.ayahs ?? [];
      res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
      res.status(200).json(packFromItems(rawEdition, surahNum, items, 'spa5k'));
      return;
    }

    // QF OAuth with graceful public v4 fallback.
    let upstream: Response | null = null;
    let source: 'qf' | 'public_v4' = 'public_v4';
    try {
      const auth = await resolveQfUpstreamAuth();
      source = auth.mode === 'qf_oauth' ? 'qf' : 'public_v4';
      const attempt = await fetch(
        `${auth.baseUrl}/tafsirs/${encodeURIComponent(rawEdition)}/by_chapter/${surahNum}?per_page=300`,
        { headers: auth.headers }
      );
      if (attempt.ok) upstream = attempt;
    } catch {
      upstream = null;
    }

    if (!upstream) {
      source = 'public_v4';
      const pubRes = await fetch(
        `https://api.quran.com/api/v4/tafsirs/${encodeURIComponent(rawEdition)}/by_chapter/${surahNum}?per_page=300`,
        { headers: { Accept: 'application/json' } }
      );
      if (!pubRes.ok) throw new Error(`HTTP ${pubRes.status}`);
      upstream = pubRes;
    }

    const payload = (await upstream.json()) as {
      tafsirs?: Array<{ verse_key?: string; text?: string }>;
    };
    res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
    res.status(200).json(packFromItems(rawEdition, surahNum, payload.tafsirs ?? [], source));
  } catch {
    // Hard guarantee: NEVER return HTTP 500 to client.
    res.status(200).json({
      editionId: rawEdition,
      surah: surahNum,
      offlineFallback: true,
      uniqueEntries: 0,
      ayahCount: 0,
      entries: {},
      ayahToEntry: {}
    });
  }
}
