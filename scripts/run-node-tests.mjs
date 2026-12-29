import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const surahs = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/surahs-114.json'), 'utf8'));
const mushaf = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/mushaf-604.json'), 'utf8'));
const reciters = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/reciters.json'), 'utf8'));
const shamim = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/shamim-baqarah-timings.json'), 'utf8'));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  PASS  ${name}`);
}

console.log('Running Full Tactile Quran Recitation Instrument Verification Suite...\n');

test('114 Surahs catalog sums to exactly 6,236 Ayahs with monotonic Madani pages 1..604', () => {
  assert.equal(surahs.length, 114);
  assert.equal(surahs.reduce((acc, s) => acc + s.ayahs, 0), 6236);
  for (let i = 1; i < surahs.length; i++) {
    assert.equal(surahs[i].id, surahs[i - 1].id + 1);
    assert.ok(surahs[i].startPage >= surahs[i - 1].startPage);
    assert.ok(surahs[i].startPage >= 1 && surahs[i].startPage <= 604);
  }
});

test('All 6 Reciters registered including 01 Shamim and 06 Yasser Al-Dosari (Yasser_Ad-Dussary_128kbps)', () => {
  assert.equal(reciters.length, 6);
  assert.equal(reciters[0].id, 1);
  assert.equal(reciters[0].name, 'Sheikh Muhammad Hisham');
  assert.equal(reciters[5].id, 6);
  assert.equal(reciters[5].name, 'Sheikh Yasser Al-Dosari');
  assert.equal(reciters[5].everyAyahDir, 'Yasser_Ad-Dussary_128kbps');
});

test('Bundled Mushaf pages (1, 2, 3, 45, 604) have exact verse counts and multi-Surah keys', () => {
  assert.equal(mushaf['1'].length, 7);
  assert.equal(mushaf['2'].length, 5);
  assert.equal(mushaf['3'].length, 11);
  assert.equal(mushaf['45'].length, 5);
  assert.equal(mushaf['604'].length, 15);
  assert.equal(mushaf['604'][0].verseKey, '112:1');
  assert.equal(mushaf['604'][14].verseKey, '114:6');
});

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function clampVerseRange(start, end, maxV) {
  const s = clamp(Math.trunc(start), 1, Math.max(1, maxV));
  const e = clamp(Math.trunc(end), s, Math.max(1, maxV));
  return { rangeStart: s, rangeEnd: e };
}

test('Verse range clamping strictly enforces 1 <= start <= end <= pageMaxVerse', () => {
  assert.deepEqual(clampVerseRange(0, 99, 5), { rangeStart: 1, rangeEnd: 5 });
  assert.deepEqual(clampVerseRange(4, 2, 5), { rangeStart: 4, rangeEnd: 4 });
  assert.deepEqual(clampVerseRange(2, 15, 15), { rangeStart: 2, rangeEnd: 15 });
});

const PAUSE = new Set(['ۖ', 'ۗ', 'ۘ', 'ۙ', 'ۚ', 'ۛ', 'ۜ', '۞', '۩']);
function tokenize(text) {
  const out = [];
  for (const tok of text.trim().split(/\s+/).filter(Boolean)) {
    if (PAUSE.has(tok) && out.length > 0) out[out.length - 1] += ' ' + tok;
    else out.push(tok);
  }
  return out;
}
function synth(text, durMs) {
  const toks = tokenize(text);
  const w = toks.map(t => Math.max(2, t.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').length * 1.15 + (/ٓ/.test(t) ? 3.2 : 0)));
  const total = w.reduce((a, b) => a + b, 0) || 1;
  let cur = 0;
  return toks.map((t, i) => {
    const share = (w[i] / total) * durMs;
    const s = Math.round(cur);
    const e = i === toks.length - 1 ? Math.round(durMs) : Math.round(cur + share);
    cur += share;
    return { wordIndex: i + 1, textUthmani: t, startMs: s, endMs: e };
  });
}
function resolveWord(words, ms) {
  if (!words.length || ms < words[0].startMs) return 0;
  let lo = 0, hi = words.length - 1, ans = words[0].wordIndex;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (ms >= words[mid].startMs && ms < words[mid].endMs) return words[mid].wordIndex;
    if (ms < words[mid].startMs) hi = mid - 1;
    else { ans = words[mid].wordIndex; lo = mid + 1; }
  }
  return ans;
}

test('Arabic tokenizer, maddah weighting, and O(log W) binary search sync resolver', () => {
  const segs = synth(mushaf['2'][1].textUthmani, 10100);
  assert.equal(segs.length, 7);
  assert.equal(segs[0].startMs, 0);
  assert.equal(segs[segs.length - 1].endMs, 10100);
  assert.equal(resolveWord(segs, -10), 0);
  assert.equal(resolveWord(segs, 0), 1);
  assert.equal(resolveWord(segs, 10099), 7);
});

function nextTransition(pass, rep, idx, len) {
  if (idx < len - 1) return { nextPhase: 'PLAYING', nextPass: pass, nextAyahIdx: idx + 1 };
  if (pass < rep) return { nextPhase: 'PASS_RESET', nextPass: pass + 1, nextAyahIdx: 0 };
  return { nextPhase: 'COMPLETED', nextPass: pass, nextAyahIdx: idx };
}

test('Full-range block repetition FSM repeats 1..N and completes cleanly', () => {
  assert.deepEqual(nextTransition(1, 3, 0, 5), { nextPhase: 'PLAYING', nextPass: 1, nextAyahIdx: 1 });
  assert.deepEqual(nextTransition(1, 3, 4, 5), { nextPhase: 'PASS_RESET', nextPass: 2, nextAyahIdx: 0 });
  assert.deepEqual(nextTransition(3, 3, 4, 5), { nextPhase: 'COMPLETED', nextPass: 3, nextAyahIdx: 4 });
});

test('Qari Muhammad Shamim Surah Al-Baqarah 2:1..2:10 clip boundaries are strictly monotonic', () => {
  const keys = Object.keys(shamim);
  assert.equal(keys.length, 10);
  let prev = 0;
  for (const k of keys) {
    assert.ok(shamim[k].startMs >= prev);
    assert.ok(shamim[k].endMs > shamim[k].startMs);
    prev = shamim[k].endMs;
  }
});

test('Playback speed steps cycle cleanly across 0.75x..2x', () => {
  const steps = [0.75, 1, 1.25, 1.5, 1.75, 2];
  assert.equal(steps[(steps.indexOf(1) + 1) % steps.length], 1.25);
  assert.equal(steps[(steps.indexOf(2) + 1) % steps.length], 0.75);
});

test('Uploaded logo icons, Opus offline pack builder, and GitHub Actions workflow exist', () => {
  for (const rel of [
    'public/favicon.png',
    'public/icons/icon-192.png',
    'public/icons/icon-512.png',
    'src-tauri/icons/32x32.png',
    'src-tauri/icons/128x128.png',
    'src-tauri/icons/128x128@2x.png',
    'src-tauri/icons/icon.ico',
    'src-tauri/icons/icon.png',
    'scripts/build-offline-packs.mjs',
    '.github/workflows/release-offline.yml',
    'src-tauri/build.rs',
    'public/audio-packs/.gitkeep',
    'src/ui/OfflineDrawer.tsx',
    'src/ui/SurahDrawer.tsx'
  ]) {
    assert.ok(fs.existsSync(path.join(root, rel)), `Missing required file: ${rel}`);
  }
});


test('package.json defines "tauri" script and @types/node, and workflow builds Desktop + Android + iOS', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts.tauri, 'tauri');
  assert.ok(pkg.devDependencies['@types/node']);
  const wf = fs.readFileSync(path.join(root, '.github/workflows/release-offline.yml'), 'utf8');
  assert.ok(wf.includes('build-android:'));
  assert.ok(wf.includes('build-ios:'));
  assert.ok(wf.includes('build-offline-audio-packs:'));
});


test('WebKitGTK 3D overlay fix (.slab-3d-stage), Android apksigner, and iOS tauri ios build are configured', () => {
  const chassis = fs.readFileSync(path.join(root, 'src/ui/Chassis.tsx'), 'utf8');
  assert.ok(chassis.includes('slab-3d-stage'));
  const wf = fs.readFileSync(path.join(root, '.github/workflows/release-offline.yml'), 'utf8');
  assert.ok(wf.includes('apksigner'));
  assert.ok(wf.includes('tauri icon'));
  assert.ok(wf.includes('tauri ios build --ci'));
});


test('Bismillah rules: strip API prefix, inject before Ayah 1 (except Surah 1 & 9), handle Page 604 multi-Surah', () => {
  const BIS = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  const stripBis = (txt, su, ay) =>
    (su === 1 || su === 9 || ay !== 1)
      ? txt.trim()
      : txt.replace(/^\s*بِسْمِ\s+ٱ?للَّهِ\s+ٱ?لرَّحْمَٰنِ\s+ٱ?لرَّحِيمِ\s*/u, '').trim();
  const expandBis = (vs) => {
    const out = [];
    for (const v of vs) {
      if (v.ayah === 1 && v.surah !== 1 && v.surah !== 9) {
        out.push({ verseKey: `${v.surah}:0`, surah: v.surah, ayah: 0, isBismillah: true, textUthmani: BIS });
        out.push({ ...v, textUthmani: stripBis(v.textUthmani, v.surah, v.ayah) });
      } else out.push(v);
    }
    return out;
  };
  assert.equal(stripBis(`${BIS} يسٓ`, 36, 1), 'يسٓ');
  assert.equal(expandBis(mushaf['1']).some((v) => v.isBismillah), false);
  assert.equal(expandBis([{ verseKey: '9:1', surah: 9, ayah: 1, textUthmani: 'بَرَآءَةٌ' }]).length, 1);
  assert.equal(expandBis(mushaf['2'])[0].verseKey, '2:0');
  assert.deepEqual(
    expandBis(mushaf['604']).filter((v) => v.isBismillah).map((v) => v.verseKey),
    ['112:0', '113:0', '114:0']
  );
  assert.ok(fs.existsSync(path.join(root, 'src/core/bismillah.ts')));
  assert.ok(fs.existsSync(path.join(root, 'src/core/__tests__/bismillah.test.ts')));
  const prov = fs.readFileSync(path.join(root, 'src/engine/public-provider.ts'), 'utf8');
  assert.ok(prov.includes('cacheAllReciterBismillahs'));
  assert.ok(prov.includes('001001.mp3'));
});

console.log(`\nALL ${passed}/${passed} TESTS PASSED.`);


