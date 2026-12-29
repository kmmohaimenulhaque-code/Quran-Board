import { VERIFIED_QF_CATALOG_SNAPSHOT, getEditionDirection } from '../_lib/catalog-data';
import { resolveQfUpstreamAuth, setCorsHeaders } from '../_lib/qf-auth';
import { buildTafsirPreview, sanitizeTafsirHtml } from '../_lib/sanitize-tafsir';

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

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const rawKey = Array.isArray(req.query?.key) ? req.query?.key[0] : req.query?.key;
  const rawEdition = Array.isArray(req.query?.edition) ? req.query?.edition[0] : req.query?.edition;

  if (!rawKey || !VERSE_KEY_RE.test(rawKey)) {
    res.status(400).json({ error: 'Invalid or missing ayah key (expected format S:A, e.g. 1:4)' });
    return;
  }

  if (!rawEdition || !/^[a-zA-Z0-9_-]+$/.test(rawEdition)) {
    res.status(400).json({ error: 'Invalid or missing edition ID' });
    return;
  }

  // Shan-e-Nuzul editions are served transparently with honest empty-state metadata
  // until a licensed Al-Wahidi dataset endpoint or QUL bundle is connected.
  if (rawEdition.startsWith('asbab-al-wahidi-')) {
    const langCode = rawEdition.endsWith('-ar') ? 'ar' : 'en';
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    res.status(200).json({
      key: rawKey,
      editionId: rawEdition,
      languageCode: langCode,
      direction: getEditionDirection(langCode),
      found: false,
      emptyReason: 'dataset_pending',
      previewText: '',
      fullHtml: '',
      isTruncated: false,
      attribution:
        langCode === 'ar'
          ? 'أسباب النزول — الإمام علي بن أحمد الواحدي'
          : 'Asbab al-Nuzul by Al-Wahidi',
      source: 'bundled',
      fetchedAt: new Date().toISOString()
    });
    return;
  }

  try {
    const auth = await resolveQfUpstreamAuth();
    const upstreamUrl = `${auth.baseUrl}/tafsirs/${encodeURIComponent(rawEdition)}/by_ayah/${encodeURIComponent(rawKey)}`;
    const upstream = await fetch(upstreamUrl, { headers: auth.headers });

    if (!upstream.ok) {
      res.status(upstream.status === 404 ? 404 : 502).json({
        error: `Upstream Tafsir request failed with HTTP ${upstream.status}`,
        key: rawKey,
        editionId: rawEdition
      });
      return;
    }

    const payload = (await upstream.json()) as {
      tafsir?: {
        resource_id?: number;
        resource_name?: string;
        language_id?: number;
        text?: string;
        verse_key?: string;
      };
    };

    const rawText = payload.tafsir?.text ?? '';
    const fullHtml = sanitizeTafsirHtml(rawText);
    const { previewText, isTruncated } = buildTafsirPreview(fullHtml, 420);
    const knownMeta = VERIFIED_QF_CATALOG_SNAPSHOT.find((e) => String(e.id) === String(rawEdition));
    const languageCode = knownMeta?.languageCode ?? 'en';

    // Edge cache up to 7 days to honor QF re-sync expectations.
    res.setHeader('Cache-Control', 'public, s-maxage=604800, stale-while-revalidate=86400');
    res.status(200).json({
      key: rawKey,
      editionId: rawEdition,
      languageCode,
      direction: knownMeta?.direction ?? getEditionDirection(languageCode),
      found: fullHtml.length > 0,
      previewText,
      fullHtml,
      isTruncated,
      attribution: knownMeta?.attribution ?? payload.tafsir?.resource_name ?? `Tafsir #${rawEdition}`,
      source: auth.mode === 'qf_oauth' ? 'qf' : 'public_v4',
      fetchedAt: new Date().toISOString()
    });
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch Tafsir',
      key: rawKey,
      editionId: rawEdition
    });
  }
}
