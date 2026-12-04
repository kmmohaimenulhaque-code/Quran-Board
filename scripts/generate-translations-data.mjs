import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_EDITIONS = [
  'en.yusufali',
  'en.sahih',
  'en.pickthall',
  'bn.bengali',
  'ur.jalandhry',
  'ar.muyassar',
  'fr.hamidullah',
  'es.cortes',
  'pt.elhayek',
  'de.bubenheim',
  'ru.kuliev',
  'zh.jian',
  'hi.hindi',
  'id.indonesian',
  'ja.japanese'
];

const OUT_ROOT = path.resolve('public/translations/editions');

async function fetchEdition(editionId) {
  const dir = path.join(OUT_ROOT, editionId);
  const checkFile = path.join(dir, '114.json');
  if (fs.existsSync(checkFile)) {
    return;
  }
  const res = await fetch(`https://api.alquran.cloud/v1/quran/${editionId}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${editionId}`);
  }
  const json = await res.json();
  const surahs = json?.data?.surahs ?? [];
  fs.mkdirSync(dir, { recursive: true });
  for (const s of surahs) {
    const out = {};
    for (const a of s.ayahs ?? []) {
      out[`${s.number}:${a.numberInSurah}`] = String(a.text ?? '').trim();
    }
    fs.writeFileSync(path.join(dir, `${s.number}.json`), JSON.stringify(out), 'utf8');
  }
  console.log(`Bundled offline translation: ${editionId} (${surahs.length} surahs)`);
}

async function main() {
  for (const ed of DEFAULT_EDITIONS) {
    try {
      await fetchEdition(ed);
    } catch (err) {
      console.warn(`Skipping ${ed}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

main();