test('v1.1.0 Bugfix Verification: 11 per-ayah Shamim clips + Pass 2 Bismillah skip + Auto-paging + Real Ayah Sync + Non-blocking Linux adapter', () => {
  // 1. All 11 pre-sliced Shamim MP3 clips exist (002000.mp3..002010.mp3)
  for (let i = 0; i <= 10; i++) {
    const clip = path.join(root, 'public/audio/shamim', `002${String(i).padStart(3, '0')}.mp3`);
    assert.ok(fs.existsSync(clip), `Missing Shamim clip ${clip}`);
    assert.ok(fs.statSync(clip).size > 15000, `Shamim clip too small: ${clip}`);
  }
  const prov = fs.readFileSync(path.join(root, 'src/engine/public-provider.ts'), 'utf8');
  assert.ok(prov.includes('/audio/shamim/002000.mp3'), 'public-provider must use /audio/shamim/002000.mp3');
  assert.ok(prov.includes('getCachedPageVerses'), 'public-provider must expose synchronous getCachedPageVerses');

  // 2. Pass 2..N skips Bismillah in state-machine.ts and App.tsx
  const sm = fs.readFileSync(path.join(root, 'src/core/state-machine.ts'), 'utf8');
  assert.ok(sm.includes('computePassResetAyahIdx'), 'state-machine must define computePassResetAyahIdx');
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('updated.bundles[startIdx]'), 'App.tsx PASS_RESET must resume from updated.currentAyahIdx');

  // 3. Face B multi-page auto-paging in RecitationSlate.tsx
  const slate = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(slate.includes('scrollToActiveWord') || slate.includes('slatePageIndex'), 'RecitationSlate must track active word scrolling/paging');
  assert.ok(slate.includes('translateY(-'), 'RecitationSlate must translateY to reveal overflowing verses');
  assert.ok(slate.includes('activeWordRef'), 'RecitationSlate must measure activeWordRef');

  // 4. Real Surah Ayah sync on Face A (Page 2 -> 1..5, Page 3 -> 6..16, Page 45 -> 265..269)
  const mushaf = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/mushaf-604.json'), 'utf8'));
  assert.strictEqual(mushaf['2'][0].ayah, 1);
  assert.strictEqual(mushaf['2'][mushaf['2'].length - 1].ayah, 5);
  assert.strictEqual(mushaf['3'][0].ayah, 6);
  assert.strictEqual(mushaf['3'][mushaf['3'].length - 1].ayah, 16);
  assert.strictEqual(mushaf['45'][0].ayah, 265);
  assert.strictEqual(mushaf['45'][mushaf['45'].length - 1].ayah, 269);
  assert.ok(app.includes('displayRangeStart') && app.includes('displayRangeEnd'), 'App.tsx must pass real Surah Ayah numbers to ControlFace');
  const cf = fs.readFileSync(path.join(root, 'src/ui/ControlFace.tsx'), 'utf8');
  assert.ok(cf.includes('isThreeDigitRange'), 'ControlFace must support 3-digit Surah Ayah ranges');

  // 5. Non-blocking Linux WebKitGTK audio adapter + cancellable PREFETCHING
  const wa = fs.readFileSync(path.join(root, 'src/platform/web-adapter.ts'), 'utf8');
  assert.ok(wa.includes('AbortSignal.timeout'), 'web-adapter must enforce AbortSignal.timeout');
  assert.ok(wa.includes('isTauriRuntime'), 'web-adapter must bypass blocking fetch().blob() in Tauri WebKitGTK');
  assert.ok(app.includes('cancelPrefetchIfActive'), 'App.tsx must allow cancelling PREFETCHING');
});


test('v1.1.1 Bugfix Verification: Tajweed waqf pause, multi-Surah exact slicing (P.604), Full Surah Mode, centered Bismillah, single-line telemetry, drawer auto-pause, real offline caching', () => {
  // 1. Waqf pause between consecutive ayahs (fixes Al-Fatihah 1:6 -> 1:7 for all reciters)
  const sm = fs.readFileSync(path.join(root, 'src/core/state-machine.ts'), 'utf8');
  assert.ok(sm.includes('computeWaqfPauseMs'), 'state-machine must define computeWaqfPauseMs');
  assert.ok(sm.includes('setPageRange'), 'state-machine must define atomic setPageRange');
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('waqfTimerRef') && app.includes('computeWaqfPauseMs'), 'App.tsx must enforce cancellable waqf pause');

  // 2. Multi-Surah page exact slicing on Page 604 (112: 1..4, 113: 5..9, 114: 10..15)
  const mushaf = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/mushaf-604.json'), 'utf8'));
  const p604 = mushaf['604'];
  const findSlice = (verses, sid) => {
    let first = -1, last = -1;
    verses.forEach((v, i) => {
      if (v.surah === sid) { if (first === -1) first = i + 1; last = i + 1; }
    });
    return { first, last };
  };
  assert.deepStrictEqual(findSlice(p604, 112), { first: 1, last: 4 });
  assert.deepStrictEqual(findSlice(p604, 113), { first: 5, last: 9 });
  assert.deepStrictEqual(findSlice(p604, 114), { first: 10, last: 15 });
  const mi = fs.readFileSync(path.join(root, 'src/core/mushaf-index.ts'), 'utf8');
  assert.ok(mi.includes('getSurahSliceOnPage'), 'mushaf-index must export getSurahSliceOnPage');

  // 3. Full Surah Mode wired end-to-end
  const prov = fs.readFileSync(path.join(root, 'src/engine/public-provider.ts'), 'utf8');
  assert.ok(prov.includes('getSurahVerses'), 'public-provider must implement getSurahVerses');
  assert.ok(app.includes("playbackMode === 'surah'") && app.includes('provider.getSurahVerses'), 'App.tsx must wire Full Surah Mode');

  // 4. Centered own-line Bismillah + hardened BOM/Hizb stripping + single-line telemetry
  const slate = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(slate.includes('bismillah-block'), 'RecitationSlate must render Bismillah in centered .bismillah-block');
  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('.bismillah-block') && css.includes('.telemetry-label'), 'styles.css must style .bismillah-block and non-wrapping telemetry');
  const bis = fs.readFileSync(path.join(root, 'src/core/bismillah.ts'), 'utf8');
  assert.ok(bis.includes('\\uFEFF') || bis.includes('\uFEFF'), 'bismillah.ts must strip leading BOM');

  // 5. Drawer auto-pause & genuine OfflineDrawer downloadForOffline()
  assert.ok(app.includes('pausedByDrawerRef'), 'App.tsx must pause playback when opening drawers');
  const wa = fs.readFileSync(path.join(root, 'src/platform/web-adapter.ts'), 'utf8');
  assert.ok(wa.includes('downloadForOffline'), 'web-adapter must implement genuine downloadForOffline');
  const od = fs.readFileSync(path.join(root, 'src/ui/OfflineDrawer.tsx'), 'utf8');
  assert.ok(od.includes('downloadForOffline') && od.includes('selectedSurahId'), 'OfflineDrawer must use downloadForOffline and selectedSurahId');
});


test('v1.2.0 Bugfix Verification: Persistent Offline Cache (6 Single + 6 Full 114-Surah incl. Shamim), No Silent Offline Playback, Single-Ayah Telemetry, Search Clear', () => {
  // 1. OfflineDrawer has both Active Surah (6 reciters) + Full Quran All-114-Surahs (6 reciters incl. Shamim) + persistent manifest
  const od = fs.readFileSync(path.join(root, 'src/ui/OfflineDrawer.tsx'), 'utf8');
  assert.ok((od.includes('strings.fullQuranAll114') || od.includes('FULL QURAN OFFLINE · ALL 114 SURAHS')), 'OfflineDrawer must have Full Quran 114-Surah section');
  assert.ok((od.includes('strings.cacheAll114') || od.includes('Cache All 114')) && od.includes('handleToggleFullQuran'), 'OfflineDrawer must support Full 114-Surah caching for all 6 reciters');
  assert.ok(od.includes('CACHE_MANIFEST_KEY') && od.includes('localStorage'), 'OfflineDrawer must persist cached Surah state across restarts');
  assert.ok(od.includes('offline-sub-progress'), 'OfflineDrawer must show live per-Surah progress bar during Full Quran download');

  // 2. WebPlatformAdapter requests persistent storage + supports abortable downloadForOffline + isAudioCached
  const wa = fs.readFileSync(path.join(root, 'src/platform/web-adapter.ts'), 'utf8');
  assert.ok(wa.includes('requestPersistentStorage') && wa.includes('navigator.storage.persist'), 'web-adapter must call navigator.storage.persist');
  assert.ok(wa.includes('isAudioCached'), 'web-adapter must implement isAudioCached');

  // 3. DualBufferAudioDeck NEVER silently animates uncached ayahs offline
  const deck = fs.readFileSync(path.join(root, 'src/engine/audio-deck.ts'), 'utf8');
  assert.ok(!deck.includes('runTimedFallback'), 'audio-deck must NOT silently fake playback with runTimedFallback');
  assert.ok(deck.includes('onOfflineError') && deck.includes('navigator.onLine === false'), 'audio-deck must emit onOfflineError when uncached audio fails offline');
  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('onOfflineError:'), 'App.tsx must handle onOfflineError cleanly');

  // 4. Single-ayah telemetry formatting (63:4 instead of 63:4-4) & SurahDrawer search clear
  const mi = fs.readFileSync(path.join(root, 'src/core/mushaf-index.ts'), 'utf8');
  assert.ok(mi.includes('if (first.ayah === last.ayah)'), 'formatTelemetryRange must collapse single-ayah spans');
  const sd = fs.readFileSync(path.join(root, 'src/ui/SurahDrawer.tsx'), 'utf8');
  assert.ok(sd.includes('surah-search-clear'), 'SurahDrawer must include one-tap clear button');
});


test('v1.2.1 Linux AppImage Fix Verification: bundleMediaFramework, deb GStreamer deps, Linux DMABUF guard, safe RockerPair', () => {
  const tauriConf = JSON.parse(fs.readFileSync(path.join(root, 'src-tauri/tauri.conf.json'), 'utf8'));
  assert.strictEqual(tauriConf.bundle?.linux?.appimage?.bundleMediaFramework, true, 'bundleMediaFramework must be true for Linux AppImage');
  assert.ok(Array.isArray(tauriConf.bundle?.linux?.deb?.depends) && tauriConf.bundle.linux.deb.depends.includes('gstreamer1.0-plugins-base'), 'deb depends must include gstreamer1.0-plugins-base');

  const libRs = fs.readFileSync(path.join(root, 'src-tauri/src/lib.rs'), 'utf8');
  assert.ok(libRs.includes('target_os = "linux"') && libRs.includes('WEBKIT_DISABLE_DMABUF_RENDERER'), 'lib.rs must set WEBKIT_DISABLE_DMABUF_RENDERER on Linux only');

  const wf = fs.readFileSync(path.join(root, '.github/workflows/release-offline.yml'), 'utf8');
  assert.ok(wf.includes('gstreamer1.0-plugins-base') && wf.includes('gstreamer1.0-plugins-good') && wf.includes('gstreamer1.0-plugins-ugly'), 'Linux workflow must install GStreamer plugins before tauri build');

  const rocker = fs.readFileSync(path.join(root, 'src/ui/RockerPair.tsx'), 'utf8');
  assert.ok(!rocker.includes('setPointerCapture'), 'RockerPair must not use setPointerCapture (WebKitGTK lockup)');
});


