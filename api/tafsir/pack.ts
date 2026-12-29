import { VERIFIED_QF_CATALOG_SNAPSHOT, getEditionDirection } from '../_lib/catalog-data';
import { resolveQfUpstreamAuth, setCorsHeaders } from '../_lib/qf-auth';
import { sanitizeTafsirHtml } from '../_lib/sanitize-tafsir';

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

/**
 * Downloads a single surah Tafsir pack in one serverless request.
 * Client loops surah=1..114 for resumable full-book packs, avoiding Vercel timeout/payload limits.
 * Deduplicates identical multi-ayah commentary blocks via entries + ayahToEntry mapping.
 */
export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const rawEdition = Array.isArray(req.query?.edition) ? req.query?.edition[0] : req.query?.edition;
  const rawSurah = Array.isArray(req.query?.surah) ? req.query?.surah[0] : req.query?.surah;
  const surahNum = Number(rawSurah);

  if (!rawEdition || !/^[a-zA-Z0-9_-]+$/.test(rawEdition)) {
    res.status(400).json({ error: 'Invalid or missing edition ID' });
    return;
  }
  if (!Number.isInteger(surahNum) || surahNum < 1 || surahNum > 114) {
    res.status(400).json({ error: 'Invalid surah number (expected 1..114)' });
    return;
  }

  try {
    const auth = await resolveQfUpstreamAuth();
    const upstreamUrl = `${auth.baseUrl}/tafsirs/${encodeURIComponent(rawEdition)}/by_chapter/${surahNum}?per_page=300`;
    const upstream = await fetch(upstreamUrl, { headers: auth.headers });

    if (!upstream.ok) {
      res.status(upstream.status === 404 ? 404 : 502).json({
        error: `Upstream Tafsir pack failed with HTTP ${upstream.status}`,
        editionId: rawEdition,
        surah: surahNum
      });
      return;
    }

    const payload = (await upstream.json()) as {
      tafsirs?: Array<{
        verse_key?: string;
        text?: string;
      }>;
    };

    const entries: Record<string, string> = {};
    const ayahToEntry: Record<string, string> = {};
    const seenTextToId = new Map<string, string>();
    let nextId = 0;

    for (const item of payload.tafsirs ?? []) {
      const verseKey = item.verse_key;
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

    const knownMeta = VERIFIED_QF_CATALOG_SNAPSHOT.find((e) => String(e.id) === String(rawEdition));
    const languageCode = knownMeta?.languageCode ?? 'en';

    res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
    res.status(200).json({
      editionId: rawEdition,
      surah: surahNum,
      languageCode,
      direction: knownMeta?.direction ?? getEditionDirection(languageCode),
      attribution: knownMeta?.attribution ?? `Tafsir #${rawEdition}`,
      source: auth.mode === 'qf_oauth' ? 'qf' : 'public_v4',
      syncedAt: new Date().toISOString(),
      uniqueEntries: nextId,
      ayahCount: Object.keys(ayahToEntry).length,
      entries,
      ayahToEntry
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch Tafsir pack',
      editionId: rawEdition,
      surah: surahNum
    });
  }
}
