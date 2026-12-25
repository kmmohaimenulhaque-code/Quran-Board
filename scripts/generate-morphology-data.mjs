import fs from 'node:fs';
import path from 'node:path';

const SOURCE_URL =
  'https://raw.githubusercontent.com/mustafa0x/quran-morphology/master/quran-morphology.txt';
const OUT_DIR = path.resolve('public/morphology');
const LOCAL_CACHE = process.argv[2] || '/tmp/quran-morphology.txt';

async function loadRawCorpus() {
  if (fs.existsSync(LOCAL_CACHE)) {
    console.log(`Reading morphology corpus from ${LOCAL_CACHE}`);
    return fs.readFileSync(LOCAL_CACHE, 'utf8');
  }
  console.log(`Downloading morphology corpus from ${SOURCE_URL}...`);
  const resp = await fetch(SOURCE_URL);
  if (!resp.ok) {
    throw new Error(`Failed to fetch morphology corpus: HTTP ${resp.status}`);
  }
  return await resp.text();
}

function main(rawText) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  /** @type {Map<number, Record<string, Array<[string, string, string]>>>} */
  const bySurah = new Map();

  let segmentCount = 0;
  for (const line of rawText.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const parts = line.split('\t');
    if (parts.length < 4) continue;
    const [loc, form, pos, features] = parts;
    const [sStr, aStr, wStr] = loc.split(':');
    const surah = Number(sStr);
    const ayah = Number(aStr);
    const wordPos = Number(wStr);
    if (!Number.isFinite(surah) || !Number.isFinite(ayah) || !Number.isFinite(wordPos)) continue;

    let surahObj = bySurah.get(surah);
    if (!surahObj) {
      surahObj = {};
      bySurah.set(surah, surahObj);
    }
    const key = `${ayah}:${wordPos}`;
    if (!surahObj[key]) surahObj[key] = [];
    surahObj[key].push([form, pos, features]);
    segmentCount += 1;
  }

  let totalBytes = 0;
  for (let s = 1; s <= 114; s++) {
    const data = bySurah.get(s) ?? {};
    const outPath = path.join(OUT_DIR, `${s}.json`);
    const json = JSON.stringify(data);
    fs.writeFileSync(outPath, json, 'utf8');
    totalBytes += Buffer.byteLength(json, 'utf8');
  }

  console.log(
    `Generated 114 per-surah morphology JSON files (${segmentCount} segments, ${(totalBytes / 1024 / 1024).toFixed(2)} MB uncompressed) in public/morphology/`
  );
}

loadRawCorpus()
  .then(main)
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