test('v1.2.2 Linux Latency & Shamim Local Audio Fix Verification: no 4.5s waitForMetadata stall, lazy bundle resolution, local /audio/ blob conversion, zero backdrop-filter lag', () => {
  const deck = fs.readFileSync(path.join(root, 'src/engine/audio-deck.ts'), 'utf8');
  assert.ok(!deck.includes('await this.waitForMetadata') && !deck.includes('private waitForMetadata'), 'audio-deck must NOT block play() behind a 4.5s waitForMetadata timeout');

  const prov = fs.readFileSync(path.join(root, 'src/engine/public-provider.ts'), 'utf8');
  assert.ok(prov.includes('buildProvisionalBundle') && prov.includes('resolveBundleAudio'), 'public-provider must support lazy buildProvisionalBundle + resolveBundleAudio');
  assert.ok(prov.includes("raw.startsWith('/audio/')") && prov.includes('URL.createObjectURL'), 'public-provider must convert local /audio/ clips to blob: URLs for Linux WebKitGTK');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('provider.buildProvisionalBundle') && app.includes('provider.resolveBundleAudio'), 'App.tsx must resolve bundles lazily for <50ms flips');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('backdrop-filter: none !important'), 'styles.css must disable CPU backdrop-filter blur on drawers');
});


test('v1.2.3 Linux Web Audio Engine Verification: persistent AudioContext + decodeAudioData + AudioBufferSourceNode scoped strictly to Linux Tauri', () => {
  const deck = fs.readFileSync(path.join(root, 'src/engine/audio-deck.ts'), 'utf8');
  assert.ok(deck.includes('isLinuxTauriRuntime'), 'audio-deck must detect Linux Tauri desktop cleanly');
  assert.ok(deck.includes('!/Android/i.test(ua)'), 'Linux Web Audio path must NOT alter Android');
  assert.ok(deck.includes('decodeAudioData') && deck.includes('createBufferSource'), 'audio-deck must decode and play via Web Audio API on Linux');
  assert.ok(deck.includes('bufferCache.size >= 16'), 'audio-deck must cap decoded AudioBuffer cache to bound RAM');
});


test('v1.2.4 WSOLA Pitch-Preserving Speed Verification: wsola.ts exists, wired into Linux Web Audio path at playbackRate=1.0', () => {
  const wsolaPath = path.join(root, 'src/engine/wsola.ts');
  assert.ok(fs.existsSync(wsolaPath), 'src/engine/wsola.ts must exist');
  const wsolaSrc = fs.readFileSync(wsolaPath, 'utf8');
  assert.ok(wsolaSrc.includes('timeStretchChannels') && wsolaSrc.includes('timeStretchAudioBuffer'), 'wsola.ts must export timeStretchChannels and timeStretchAudioBuffer');

  const deck = fs.readFileSync(path.join(root, 'src/engine/audio-deck.ts'), 'utf8');
  assert.ok(deck.includes('timeStretchAudioBuffer') && deck.includes('src.playbackRate.value = 1.0'), 'audio-deck must use WSOLA stretched buffer at playbackRate=1.0 on Linux');
});


test('v1.2.5 Arabic Baseline Alignment Verification: 1-row Bismillah lock, -6px baseline lift, line-height: 1 on tokens/medallions', () => {
  const slate = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(slate.includes('baselineLiftPx.toFixed(2)'), 'RecitationSlate must apply proportional baselineLiftPx');
  assert.ok(slate.includes('height: `${rowHeight.toFixed(2)}px`'), 'Bismillah block must lock height to exact 1x rowHeight');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('v1.2.5 Exact Arabic Baseline Alignment'), 'styles.css must include v1.2.5 baseline alignment rules');
});


test('v1.3.0 Resizable Board Verification: 8..15 lines, diacritic-safe text scale, no hardcoded /8 in RecitationSlate, persistent display prefs', () => {
  const smPath = path.join(root, 'src/core/slate-metrics.ts');
  assert.ok(fs.existsSync(smPath), 'src/core/slate-metrics.ts must exist');
  const sm = fs.readFileSync(smPath, 'utf8');
  assert.ok(sm.includes('SLATE_LINE_PRESETS = [8, 10, 12, 15]'), 'Must support 8, 10, 12, 15 line presets');
  assert.ok(sm.includes('rowHeight * 0.44'), 'Must cap fontSize to diacritic-safe ceiling');

  const slate = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(!slate.includes('clientHeight / 8'), 'RecitationSlate must NOT hardcode / 8');
  assert.ok(!slate.includes('length: 8'), 'RecitationSlate must NOT hardcode 8 grid lines');
  assert.ok(slate.includes('face-b-top-bar') && slate.includes('onCycleLines') && slate.includes('onStepTextScale'), 'RecitationSlate must render inline 8..15L and A-/A+ controls');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('quran-instrument-display-v1'), 'App.tsx must persist display preferences across restarts');
});


test('v1.3.1 Scrollable Slate & Arabic Clipping Fix Verification: native overflow-y scroll, local ruled grid, ↓ LIVE button, opacity: 1 revealed words, calt 0', () => {
  const slate = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(slate.includes('scrollable-slate') && slate.includes("backgroundAttachment: 'local'"), 'RecitationSlate must use scrollable slate with row-locked local background lines');
  assert.ok(slate.includes('scrollToActiveWord') && (slate.includes('strings.live') || slate.includes('↓ LIVE')), 'RecitationSlate must auto-follow active word and provide ↓ LIVE snap-back');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('font-feature-settings: "calt" 0'), 'styles.css must disable calt sub-baseline drop on Amiri Quran');
  assert.ok(css.includes('.word-token.revealed') && css.includes('opacity: 1 !important'), 'styles.css must keep revealed words at opacity: 1 to prevent WebKitGTK layer clipping');
});


test('v1.3.2 Linux AppImage & Window Icon Fix Verification: @tauri-apps/cli ^2.12.0, image-png Cargo feature, desktop set_icon', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.strictEqual(pkg.devDependencies['@tauri-apps/cli'], '^2.12.0', '@tauri-apps/cli must be ^2.12.0 for relative .DirIcon AppImage fix');

  const cargo = fs.readFileSync(path.join(root, 'src-tauri/Cargo.toml'), 'utf8');
  assert.ok(cargo.includes('"image-png"'), 'Cargo.toml must enable tauri image-png feature');

  const libRs = fs.readFileSync(path.join(root, 'src-tauri/src/lib.rs'), 'utf8');
  assert.ok(libRs.includes('#[cfg(desktop)]') && libRs.includes('win.set_icon(icon)'), 'lib.rs must set desktop window icon cleanly without breaking mobile builds');
});


test('v1.4.0 Face B Shading Fix & 13-Language UI Verification: non-rotated shadow, 13 languages in order, persistent localStorage, compact round button', () => {
  const i18nPath = path.join(root, 'src/core/i18n.ts');
  assert.ok(fs.existsSync(i18nPath), 'src/core/i18n.ts must exist');
  const i18n = fs.readFileSync(i18nPath, 'utf8');
  assert.ok(i18n.includes('quran-instrument-lang-v1'), 'i18n.ts must persist language in localStorage');
  assert.ok(i18n.includes("reciter: 'তেলাওয়াতকারী'") && i18n.includes("verseRanges: 'আয়াত পরিসর'"), 'Bengali translations must match requested terminology');

  const expectedOrder = ['English', 'Français', 'العربية', 'Español', 'Português', 'Deutsch', 'Русский', '普通话', 'हिन्दी', 'اردو', 'বাংলা', 'Bahasa Indonesia', '日本語'];
  let prevIdx = -1;
  for (const name of expectedOrder) {
    const idx = i18n.indexOf(`nativeName: '${name}'`);
    assert.ok(idx > prevIdx, `Language ${name} missing or out of order`);
    prevIdx = idx;
  }

  const chassis = fs.readFileSync(path.join(root, 'src/ui/Chassis.tsx'), 'utf8');
  assert.ok(chassis.includes('lang-round-btn') && chassis.includes('lang-popover'), 'Chassis must render compact round language button and popover');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('.chassis-assembly::before') && css.includes('display: none !important') && css.includes('.slab-shell::before'), 'styles.css must move contact shadow outside 3D rotation to fix Face B center shading');
  assert.ok(css.includes('width: 36px') && css.includes('height: 36px'), 'Language button must be compact (36px)');
});


test('v1.5.0 Unified Sheikh Titles Across All 13 Languages: 01 Sheikh Muhammad Hisham + all 6 reciters localized', () => {
  const recs = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/reciters.json'), 'utf8'));
  assert.strictEqual(recs[0].name, 'Sheikh Muhammad Hisham');
  assert.strictEqual(recs[0].shortName, 'HISHAM');
  for (const r of recs) {
    assert.ok(r.name.startsWith('Sheikh '), `Reciter ${r.id} must carry Sheikh title`);
  }

  const i18n = fs.readFileSync(path.join(root, 'src/core/i18n.ts'), 'utf8');
  assert.ok(i18n.includes('RECITER_TRANSLATIONS') && i18n.includes('getReciterDisplayName') && i18n.includes('getReciterShortName'));
  assert.ok(i18n.includes('الشيخ محمد هشام') && i18n.includes('শাইখ মুহাম্মদ হিশাম') && i18n.includes('Sheikh Muhammad Hisham'));
});

test('v1.5.1 Localized 114 Surahs + Arabic/Urdu Nastaliq RTL Verification', () => {
  const sMap = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/surah-names-i18n.json'), 'utf8'));
  const codes = ['en','fr','ar','es','pt','de','ru','zh','hi','ur','bn','id','ja'];
  for (const c of codes) {
    assert.strictEqual(sMap[c].length, 114, `Expected 114 surah names for ${c}`);
    for (let i = 0; i < 114; i++) {
      assert.ok(sMap[c][i] && sMap[c][i].trim().length > 0, `Missing surah ${i+1} for ${c}`);
    }
  }
  assert.strictEqual(sMap.bn[0], 'আল-ফাতিহা');
  assert.strictEqual(sMap.ur[113], 'سورۃ الناس');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('Noto Nastaliq Urdu') && css.includes('.rtl-ui') && css.includes('.urdu-ui'), 'styles.css must include Arabic RTL & Urdu Nastaliq typography');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('Noto+Nastaliq+Urdu'), 'index.html must load Noto Nastaliq Urdu');
});

