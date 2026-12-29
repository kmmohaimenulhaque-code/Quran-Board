import {
  SHAN_E_NUZUL_SNAPSHOT,
  VERIFIED_QF_CATALOG_SNAPSHOT,
  groupEditionsByBook,
  normalizeUpstreamTafsirResource,
  type TafsirEditionRecord
} from '../_lib/catalog-data';
import { resolveQfUpstreamAuth, setCorsHeaders } from '../_lib/qf-auth';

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

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');

  let editions: TafsirEditionRecord[] = VERIFIED_QF_CATALOG_SNAPSHOT;
  let sourceMode: 'qf_oauth' | 'public_v4' | 'snapshot' = 'snapshot';

  try {
    const auth = await resolveQfUpstreamAuth();
    const upstream = await fetch(`${auth.baseUrl}/resources/tafsirs?language=en`, {
      headers: auth.headers
    });

    if (upstream.ok) {
      const payload = (await upstream.json()) as {
        tafsirs?: Array<{
          id: number;
          name?: string;
          author_name?: string;
          slug?: string;
          language_name?: string;
          translated_name?: { name?: string; language_name?: string };
        }>;
      };

      if (Array.isArray(payload.tafsirs) && payload.tafsirs.length > 0) {
        const mappedSource = auth.mode === 'qf_oauth' ? 'qf' : 'public_v4';
        editions = payload.tafsirs.map((item) => normalizeUpstreamTafsirResource(item, mappedSource));
        sourceMode = auth.mode;
      }
    }
  } catch {
    // Gracefully return verified snapshot catalog if upstream is unreachable.
    sourceMode = 'snapshot';
  }

  res.status(200).json({
    version: '2.8.0',
    sourceMode,
    fetchedAt: new Date().toISOString(),
    resyncIntervalDays: 7,
    editionCount: editions.length,
    books: groupEditionsByBook(editions),
    editions,
    shanENuzul: groupEditionsByBook(SHAN_E_NUZUL_SNAPSHOT)
  });
}