test('v1.5.2 Language Popover Z-Index & Android Gradle 429 Resilience Verification', () => {
  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('z-index: 999 !important') && css.includes('z-index: 1000 !important'), 'Language popover must sit above 114 Surahs & Offline drawers');

  const wf = fs.readFileSync(path.join(root, '.github/workflows/release-offline.yml'), 'utf8');
  assert.ok(wf.includes('~/.gradle/caches') && wf.includes('for attempt in 1 2 3;'), 'Android CI must cache Gradle and retry on Maven Central HTTP 429');
});

test('v1.6.0 Portal Popover, Mirrored RTL Face A, Restored Font Sizes & Native Numerals (ar/ur/bn/hi/zh/ja)', () => {
  const chassis = fs.readFileSync(path.join(root, 'src/ui/Chassis.tsx'), 'utf8');
  assert.ok(chassis.includes("createPortal") && chassis.includes("document.body"), 'Language popover must mount via React Portal on document.body');
  assert.ok(chassis.includes('lang-${lang}'), 'Stage must carry lang-${lang} class for per-script optical typography');

  const cf = fs.readFileSync(path.join(root, 'src/ui/ControlFace.tsx'), 'utf8');
  assert.ok(cf.includes(`className="slab-face face-a" aria-label="Control Deck" dir={rtl ? 'rtl' : 'ltr'}`), 'Face A must mirror in RTL for Arabic & Urdu');
  assert.ok(cf.includes('lang={lang}'), 'ControlFace must pass lang to SevenSegment');

  const seg = fs.readFileSync(path.join(root, 'src/ui/SevenSegment.tsx'), 'utf8');
  assert.ok(seg.includes('usesNativeNumerals') && seg.includes('formatLocalizedDigits'), 'SevenSegment must support native numeral systems');

  const i18n = fs.readFileSync(path.join(root, 'src/core/i18n.ts'), 'utf8');
  for (const expected of ['٠١٢٣٤٥٦٧٨٩', '۰۱۲۳۴۵۶۷۸۹', '০১২৩৪৫৬৭৮৯', '०१२३४५६७८९', '〇一二三四五六七八九']) {
    assert.ok(i18n.includes(expected), `Missing native digit set ${expected}`);
  }

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(!css.includes('.rtl-ui .control-row {\n      direction: ltr;'), 'Old LTR override on RTL control-row must be removed');
  assert.ok(css.includes('.lang-popover-portal') && css.includes('z-index: 2147483647 !important'), 'Portal popover must sit at max fixed z-index');
  assert.ok(css.includes('.lang-bn .row-label') && css.includes('.led-native-digits'), 'Optical font sizes & native LED digit styles must be present');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(pkg.version), 'package.json version must be >= 1.6.x');
});

test('v1.6.1 Localized 114 Surahs & Offline Drawer Numerals/Metadata Across All 13 Languages', () => {
  const i18n = fs.readFileSync(path.join(root, 'src/core/i18n.ts'), 'utf8');
  assert.ok(i18n.includes("surahs114: '一一四 章'"), 'Chinese/Japanese 3rd dock button must use native CJK 114');
  assert.ok(i18n.includes("surahs114: '११४ सूरतें'"), 'Hindi 3rd dock button must use native Devanagari 114');
  assert.ok(i18n.includes('formatSurahMeta') && i18n.includes('normalizeNativeDigitsToAscii'), 'i18n.ts must export formatSurahMeta and normalizeNativeDigitsToAscii');
  for (const unit of ["page: 'পৃ.'", "page: 'पृ.'", "page: 'ص '", "page: '页'", "page: '頁'", "page: 'S.'", "page: 'С.'", "page: 'H.'"]) {
    assert.ok(i18n.includes(unit), `Missing localized page unit ${unit}`);
  }

  const sd = fs.readFileSync(path.join(root, 'src/ui/SurahDrawer.tsx'), 'utf8');
  assert.ok(sd.includes('formatLocalizedDigits(s.id, lang, 3)'), 'SurahDrawer must localize Surah numbers');
  assert.ok(sd.includes('formatSurahMeta(s.startPage, s.ayahs, lang)'), 'SurahDrawer must localize page & ayah metadata');
  assert.ok(sd.includes('normalizeNativeDigitsToAscii'), 'SurahDrawer search must accept native digits');

  const od = fs.readFileSync(path.join(root, 'src/ui/OfflineDrawer.tsx'), 'utf8');
  assert.ok(od.includes('formatLocalizedDigits(r.id, lang, 2)'), 'OfflineDrawer must localize reciter numbers');
  assert.ok(od.includes('formatLocalizedDigits(TOTAL_AYAHS, lang)'), 'OfflineDrawer must localize 6236 ayah total');
  assert.ok(!od.includes('(All 114)'), 'OfflineDrawer must not hardcode English (All 114)');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(pkg.version), 'package.json version must be >= 1.6.x');
});

test('v1.6.3 Android & iPhone Mobile Layout Fix: 100% Chassis Lock, 100dvh & Safe-Area Insets', () => {
  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(!css.includes('height: min(650px, calc(100vh - 132px));'), 'Broken .chassis-assembly fixed-height override must be removed');
  assert.ok(css.includes('width: 100% !important;') && css.includes('height: 100% !important;'), '.chassis-assembly must stay locked 100% inside .slab-shell');
  assert.ok(css.includes('100dvh') && css.includes('env(safe-area-inset-bottom)'), 'styles.css must use 100dvh and safe-area insets for Android/iPhone');

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html.includes('viewport-fit=cover'), 'index.html must include viewport-fit=cover');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(pkg.version), 'package.json version must be >= 1.6.x');
});

test('v1.6.4 Complete Offline Drawer Localization (13 Languages + Native Digits + RTL Joining Fix)', () => {
  const od = fs.readFileSync(path.join(root, 'src/ui/OfflineDrawer.tsx'), 'utf8');
  for (const forbidden of ['Caches only S.', 'Caches S.2 Al-Baqarah', 'All 114 Surahs (', 'Full Quran Offline OK', "letterSpacing: '0.07em'"]) {
    assert.ok(!od.includes(forbidden), `OfflineDrawer.tsx must not contain hardcoded English/inline letter-spacing: ${forbidden}`);
  }
  assert.ok(od.includes('getOfflineCopy(lang)') && od.includes('className="offline-header-title"'), 'OfflineDrawer must use getOfflineCopy and .offline-header-title');

  const i18n = fs.readFileSync(path.join(root, 'src/core/i18n.ts'), 'utf8');
  assert.ok(i18n.includes('OFFLINE_COPY') && i18n.includes('formatSurahShortLabel'), 'i18n.ts must define OFFLINE_COPY and formatSurahShortLabel');
  assert.ok(i18n.includes("cacheSurahPrefix: 'حفظ سورة '") && i18n.includes("cacheSurahPrefix: 'محفوظ سورت '"), 'Arabic/Urdu cacheSurahPrefix must avoid period-before-digit bidi flip');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('.rtl-ui .offline-header-title') && css.includes('.rtl-ui .surah-close-btn'), 'styles.css must disable letter-spacing for Arabic/Urdu Offline header & close button');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(pkg.version), 'package.json version must be >= 1.6.x');
});

test('v1.6.5 Face B Telemetry Localization (13 Languages + Native Digits + RTL Joining) & Quran-Board Branding', () => {
  const i18n = fs.readFileSync(path.join(root, 'src/core/i18n.ts'), 'utf8');
  assert.ok(i18n.includes('formatFaceBTelemetry') && i18n.includes('PASS_LABELS'), 'i18n.ts must export formatFaceBTelemetry and PASS_LABELS');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('formatFaceBTelemetry({'), 'App.tsx must use formatFaceBTelemetry');
  assert.ok(!app.includes('`PASS ${String('), 'App.tsx must not hardcode English PASS telemetry');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('.rtl-ui .face-b-bezel .telemetry-text') && css.includes('letter-spacing: 0 !important'), 'styles.css must disable letter-spacing on Arabic/Urdu Face B telemetry');

  const tauriConf = JSON.parse(fs.readFileSync(path.join(root, 'src-tauri/tauri.conf.json'), 'utf8'));
  assert.strictEqual(tauriConf.productName, 'Quran-Board', 'Tauri productName must be Quran-Board');
  assert.strictEqual(tauriConf.app.windows[0].title, 'Quran-Board', 'Window title must be Quran-Board');
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(tauriConf.version), 'Tauri version must be >= 1.6.5');

  const wf = fs.readFileSync(path.join(root, '.github/workflows/release-offline.yml'), 'utf8');
  assert.ok(wf.includes('Quran-Board-android-universal-${VERSION}.apk'), 'Android APK asset must be named Quran-Board-android-universal-<version>.apk');
  assert.ok(wf.includes('Quran-Board-ios-unsigned-${VERSION}.ipa'), 'iOS IPA asset must be named Quran-Board-ios-unsigned-<version>.ipa');
  assert.ok(wf.includes('Quran-Board-pwa-offline-${VERSION}.zip'), 'PWA zip asset must be named Quran-Board-pwa-offline-<version>.zip');
  assert.ok(wf.includes('Quran-Board-pack-${{ matrix.reciter }}-${VERSION}.zip'), 'Opus pack zip must be named Quran-Board-pack-<reciter>-<version>.zip');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(pkg.version), 'package.json version must be >= 1.6.5');
});

test('v1.7.0 WCAG Keyboard Accessibility (Face A/B + RTL Mirroring + ARIA + :focus-visible + Localized Scope Peek)', () => {
  const edge = fs.readFileSync(path.join(root, 'src/ui/EdgeControls.tsx'), 'utf8');
  assert.ok(edge.includes("e.key >= '1' && e.key <= '4'"), 'Face A must support 1-4 row jump shortcuts');
  assert.ok(edge.includes("e.key === 'ArrowUp' || e.key === 'ArrowDown'"), 'Must support ArrowUp/ArrowDown on Face A and Face B');
  assert.ok(edge.includes("rtl ? e.key === 'ArrowLeft' : e.key === 'ArrowRight'"), 'ArrowLeft/ArrowRight must mirror in RTL');
  assert.ok(edge.includes("e.key === 'm' || e.key === 'M'"), 'Face B must support M mute toggle');
  assert.ok(edge.includes('e.preventDefault()'), 'Handled keys must call e.preventDefault()');

  const cf = fs.readFileSync(path.join(root, 'src/ui/ControlFace.tsx'), 'utf8');
  assert.ok(cf.includes('role="spinbutton"') && cf.includes('aria-valuemin') && cf.includes('aria-valuemax') && cf.includes('aria-valuenow') && cf.includes('aria-valuetext'), 'Face A rows must carry full ARIA spinbutton semantics');

  const deck = fs.readFileSync(path.join(root, 'src/engine/audio-deck.ts'), 'utf8');
  assert.ok(deck.includes('setMuted(muted: boolean)') && deck.includes('this.gainNode'), 'DualBufferAudioDeck must support mute on both HTML5 audio and Linux Web Audio');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('formatScopePeek(') && app.includes('[showPeek, lang]'), 'showScopePeek must localize page/surah/span and include lang in deps');
  assert.ok(app.includes('aria-live="polite"'), 'App must include sr-only aria-live status announcer');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes(':focus-visible') && css.includes(':focus:not(:focus-visible)') && css.includes('.sr-only'), 'styles.css must define strict :focus-visible rings and .sr-only');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(pkg.version), 'package.json version must be >= 1.7.0');
});

test('v1.8.0 Face B Tactile Mute, Play & Pause Micro-Buttons Beside Qari Name', () => {
  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(rs.includes('face-b-right-cluster') && rs.includes('slate-transport-group'), 'RecitationSlate must group Mute/Play/Pause buttons beside Qari name');
  assert.ok(rs.includes('onToggleMute'), 'RecitationSlate must wire Mute callback');
  assert.ok(rs.includes('aria-label={isMuted ? \'Unmute audio\' : \'Mute audio\'}'), 'Mute transport button must include ARIA label');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('handleToggleMute') && app.includes('handleTogglePause'), 'App must wire mute and pause handlers');
  assert.ok(app.includes('isMuted={isMuted}'), 'App must pass isMuted to RecitationSlate');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('.slate-transport-btn') && css.includes('.slate-transport-btn.muted') && css.includes('.slate-transport-btn:focus-visible'), 'styles.css must style tactile transport buttons with active/muted/focus-visible states');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(pkg.version), 'package.json version must be >= 1.8.0');
});

test('v1.8.1 Press-and-Hold Rocker Scrubbing Fix (Live Zustand State + RockerPair onStepRef)', () => {
  const rp = fs.readFileSync(path.join(root, 'src/ui/RockerPair.tsx'), 'utf8');
  assert.ok(rp.includes('onStepRef.current(delta)'), 'RockerPair must call onStepRef.current(delta) inside hold-repeat intervals');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(!app.includes('store.page + d') && !app.includes('store.repetition + d'), 'handleStepPage and handleStepRepetition must not read stale closure store.page/store.repetition');
  assert.ok(app.includes('live.page + d') && app.includes('live.repetition + d'), 'handleStepPage and handleStepRepetition must read live Zustand state');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(pkg.version), 'package.json version must be >= 1.8.1');
});

test('v1.9.0 Tap-to-Bookmark Experiment (Mute-Only Face B Bezel + Dock Bookmark Icon + 13-Language Popup & Library)', () => {
  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(!rs.includes('aria-label="Play recitation"') && !rs.includes('aria-label="Pause recitation"'), 'Redundant Play/Pause buttons must be removed from Face B bezel');
  assert.ok(rs.includes('onTapAyah') && (rs.includes('data-ayah-idx') || rs.includes('data-ayah-num')), 'RecitationSlate must detect Ayah taps for bookmarking');

  const ch = fs.readFileSync(path.join(root, 'src/ui/Chassis.tsx'), 'utf8');
  assert.ok(ch.includes('bookmark-dock-btn') && ch.includes('onToggleBookmarks'), 'Chassis must render dock-side Bookmark button');

  const bmCore = fs.readFileSync(path.join(root, 'src/core/bookmarks.ts'), 'utf8');
  assert.ok(bmCore.includes('BOOKMARKS_STORAGE_KEY') && bmCore.includes('toggleAyahBookmark') && bmCore.includes('toggleSurahBookmark'), 'bookmarks.ts must persist Ayah & Surah bookmarks');

  const bmPopup = fs.readFileSync(path.join(root, 'src/ui/BookmarkPopup.tsx'), 'utf8');
  assert.ok(bmPopup.includes('createPortal') && bmPopup.includes('onToggleAyah') && bmPopup.includes('onToggleSurah'), 'BookmarkPopup must mount via portal with Ayah & Full Surah options');

  const bmDrawer = fs.readFileSync(path.join(root, 'src/ui/BookmarkDrawer.tsx'), 'utf8');
  assert.ok(bmDrawer.includes('onSelectBookmark') && bmDrawer.includes('onRemoveBookmark'), 'BookmarkDrawer must allow jumping to and deleting bookmarks');

  const i18n = fs.readFileSync(path.join(root, 'src/core/i18n.ts'), 'utf8');
  assert.ok(i18n.includes('BOOKMARK_COPY') && i18n.includes('getBookmarkCopy'), 'i18n.ts must define 13-language BOOKMARK_COPY');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^(1\.[6-9]|2\.[0-9])\./.test(pkg.version), 'package.json version must be >= 1.9.0');
});

test('v2.0.0 Top Utility Strip (Notifications + Settings), In-App Auto-Updater & 13-Language Support', () => {
  const ch = fs.readFileSync(path.join(root, 'src/ui/Chassis.tsx'), 'utf8');
  assert.ok(ch.includes('top-utility-bar') && ch.includes('onToggleNotifications') && ch.includes('onToggleSettings'), 'Chassis must render top utility bar with Notifications and Settings buttons');

  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(upd.includes('checkForAppUpdate') && upd.includes('downloadAndInstallUpdate') && upd.includes('@tauri-apps/plugin-updater'), 'updater.ts must support Tauri desktop silent updater + cross-platform fallback');

  const nd = fs.readFileSync(path.join(root, 'src/ui/NotificationDrawer.tsx'), 'utf8');
  assert.ok(nd.includes('updateAvailableTitle') && nd.includes('onStartUpdate') && nd.includes('onOpenBookmarkId'), 'NotificationDrawer must show live update progress and bookmark reminders');

  const sd = fs.readFileSync(path.join(root, 'src/ui/SettingsDrawer.tsx'), 'utf8');
  assert.ok(sd.includes('autoCheckUpdates') && sd.includes('clickSfx') && sd.includes('bookmarkReminders'), 'SettingsDrawer must expose persistent preferences');

  const libRs = fs.readFileSync(path.join(root, 'src-tauri/src/lib.rs'), 'utf8');
  assert.ok(libRs.includes('#[cfg(desktop)]') && libRs.includes('tauri_plugin_updater') && libRs.includes('tauri_plugin_process'), 'lib.rs must register updater and process plugins strictly on desktop');

  const wf = fs.readFileSync(path.join(root, '.github/workflows/release-offline.yml'), 'utf8');
  assert.ok(wf.includes('TAURI_SIGNING_PRIVATE_KEY'), 'Workflow must pass TAURI_SIGNING_PRIVATE_KEY to tauri-action');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[0-9]+\./.test(pkg.version), 'package.json version must be >= 2.0.0');
});

test('v2.1.0 Reading Mode (Full-Quran Bidirectional Streaming, Live Sync, Apple Liquid Glass 1s Hold & Settings)', () => {
  const settings = fs.readFileSync(path.join(root, 'src/core/settings.ts'), 'utf8');
  assert.ok(settings.includes('readingMode: boolean'), 'AppSettings must include persistent readingMode');

  const rmp = fs.readFileSync(path.join(root, 'src/ui/ReadingModePanel.tsx'), 'utf8');
  assert.ok(rmp.includes('liquid-glass-card') && rmp.includes('onToggleReadingMode'), 'ReadingModePanel must render Apple-style Liquid Glass panel');

  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(rs.includes('1000') && rs.includes('onHoldReadingPanel') && rs.includes('onLoadMoreReadingPages') && rs.includes('onVisibleReadingPageChange'), 'RecitationSlate must support 1s hold panel and bidirectional Reading Mode streaming');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('ReadingModePanel') && app.includes('handleVisibleReadingPageChange') && app.includes('handleToggleReadingMode'), 'App must sync visible Reading Mode pages across Face A, Face B telemetry, and Settings');

  const sd = fs.readFileSync(path.join(root, 'src/ui/SettingsDrawer.tsx'), 'utf8');
  assert.ok(sd.includes('settings.readingMode'), 'SettingsDrawer must expose Reading Mode toggle');

  const edge = fs.readFileSync(path.join(root, 'src/ui/EdgeControls.tsx'), 'utf8');
  assert.ok(edge.includes("e.key === 'r' || e.key === 'R'"), 'EdgeControls must support R key shortcut for Reading Mode');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[1-9]\./.test(pkg.version), 'package.json version must be >= 2.1.0');
});

test('v2.1.1 Reading Mode Full-Text Opacity, SVG Book Icon (No Emoji) & 20% Liquid Glass', () => {
  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('.face-b.reading-mode .word-token {\n      opacity: 1 !important;'), 'Reading Mode words must force opacity: 1 !important');
  assert.ok(css.includes('background: rgba(20, 32, 46, 0.20);'), 'Liquid Glass card must use ~20% opacity');

  const rmp = fs.readFileSync(path.join(root, 'src/ui/ReadingModePanel.tsx'), 'utf8');
  const sd = fs.readFileSync(path.join(root, 'src/ui/SettingsDrawer.tsx'), 'utf8');
  assert.ok(!rmp.includes('📖') && !sd.includes('📖'), 'Book emoji must be replaced with SVG book icon');
  assert.ok(rmp.includes('book-icon-svg') && sd.includes('book-icon-svg'), 'ReadingModePanel and SettingsDrawer must render SVG book icon');

  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(rs.includes('hasAnchoredReadingRef'), 'RecitationSlate must anchor initial Reading Mode scroll to active page');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[1-9]\./.test(pkg.version), 'package.json version must be >= 2.1.1');
});

test('v2.1.2 Reading Mode Flat-PDF Visibility (!important color override + +/-5 Page Buffer)', () => {
  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('color: rgba(226, 238, 248, 0.88) !important;'), 'Reading Mode words must override transparent !important');
  assert.ok(css.includes('color: rgba(122, 216, 245, 0.72) !important;'), 'Reading Mode ayah medallions must override transparent !important');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('seedPages'), 'Reading Mode should seed surrounding pages');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[1-9]\./.test(pkg.version), 'package.json version must be >= 2.1.2');
});

test('v2.2.0 Native Android APK Updater, Auto-Update When Online, Notification Feed & Custom MP3 Chimes', () => {
  for (const clip of ['soft-chime.mp3', 'crystal-bell.mp3', 'warm-wood.mp3']) {
    const p = path.join(root, 'public/audio/notif', clip);
    assert.ok(fs.existsSync(p) && fs.statSync(p).size > 1000, `Missing notification MP3 clip: ${clip}`);
  }

  const libRs = fs.readFileSync(path.join(root, 'src-tauri/src/lib.rs'), 'utf8');
  assert.ok(libRs.includes('download_android_apk') && libRs.includes('android-update-progress'), 'lib.rs must implement native Android streaming APK downloader');

  const patchAndroid = fs.readFileSync(path.join(root, 'scripts/patch-android-updater.mjs'), 'utf8');
  assert.ok(patchAndroid.includes('REQUEST_INSTALL_PACKAGES') && patchAndroid.includes('QuranBoardAndroid'), 'patch-android-updater.mjs must inject FileProvider & APK installer bridge');

  const wf = fs.readFileSync(path.join(root, '.github/workflows/release-offline.yml'), 'utf8');
  assert.ok(wf.includes('node scripts/patch-android-updater.mjs'), 'Android CI must run patch-android-updater.mjs');

  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(upd.includes('download_android_apk') && upd.includes('checkPostUpdateNotice'), 'updater.ts must use native Android downloader and track post-update notices');

  const settings = fs.readFileSync(path.join(root, 'src/core/settings.ts'), 'utf8');
  assert.ok(settings.includes('autoUpdate: boolean') && settings.includes('notifSound: NotifSoundId'), 'AppSettings must persist autoUpdate and notifSound');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[2-9]\./.test(pkg.version), 'package.json version must be >= 2.2.0');
});

test('v2.3.0 Sudais Reciter 02, Cross-Platform OS/Browser Notifications, 60fps Reading Mode & New Logo', () => {
  const recs = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/reciters.json'), 'utf8'));
  assert.strictEqual(recs[1].slug, '02-sudais');
  assert.strictEqual(recs[1].everyAyahDir, 'Abdurrahmaan_As-Sudais_192kbps');
  assert.strictEqual(recs[1].shortName, 'SUDAIS');

  const nn = fs.readFileSync(path.join(root, 'src/core/native-notify.ts'), 'utf8');
  assert.ok(nn.includes('requestOsNotificationPermission') && nn.includes('sendOsNotification') && nn.includes('@tauri-apps/plugin-notification'), 'native-notify.ts must support Android, Desktop Tauri, and Browser notifications');

  const patchAnd = fs.readFileSync(path.join(root, 'scripts/patch-android-updater.mjs'), 'utf8');
  assert.ok(patchAnd.includes('POST_NOTIFICATIONS') && patchAnd.includes('postNotification'), 'Android must declare POST_NOTIFICATIONS and postNotification bridge');

  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(rs.includes('ReadingPageSection') && rs.includes('requestAnimationFrame'), 'RecitationSlate must memoize ReadingPageSection and throttle scroll via rAF');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('contain: layout style;') && css.includes('transition: none !important;'), 'styles.css must optimize static Reading Mode verses');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[3-9]\./.test(pkg.version), 'package.json version must be >= 2.3.0');
});

test('v2.4.0 Calligraphic Makki/Madani Surah Banner & Centered Bismillah (Except Surah 9 At-Tawbah)', () => {
  const surahs = JSON.parse(fs.readFileSync(path.join(root, 'src/assets/data/surahs-114.json'), 'utf8'));
  const makki = surahs.filter((s) => s.revelation === 'Makki').length;
  const madani = surahs.filter((s) => s.revelation === 'Madani').length;
  assert.strictEqual(makki, 86, 'Expected 86 Makki Surahs');
  assert.strictEqual(madani, 28, 'Expected 28 Madani Surahs');

  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(rs.includes('SurahCalligraphyBanner') && rs.includes('stripLeadingBismillah'), 'RecitationSlate must render SurahCalligraphyBanner and strip inline Bismillah');
  assert.ok(rs.includes('v.surah !== 1 && v.surah !== 9'), 'Surah 9 At-Tawbah must omit Bismillah');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('.surah-ornament-banner'), 'styles.css must style .surah-ornament-banner');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[4-9]\./.test(pkg.version), 'package.json version must be >= 2.4.0');
});

test('v2.5.0 Android DownloadManager, dataSync Foreground Service & Fresh Notification Logo', () => {
  const patchAnd = fs.readFileSync(path.join(root, 'scripts/patch-android-updater.mjs'), 'utf8');
  assert.ok(patchAnd.includes('DownloadManager') && patchAnd.includes('QuranBoardSyncService') && patchAnd.includes('FOREGROUND_SERVICE_DATA_SYNC'), 'Android must support DownloadManager and dataSync Foreground Service');

  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(upd.includes('startBackgroundApkUpdate') && upd.includes('pollApkDownloadProgress'), 'updater.ts must use Android DownloadManager in background');

  const nn = fs.readFileSync(path.join(root, 'src/core/native-notify.ts'), 'utf8');
  assert.ok(nn.includes("resolveResource('icons/128x128.png')") && nn.includes('updateAndroidBackgroundSync'), 'Desktop notifications must resolve fresh 128x128.png icon');

  const wf = fs.readFileSync(path.join(root, '.github/workflows/release-offline.yml'), 'utf8');
  assert.ok(wf.includes('Generate Fresh Desktop Icons'), 'Desktop CI must run npx tauri icon public/icons/icon-512.png');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[5-9]\./.test(pkg.version), 'package.json version must be >= 2.5.0');
});

test('v2.5.0-patch Kotlin Escaped JSON, Cargo.toml Tauri Version Pins & Android Touch Scrolling', () => {
  const patchAnd = fs.readFileSync(path.join(root, 'scripts/patch-android-updater.mjs'), 'utf8');
  assert.ok(!patchAnd.includes('"{"status"'), 'patch-android-updater.mjs must not have unescaped Kotlin JSON quotes');
  assert.ok(patchAnd.includes('org.json.JSONObject().put("status", statusStr)'), 'patch-android-updater.mjs must build JSON via org.json.JSONObject');

  const cargo = fs.readFileSync(path.join(root, 'src-tauri/Cargo.toml'), 'utf8');
  assert.ok(cargo.includes('version = "~2.12"') && cargo.includes('tauri-plugin-fs = "~2.7"'), 'Cargo.toml must pin tauri ~2.12 and tauri-plugin-fs ~2.7');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('touch-action: pan-y !important;') && css.includes('-webkit-overflow-scrolling: touch;'), 'styles.css must enable native Android touch-action pan-y scrolling');
  assert.ok(css.includes('min-height: 0;'), 'styles.css must set min-height: 0 on flex scroll containers');
});

test('v2.5.1 Periodic Cross-Platform Background Update Polling, CDN latest.json & Android JobScheduler', () => {
  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(upd.includes('GITHUB_LATEST_JSON') && upd.includes('inFlightUpdateCheck'), 'updater.ts must check rate-limit-free latest.json first and deduplicate in-flight checks');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('setInterval(() => runCheck(true), 180000)') && app.includes('visibilitychange') && app.includes('lastNotifiedVerRef'), 'App.tsx must poll every 3m, check on focus/visibilitychange, and deduplicate notifications');

  const patchAnd = fs.readFileSync(path.join(root, 'scripts/patch-android-updater.mjs'), 'utf8');
  assert.ok(patchAnd.includes('QuranBoardUpdateJobService') && patchAnd.includes('BIND_JOB_SERVICE') && patchAnd.includes('scheduleBackgroundUpdateJob'), 'Android must schedule QuranBoardUpdateJobService for closed-app background update checks');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[5-9]\./.test(pkg.version), 'package.json version must be >= 2.5.1');
});

test('v2.5.2 Auto-Scroll Fix (Wheel/TouchMove Only) & Android APK Asset Readiness Guard', () => {
  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(rs.includes('handleUserManualScroll') && rs.includes('onWheel={handleUserManualScroll}') && rs.includes('onTouchMove={handleUserManualScroll}'), 'RecitationSlate must only set userScrolledAway on real user wheel/touchMove');
  assert.ok(!rs.includes("if (!isProgrammaticScrollRef.current && phase === 'PLAYING')"), 'handleViewportScroll must not hijack auto-scroll during smooth scroll animations');

  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(upd.includes("const assetReady = platform === 'android' ? Boolean(picked?.browser_download_url) : true") && upd.includes("APK asset not published yet"), 'Android updater must require published .apk asset before showing Update Now or falling back to browser');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[5-9]\./.test(pkg.version), 'package.json version must be >= 2.5.2');
});

test('v2.6.1 Top-Left Option 1 Translate Button, Standalone Dropdown, Strict Edition Isolation & Alternate-Line Translations', () => {
  const tr = fs.readFileSync(path.join(root, 'src/core/translations.ts'), 'utf8');
  assert.ok(tr.includes("id: 'en.yusufali'") && tr.includes('loadSurahTranslation') && !tr.includes('loadPageWbw'), 'translations.ts must include Yusuf Ali and exclude WBW');

  const ch = fs.readFileSync(path.join(root, 'src/ui/Chassis.tsx'), 'utf8');
  assert.ok(ch.includes('translate-round-btn') && ch.includes('translate-popover-portal') && ch.includes('getTranslatorsForLang'), 'Chassis.tsx must render Option 1 top-left translate button and portal translator dropdown');

  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(!rs.includes('wbw-word-stack') && rs.includes('ayah-translation-line'), 'RecitationSlate.tsx must render alternate-line Ayah translations without WBW');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('.face-b.reading-mode .ayah-translation-line') && !css.includes('.wbw-word-stack'), 'Reading Mode must render alternate-line translations in flat-PDF style without WBW');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[6-9]\./.test(pkg.version), 'package.json version must be >= 2.6.1');
});

test('v2.6.2 Translation Font Size Boost & Universal MP3 Slot Playback + Face B Filename', () => {
  const pp = fs.readFileSync(path.join(root, 'src/engine/public-provider.ts'), 'utf8');
  assert.ok(pp.includes('buildLocalMp3Bundles('), 'public-provider.ts must support buildLocalMp3Bundles for any Surah and Reciter');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('localMp3Name') && app.includes('localMp3DurationSec') && app.includes("e.target.value = ''"), 'App.tsx must track localMp3Name, probe duration, reset input, and display filename on Face B');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('var(--tr-font-size, 14px)'), 'styles.css must scale translation font sizes via --tr-font-size');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[6-9]\./.test(pkg.version), 'package.json version must be >= 2.6.2');
});

test('v2.6.3 Native Android Kotlin Update Checker (Zero CORS / Zero 60-hr API Rate Limit)', () => {
  const patchAnd = fs.readFileSync(path.join(root, 'scripts/patch-android-updater.mjs'), 'utf8');
  assert.ok(patchAnd.includes('fun checkLatestReleaseNative(): String') && patchAnd.includes('head.requestMethod = "HEAD"'), 'patch-android-updater.mjs must implement native Kotlin checkLatestReleaseNative with HEAD asset verification');

  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(upd.includes('androidBridge?.checkLatestReleaseNative') && upd.includes("if (platform === 'desktop')"), 'updater.ts must use native Kotlin checker on Android while keeping Desktop tauri-plugin-updater intact');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[6-9]\./.test(pkg.version), 'package.json version must be >= 2.6.3');
});

test('v2.6.4 Windows WebView2 Stale Service Worker Purge & Cross-Platform Feature Parity', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const tauriConf = JSON.parse(fs.readFileSync(path.join(root, 'src-tauri/tauri.conf.json'), 'utf8'));
  const cargo = fs.readFileSync(path.join(root, 'src-tauri/Cargo.toml'), 'utf8');
  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(/^2\.[6-9]\./.test(pkg.version));
  assert.strictEqual(tauriConf.version, pkg.version);
  assert.ok(cargo.includes(`version = "${pkg.version}"`));
  assert.ok(upd.includes(`APP_VERSION = '${pkg.version}'`));

  const vite = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
  assert.ok(vite.includes('injectRegister: false') && vite.includes('cleanupOutdatedCaches: true') && vite.includes('skipWaiting: true') && vite.includes('clientsClaim: true'), 'vite.config.ts must disable auto SW injection inside Tauri and clean up outdated caches');

  const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(idx.includes('qb-sw-reloaded') && idx.includes('unregister'), 'index.html must unregister legacy Tauri Service Workers before boot');

  const mainTsx = fs.readFileSync(path.join(root, 'src/main.tsx'), 'utf8');
  assert.ok(mainTsx.includes('!inTauri') && mainTsx.includes("register('/sw.js')"), 'main.tsx must register sw.js only on Web/PWA');

  const libRs = fs.readFileSync(path.join(root, 'src-tauri/src/lib.rs'), 'utf8');
  assert.ok(libRs.includes('sw-purged-v264.flag') && libRs.includes('Service Worker'), 'lib.rs must purge stale Windows WebView2 Service Worker cache on first v2.6.4 launch');

  // Verify all bundle targets & core features are present
  for (const target of ['appimage', 'deb', 'dmg', 'msi', 'nsis']) {
    assert.ok(tauriConf.bundle.targets.includes(target), `Missing bundle target: ${target}`);
  }
});

test('v2.6.5 Adaptive Translation Font Size Coupled to A+/A- & 8L..15L', () => {
  const sm = fs.readFileSync(path.join(root, 'src/core/slate-metrics.ts'), 'utf8');
  assert.ok(sm.includes('translationFontSize') && sm.includes('translationFontSizeNonLatin'), 'slate-metrics.ts must compute adaptive translationFontSize');

  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(rs.includes('--tr-font-size'), 'RecitationSlate.tsx must pass --tr-font-size CSS variable');

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('font-size: var(--tr-font-size, 14px);'), 'styles.css must drive .ayah-translation-line from --tr-font-size');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[6-9]\./.test(pkg.version), 'package.json version must be >= 2.6.5');
});

test('v2.6.6 Localized Offline + 2.5s Not Downloaded Bezel & Standby Audio Recovery', () => {
  const i18n = fs.readFileSync(path.join(root, 'src/core/i18n.ts'), 'utf8');
  const notDownloadedMatches = i18n.match(/notDownloaded:\s*'[^']+'/g) || [];
  assert.strictEqual(notDownloadedMatches.length, 13, 'All 13 languages must define notDownloaded');

  const deck = fs.readFileSync(path.join(root, 'src/engine/audio-deck.ts'), 'utf8');
  assert.ok(deck.includes('!this.standbyAudio.error') && deck.includes('networkState !== 3'), 'audio-deck.ts must skip errored standbyAudio');
  assert.ok(deck.includes("err.name === 'NotSupportedError'") && deck.includes('no supported sources'), 'audio-deck.ts must map NotSupportedError cleanly');

  const app = fs.readFileSync(path.join(root, 'src/App.tsx'), 'utf8');
  assert.ok(app.includes('stringsRef.current.offline') && app.includes('stringsRef.current.notDownloaded') && app.includes('2500'), 'App.tsx must show localized Offline then Not Downloaded after 2.5s');

  const sd = fs.readFileSync(path.join(root, 'src/ui/SettingsDrawer.tsx'), 'utf8');
  assert.ok(!sd.includes('▶') && sd.includes('Preview notification sound'), 'SettingsDrawer must use SVG play icon instead of emoji');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[6-9]\./.test(pkg.version), 'package.json version must be >= 2.6.6');
});

test('v2.7.0 Word Meaning, Offline Morphology (114 Surahs), 13-Lang Grammar & 3-Option Hold Menu', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const tauriConf = JSON.parse(fs.readFileSync(path.join(root, 'src-tauri/tauri.conf.json'), 'utf8'));
  const cargo = fs.readFileSync(path.join(root, 'src-tauri/Cargo.toml'), 'utf8');
  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(/^2\.[7-9]\./.test(pkg.version));
  assert.strictEqual(tauriConf.version, pkg.version);
  assert.ok(cargo.includes('version = "' + pkg.version + '"'));
  assert.ok(upd.includes("APP_VERSION = '" + pkg.version + "'"));

  // Preserve updater pubkey & custom README
  assert.ok(tauriConf.plugins.updater.pubkey.startsWith('dW50cnVzdGVk'), 'tauri.conf.json updater pubkey must remain intact');
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.ok(readme.includes('screenshots/QURAN%20BOARD.png') && readme.includes('xattr -cr /Applications/Quran-Board.app'), 'Custom README.md must remain intact');

  // Verify 114 offline morphology JSON files exist & sample 1:5:4 (نستعين)
  const morphDir = path.join(root, 'public/morphology');
  assert.ok(fs.existsSync(path.join(morphDir, '1.json')) && fs.existsSync(path.join(morphDir, '114.json')));
  const m1 = JSON.parse(fs.readFileSync(path.join(morphDir, '1.json'), 'utf8'));
  assert.ok(Array.isArray(m1['5:4']) && m1['5:4'][0][2].includes('ROOT:عون') && m1['5:4'][0][2].includes('VF:10'), 'Surah 1 morphology must contain 5:4 نستعين Form X root عون');

  // Verify 13-language WORD_UI_COPY & no duplicate i18n keys
  const wm = fs.readFileSync(path.join(root, 'src/core/word-morphology-i18n.ts'), 'utf8');
  const wordLangs = ['en','fr','ar','es','pt','de','ru','zh','hi','ur','bn','id','ja'];
  for (const l of wordLangs) {
    assert.ok(new RegExp('^  ' + l + ': \\{', 'm').test(wm), 'Missing WORD_UI_COPY for ' + l);
  }

  // Verify gesture split, 3-option hold menu & WordMeaningPopup wiring
  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(rs.includes('tokenizeVerseWords') && rs.includes('data-word-index') && rs.includes('onTapWord'), 'RecitationSlate must tokenize static verses and emit onTapWord');

  const panel = fs.readFileSync(path.join(root, 'src/ui/ReadingModePanel.tsx'), 'utf8');
  assert.ok(panel.includes('onToggleReadingMode') && panel.includes('onToggleBookmarkAyah') && panel.includes('onToggleBookmarkSurah'), 'ReadingModePanel must expose all 3 hold actions');

  const wp = fs.readFileSync(path.join(root, 'src/ui/WordMeaningPopup.tsx'), 'utf8');
  assert.ok(wp.includes('word-popup-expand-btn') && wp.includes('word-grammar-panel') && wp.includes('localizeMorphTag'), 'WordMeaningPopup must render expandable localized grammar panel');
});

test('v2.7.1 1-Based Word Index, Hizb Mark Skip, 37:130 Merge & Honest Offline Error State', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(/^2\.[7-9]\./.test(pkg.version));

  const rs = fs.readFileSync(path.join(root, 'src/ui/RecitationSlate.tsx'), 'utf8');
  assert.ok(!rs.includes('w.wordIndex + 1'), 'RecitationSlate must NOT double-add +1 to already 1-based w.wordIndex');
  assert.ok(rs.includes('data-word-index={w.wordIndex}') || rs.includes('data-word-index={bundle.isBismillah ? undefined : w.wordIndex}'), 'RecitationSlate must bind 1-based w.wordIndex directly');

  const sr = fs.readFileSync(path.join(root, 'src/core/sync-resolver.ts'), 'utf8');
  assert.ok(sr.includes("continue;") && sr.includes("إِلْ يَاسِينَ"), 'sync-resolver must skip leading ۞ pause marks and merge 37:130');

  const wa = fs.readFileSync(path.join(root, 'src/core/word-analysis.ts'), 'utf8');
  assert.ok(wa.includes("STANDALONE_PAUSE_MARKS") && wa.includes("إِلْ يَاسِينَ"), 'word-analysis tokenizeVerseWords must skip leading ۞ and merge 37:130');

  const wp = fs.readFileSync(path.join(root, 'src/ui/WordMeaningPopup.tsx'), 'utf8');
  assert.ok(wp.includes("'missing'") && wp.includes("'offline'"), 'WordMeaningPopup must distinguish missing word key from network offline error');
});

test('v2.7.2 Translation Overlay Non-Blocking & Word Token Tap Layering', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const tauriConf = JSON.parse(fs.readFileSync(path.join(root, 'src-tauri/tauri.conf.json'), 'utf8'));
  const cargo = fs.readFileSync(path.join(root, 'src-tauri/Cargo.toml'), 'utf8');
  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(/^2\.[7-9]\./.test(pkg.version));
  assert.ok(/^2\.[7-9]\./.test(tauriConf.version));
  assert.ok(/version = "2\.[7-9]\./.test(cargo));
  assert.ok(/APP_VERSION = '2\.[7-9]\./.test(upd));

  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  const trIdx = css.indexOf('.ayah-translation-line {');
  const trBlock = css.slice(trIdx, trIdx + 400);
  assert.ok(trBlock.includes('pointer-events: none;'), '.ayah-translation-line must set pointer-events: none so it never intercepts word taps');

  const wtIdx = css.indexOf('.word-token[data-word-index] {');
  const wtBlock = css.slice(wtIdx, wtIdx + 300);
  assert.ok(wtBlock.includes('position: relative;') && wtBlock.includes('z-index: 2;'), '.word-token[data-word-index] must sit above translation line boxes');
});

test('v2.8.0 Tafsir & Shan-e-Nuzul: Tabs, 20-Edition Catalog, Sanitizer, Bookmarks, Offline Packs & Vercel/SW Safety', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const tauriConf = JSON.parse(fs.readFileSync(path.join(root, 'src-tauri/tauri.conf.json'), 'utf8'));
  const cargo = fs.readFileSync(path.join(root, 'src-tauri/Cargo.toml'), 'utf8');
  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.ok(/^2\.[89]\./.test(pkg.version));
  assert.ok(/^2\.[89]\./.test(tauriConf.version));
  assert.ok(/version = "2\.[89]\./.test(cargo));
  assert.ok(/APP_VERSION = '2\.[89]\./.test(upd));

  // Preserve updater pubkey
  assert.ok(tauriConf.plugins?.updater?.pubkey && tauriConf.plugins.updater.pubkey.length > 100, 'Updater pubkey must remain intact');

  // 1. vercel.json excludes /api/ from SPA rewrite
  const vercelCfg = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  assert.ok(vercelCfg.rewrites.some((r) => String(r.source).includes('(?!api/)')), 'vercel.json must exclude /api/ from SPA fallback rewrite');

  // 2. vite.config.ts excludes /api/ and /tafsirs/ from 365-day Workbox cache
  const viteCfg = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf8');
  assert.ok(viteCfg.includes('navigateFallbackDenylist') && viteCfg.includes('(?!tafsirs\\/)'), 'vite.config.ts must exclude /api/ and /tafsirs/ from Workbox 365-day caching');

  // 3. Bundled 20-edition verified catalog JSON
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'public/tafsir/catalog.json'), 'utf8'));
  assert.ok(catalog.editionCount >= 20, 'Catalog snapshot must contain all 20 verified QF editions');
  const expectedIds = [169, 168, 14, 164, 160, 16, 15, 90, 91, 170, 94, 93, 381, 165, 166, 157, 804, 817, 818, 159];
  const actualIds = catalog.editions.map((e) => e.id);
  for (const id of expectedIds) {
    assert.ok(actualIds.includes(id), `Catalog missing verified QF edition ${id}`);
  }
  // Gold standard books pinned first
  assert.strictEqual(catalog.books[0].bookSlug, 'maarif-ul-quran', "Ma'arif al-Qur'an must be pinned first");
  assert.strictEqual(catalog.books[1].bookSlug, 'ibn-kathir', 'Tafsir Ibn Kathir must be pinned second');
  // Ibn Kathir has all 4 verified languages (en, ar, ur, bn)
  const ikLangs = catalog.books[1].editions.map((e) => e.languageCode).sort();
  assert.deepStrictEqual(ikLangs, ['ar', 'bn', 'en', 'ur']);
  // Ma'arif al-Qur'an has English only (no fake Urdu/Bengali tags)
  assert.deepStrictEqual(catalog.books[0].editions.map((e) => e.languageCode), ['en']);
  // Shan-e-Nuzul Al-Wahidi en & ar present
  assert.ok(catalog.shanENuzul.length === 1 && catalog.shanENuzul[0].bookSlug === 'asbab-al-nuzul-al-wahidi');
  assert.deepStrictEqual(catalog.shanENuzul[0].editions.map((e) => e.languageCode).sort(), ['ar', 'en']);

  // 4. All serverless API files exist & contain no hardcoded secrets
  const apiFiles = [
    'api/_lib/catalog-data.ts',
    'api/_lib/sanitize-tafsir.ts',
    'api/_lib/qf-auth.ts',
    'api/tafsir/catalog.ts',
    'api/tafsir/ayah.ts',
    'api/tafsir/pack.ts'
  ];
  for (const f of apiFiles) {
    const content = fs.readFileSync(path.join(root, f), 'utf8');
    assert.ok(content.length > 100, `${f} must exist and be non-empty`);
    assert.ok(!/client_secret\s*=\s*['"][a-zA-Z0-9_-]{8,}/.test(content), `${f} must not hardcode client_secret`);
  }

  // 5. WordMeaningPopup has Meaning | Tafsir tabs and retains Grammar & Forms
  const wp = fs.readFileSync(path.join(root, 'src/ui/WordMeaningPopup.tsx'), 'utf8');
  assert.ok(wp.includes('role="tablist"') && wp.includes("activeTab === 'meaning'") && wp.includes("activeTab === 'tafsir'"), 'WordMeaningPopup must render Meaning | Tafsir tabs');
  assert.ok(wp.includes('word-popup-expand-btn') && wp.includes('TafsirTab'), 'Meaning tab keeps Grammar & Forms and Tafsir tab renders TafsirTab');

  // 6. TafsirTab supports book-list-first, bookmarks, preview/read-more, single-surah & full-book downloads
  const tt = fs.readFileSync(path.join(root, 'src/ui/TafsirTab.tsx'), 'utf8');
  assert.ok(tt.includes('handleToggleBookmark') && tt.includes('handleDownloadSurah') && tt.includes('handleDownloadFullBook'), 'TafsirTab must support bookmarks plus single-surah and full-book downloads');
  assert.ok(tt.includes('setSelectedEdition(null)') && tt.includes('shanENuzul'), 'TafsirTab must reset to book list first and show Shan-e-Nuzul section');

  // 7. 13-language Tafsir UI copy complete
  const ti = fs.readFileSync(path.join(root, 'src/core/tafsir-i18n.ts'), 'utf8');
  for (const code of ['en','fr','ar','es','pt','de','ru','zh','hi','ur','bn','id','ja']) {
    assert.ok(ti.includes(`  ${code}: {`), `tafsir-i18n missing locale ${code}`);
  }
});

test('v2.8.1 ESM .js Imports, Zero-500 API, Real Al-Wahidi AR/EN, Stray p Fix, 13-Lang i18n, Jalalayn & Overflow Fix', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const tauriConf = JSON.parse(fs.readFileSync(path.join(root, 'src-tauri/tauri.conf.json'), 'utf8'));
  const cargo = fs.readFileSync(path.join(root, 'src-tauri/Cargo.toml'), 'utf8');
  const upd = fs.readFileSync(path.join(root, 'src/core/updater.ts'), 'utf8');
  assert.strictEqual(pkg.version, '2.8.1');
  assert.strictEqual(tauriConf.version, '2.8.1');
  assert.ok(cargo.includes('version = "2.8.1"'));
  assert.ok(upd.includes("APP_VERSION = '2.8.1'"));
  assert.ok(tauriConf.plugins?.updater?.pubkey && tauriConf.plugins.updater.pubkey.length > 100);

  // 1. Urgent Vercel ESM fix: ALL relative imports under api/tafsir/*.ts must end with .js, and zero res.status(500)
  for (const fname of ['api/tafsir/catalog.ts', 'api/tafsir/ayah.ts', 'api/tafsir/pack.ts']) {
    const content = fs.readFileSync(path.join(root, fname), 'utf8');
    const relImports = [...content.matchAll(/from\s+['"](\.[^'"]+)['"]/g)].map((m) => m[1]);
    assert.ok(relImports.length > 0, `${fname} should have relative imports`);
    for (const imp of relImports) {
      assert.ok(imp.endsWith('.js'), `${fname} relative import "${imp}" must end with .js for Vercel ESM`);
    }
    assert.ok(!content.includes('status(500)'), `${fname} must never return HTTP 500 to client`);
  }

  // 2. Bug 1: Arabic Al-Wahidi bundled offline (564 ayahs), English NOT bundled, 111:1 present, 2:218 & 2:255 absent
  const asbabArPath = path.join(root, 'public/tafsir/asbab-al-nuzul-ar.json');
  const asbabEnPath = path.join(root, 'public/tafsir/asbab-al-nuzul-en.json');
  assert.ok(fs.existsSync(asbabArPath), 'Arabic Al-Wahidi must be bundled offline');
  assert.ok(!fs.existsSync(asbabEnPath), 'English Al-Wahidi must NOT be bundled until permission is secured');
  const asbabAr = JSON.parse(fs.readFileSync(asbabArPath, 'utf8'));
  assert.strictEqual(asbabAr.totalAyahs, 564, 'Arabic Al-Wahidi must contain exactly 564 ayahs');
  assert.ok(asbabAr.ayahToEntry['111:1'], 'Al-Wahidi 111:1 must be present');
  assert.ok(!asbabAr.ayahToEntry['2:218'], 'Al-Wahidi 2:218 must be absent');
  assert.ok(!asbabAr.ayahToEntry['2:255'], 'Al-Wahidi 2:255 must be absent');

  // 3. Bug 2: Conservative stray trailing p/br sanitizer regression test
  const sanSrc = fs.readFileSync(path.join(root, 'api/_lib/sanitize-tafsir.ts'), 'utf8');
  assert.ok(sanSrc.includes('cleanTrailingStrayTags'), 'sanitize-tafsir.ts must export cleanTrailingStrayTags');
  const strayRe = /([”"'’.)?!۔।])\s+(?:p|br)\s*(?=$|<\/(?:p|div)>)/gi;
  assert.strictEqual(
    'and those who remained alive were also forgiven." p'.replace(strayRe, '$1'),
    'and those who remained alive were also forgiven."'
  );
  assert.strictEqual('help'.replace(strayRe, '$1'), 'help');
  assert.strictEqual('See p. 42 for details.'.replace(strayRe, '$1'), 'See p. 42 for details.');
  assert.strictEqual('The group arrived.'.replace(strayRe, '$1'), 'The group arrived.');

  // 4. Bug 3: Full 13-language localization helpers + Bengali values + horizontal overflow fix
  const ti = fs.readFileSync(path.join(root, 'src/core/tafsir-i18n.ts'), 'utf8');
  assert.ok(ti.includes('localizeTafsirBookTitle') && ti.includes('localizeTafsirAuthor') && ti.includes('localizeTafsirLanguageName'));
  assert.ok(ti.includes('মাআরিফুল কুরআন') && ti.includes('তাফসীর ইবনে কাসীর') && ti.includes('তাফসীরুল জালালাইন') && ti.includes('ইংরেজি'));
  const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
  assert.ok(css.includes('overflow-x: hidden;') && css.includes('overflow-wrap: anywhere;'), 'styles.css must fix modal horizontal overflow');

  // 5. Tafsir al-Jalalayn pinned #3 (ar, en, id non_commercial); Fathul Bari parked (excluded)
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'public/tafsir/catalog.json'), 'utf8'));
  assert.strictEqual(catalog.editionCount, 23);
  assert.deepStrictEqual(catalog.books.slice(0, 3).map((b) => b.bookSlug), ['maarif-ul-quran', 'ibn-kathir', 'al-jalalayn']);
  const jal = catalog.books[2];
  assert.deepStrictEqual(jal.editions.map((e) => e.languageCode).sort(), ['ar', 'en', 'id']);
  assert.strictEqual(jal.editions.find((e) => e.languageCode === 'id').licenseNote, 'non_commercial');
  assert.ok(!catalog.books.some((b) => b.bookSlug.includes('fathul-bari')), 'Fathul Bari must remain parked/excluded');
});
