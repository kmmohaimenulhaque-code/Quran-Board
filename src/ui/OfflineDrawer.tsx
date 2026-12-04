import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { Reciter } from '../core/types';
import surahsJson from '../assets/data/surahs-114.json';
import type { PlatformBridge } from '../platform/bridge';
import { formatAyahCount, formatLocalizedDigits, formatSurahShortLabel, getOfflineCopy, getReciterDisplayName, getSurahDisplayName, isRtlLanguage, type LangCode, type UiStrings } from '../core/i18n';
import { sendOsNotification, stopAndroidBackgroundSync, updateAndroidBackgroundSync } from '../core/native-notify';

interface SurahItem {
  id: number;
  english: string;
  ayahs: number;
  startPage: number;
}

const SURAHS = surahsJson as SurahItem[];
const TOTAL_SURAHS = SURAHS.length;
const TOTAL_AYAHS = SURAHS.reduce((acc, s) => acc + s.ayahs, 0);
const CACHE_MANIFEST_KEY = 'quran-instrument-cached-surahs-v2';

type CachedManifest = Record<string, Record<string, boolean>>;

interface FullQuranProgress {
  running: boolean;
  currentSurahId: number;
  currentSurahName: string;
  currentSurahPct: number;
  completedSurahs: number;
  statusNote: string;
}

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

function loadManifest(): CachedManifest {
  try {
    const raw = localStorage.getItem(CACHE_MANIFEST_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as CachedManifest;
  } catch {
    return {};
  }
}

function saveManifest(m: CachedManifest): void {
  try {
    localStorage.setItem(CACHE_MANIFEST_KEY, JSON.stringify(m));
  } catch {
    // Ignore quota errors
  }
}

function buildAyahUrl(rec: Reciter, surahId: number, ayahNum: number): string | null {
  // Reciter 01 (Qari Muhammad Shamim) has 2:1-10 embedded locally in /audio/shamim/
  if (rec.providerMode === 'local-baqarah' && surahId === 2 && ayahNum >= 1 && ayahNum <= 10) {
    return null;
  }
  return `https://everyayah.com/data/${rec.everyAyahDir}/${pad3(surahId)}${pad3(ayahNum)}.mp3`;
}

interface OfflineDrawerProps {
  open: boolean;
  reciters: Reciter[];
  currentPage: number;
  selectedSurahId: number | null;
  bridge: PlatformBridge;
  lang: LangCode;
  strings: UiStrings;
  onSelectReciter: (id: number) => void;
  onClose: () => void;
}

export const OfflineDrawer: React.FC<OfflineDrawerProps> = ({
  open,
  reciters,
  currentPage,
  selectedSurahId,
  bridge,
  lang,
  strings,
  onSelectReciter,
  onClose
}) => {
  const [manifest, setManifest] = useState<CachedManifest>(() => loadManifest());
  const [singlePct, setSinglePct] = useState<Record<string, number>>({});
  const [singleNote, setSingleNote] = useState<Record<string, string>>({});
  const [singleRunning, setSingleRunning] = useState<Record<string, boolean>>({});
  const [fullState, setFullState] = useState<Record<number, FullQuranProgress>>({});

  const singleAbortRefs = useRef<Record<string, AbortController>>({});
  const fullAbortRefs = useRef<Record<number, AbortController>>({});

  let curSurah = selectedSurahId ? SURAHS[selectedSurahId - 1] ?? SURAHS[0] : SURAHS[0];
  if (!selectedSurahId) {
    for (const s of SURAHS) {
      if (s.startPage <= currentPage) curSurah = s;
      else break;
    }
  }

  // Request persistent storage once when the Offline drawer opens
  useEffect(() => {
    if (open) {
      void bridge.requestPersistentStorage();
    }
  }, [open, bridge]);

  const markSurahCached = useCallback((reciterId: number, surahId: number) => {
    setManifest((prev) => {
      const rKey = String(reciterId);
      const nextRec = { ...(prev[rKey] ?? {}), [String(surahId)]: true };
      const next = { ...prev, [rKey]: nextRec };
      saveManifest(next);
      return next;
    });
  }, []);

  const isSurahMarkedCached = useCallback(
    (reciterId: number, surahId: number): boolean => Boolean(manifest[String(reciterId)]?.[String(surahId)]),
    [manifest]
  );

  const countCachedSurahs = useCallback(
    (reciterId: number): number => Object.keys(manifest[String(reciterId)] ?? {}).length,
    [manifest]
  );

  const downloadSingleSurah = useCallback(
    async (
      rec: Reciter,
      surah: SurahItem,
      signal: AbortSignal,
      onAyahProgress?: (done: number, total: number) => void
    ): Promise<{ succeeded: number; total: number; aborted: boolean }> => {
      const urls: string[] = [];
      if (surah.id !== 1 && surah.id !== 9) {
        if (rec.providerMode !== 'local-baqarah') {
          urls.push(`https://everyayah.com/data/${rec.everyAyahDir}/001001.mp3`);
        }
      }
      for (let a = 1; a <= surah.ayahs; a++) {
        const u = buildAyahUrl(rec, surah.id, a);
        if (u) urls.push(u);
      }

      if (urls.length === 0) {
        onAyahProgress?.(surah.ayahs, surah.ayahs);
        return { succeeded: surah.ayahs, total: surah.ayahs, aborted: false };
      }

      let done = 0;
      let succeeded = 0;
      const total = urls.length;
      const concurrency = 4;

      for (let i = 0; i < total; i += concurrency) {
        if (signal.aborted) {
          return { succeeded, total, aborted: true };
        }
        const batch = urls.slice(i, i + concurrency);
        const results = await Promise.all(
          batch.map((u) => bridge.downloadForOffline(u, signal))
        );
        for (const ok of results) {
          done += 1;
          if (ok) succeeded += 1;
        }
        onAyahProgress?.(done, total);
      }

      return { succeeded, total, aborted: signal.aborted };
    },
    [bridge]
  );

  const copy = getOfflineCopy(lang);
  const rtl = isRtlLanguage(lang);
  const hishamRangeLabel = `${formatLocalizedDigits(2, lang)}:${formatLocalizedDigits(1, lang)}–${formatLocalizedDigits(10, lang)}`;
  const totalSurahsLabel = formatLocalizedDigits(TOTAL_SURAHS, lang);
  const totalAyahsLabel = formatAyahCount(TOTAL_AYAHS, lang);

  const handleToggleSingleSurah = async (rec: Reciter) => {
    const key = `${rec.id}-${curSurah.id}`;
    const surahLabel = formatSurahShortLabel(curSurah.id, lang);
    const ayahsLabel = formatAyahCount(curSurah.ayahs, lang);
    const totalNum = formatLocalizedDigits(curSurah.ayahs, lang);

    if (singleRunning[key]) {
      singleAbortRefs.current[key]?.abort();
      setSingleRunning((prev) => ({ ...prev, [key]: false }));
      setSingleNote((prev) => ({ ...prev, [key]: copy.paused(surahLabel) }));
      return;
    }

    const ac = new AbortController();
    singleAbortRefs.current[key] = ac;
    setSingleRunning((prev) => ({ ...prev, [key]: true }));
    setSinglePct((prev) => ({ ...prev, [key]: 0 }));
    setSingleNote((prev) => ({
      ...prev,
      [key]: copy.caching(surahLabel, formatLocalizedDigits(0, lang), totalNum)
    }));

    try {
      updateAndroidBackgroundSync(strings.offlineHeader, copy.caching(surahLabel, formatLocalizedDigits(0, lang), totalNum), 0);
      const res = await downloadSingleSurah(rec, curSurah, ac.signal, (done, total) => {
        const pct = Math.round((done / total) * 100);
        setSinglePct((prev) => ({ ...prev, [key]: pct }));
        updateAndroidBackgroundSync(strings.offlineHeader, copy.caching(surahLabel, formatLocalizedDigits(done, lang), formatLocalizedDigits(total, lang)), pct);
        setSingleNote((prev) => ({
          ...prev,
          [key]: copy.caching(surahLabel, formatLocalizedDigits(done, lang), formatLocalizedDigits(total, lang))
        }));
      });

      if (res.aborted) return;

      stopAndroidBackgroundSync();
      if (res.succeeded === res.total) {
        markSurahCached(rec.id, curSurah.id);
        void sendOsNotification(strings.offlineHeader, copy.savedOffline(surahLabel, ayahsLabel));
        setSinglePct((prev) => ({ ...prev, [key]: 100 }));
        setSingleNote((prev) => ({
          ...prev,
          [key]: copy.savedOffline(surahLabel, ayahsLabel)
        }));
      } else if (res.succeeded > 0) {
        setSingleNote((prev) => ({
          ...prev,
          [key]: copy.partial(formatLocalizedDigits(res.succeeded, lang), formatLocalizedDigits(res.total, lang))
        }));
      } else {
        setSinglePct((prev) => ({ ...prev, [key]: 0 }));
        setSingleNote((prev) => ({
          ...prev,
          [key]: copy.offlineErr
        }));
      }
    } finally {
      setSingleRunning((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handleToggleFullQuran = async (rec: Reciter) => {
    const existing = fullState[rec.id];
    if (existing?.running) {
      fullAbortRefs.current[rec.id]?.abort();
      const savedNow = countCachedSurahs(rec.id);
      setFullState((prev) => ({
        ...prev,
        [rec.id]: {
          ...(prev[rec.id] ?? {
            currentSurahId: 1,
            currentSurahName: getSurahDisplayName(1, lang),
            currentSurahPct: 0,
            completedSurahs: savedNow
          }),
          running: false,
          statusNote: copy.fullPaused(formatLocalizedDigits(savedNow, lang), totalSurahsLabel)
        }
      }));
      return;
    }

    const ac = new AbortController();
    fullAbortRefs.current[rec.id] = ac;
    void bridge.requestPersistentStorage();

    let completed = countCachedSurahs(rec.id);
    setFullState((prev) => ({
      ...prev,
      [rec.id]: {
        running: true,
        currentSurahId: 1,
        currentSurahName: getSurahDisplayName(1, lang),
        currentSurahPct: 0,
        completedSurahs: completed,
        statusNote: copy.fullStarting(formatLocalizedDigits(completed, lang), totalSurahsLabel)
      }
    }));

    let networkFailures = 0;
    for (const surah of SURAHS) {
      if (ac.signal.aborted) break;
      if (isSurahMarkedCached(rec.id, surah.id)) continue;

      const sLabel = formatSurahShortLabel(surah.id, lang);
      setFullState((prev) => ({
        ...prev,
        [rec.id]: {
          running: true,
          currentSurahId: surah.id,
          currentSurahName: getSurahDisplayName(surah.id, lang),
          currentSurahPct: 0,
          completedSurahs: completed,
          statusNote: copy.caching(sLabel, formatLocalizedDigits(0, lang), formatLocalizedDigits(surah.ayahs, lang))
        }
      }));

      updateAndroidBackgroundSync(strings.offlineHeader, `${sLabel} (${formatLocalizedDigits(completed, lang)}/${totalSurahsLabel})`, Math.round((completed / TOTAL_SURAHS) * 100));
      const res = await downloadSingleSurah(rec, surah, ac.signal, (done, total) => {
        const sPct = Math.round((done / total) * 100);
        updateAndroidBackgroundSync(strings.offlineHeader, `${sLabel} · ${formatLocalizedDigits(sPct, lang)}%`, Math.round((completed / TOTAL_SURAHS) * 100));
        setFullState((prev) => ({
          ...prev,
          [rec.id]: {
            running: true,
            currentSurahId: surah.id,
            currentSurahName: getSurahDisplayName(surah.id, lang),
            currentSurahPct: sPct,
            completedSurahs: completed,
            statusNote: `${sLabel} · ${formatLocalizedDigits(sPct, lang)}%`
          }
        }));
      });

      if (res.aborted) break;

      if (res.succeeded === res.total) {
        markSurahCached(rec.id, surah.id);
        completed += 1;
        networkFailures = 0;
      } else {
        networkFailures += 1;
        if (networkFailures >= 2) {
          setFullState((prev) => ({
            ...prev,
            [rec.id]: {
              running: false,
              currentSurahId: surah.id,
              currentSurahName: getSurahDisplayName(surah.id, lang),
              currentSurahPct: 0,
              completedSurahs: completed,
              statusNote: copy.fullNetOffline(sLabel, formatLocalizedDigits(completed, lang), totalSurahsLabel)
            }
          }));
          return;
        }
      }
    }

    stopAndroidBackgroundSync();
    if (!ac.signal.aborted) {
      const finalCount = Math.min(TOTAL_SURAHS, completed);
      if (finalCount === TOTAL_SURAHS) {
        void sendOsNotification(strings.offlineHeader, copy.fullAllOk(totalSurahsLabel, totalAyahsLabel));
      }
      setFullState((prev) => ({
        ...prev,
        [rec.id]: {
          running: false,
          currentSurahId: TOTAL_SURAHS,
          currentSurahName: getSurahDisplayName(TOTAL_SURAHS, lang),
          currentSurahPct: finalCount === TOTAL_SURAHS ? 100 : 0,
          completedSurahs: finalCount,
          statusNote:
            finalCount === TOTAL_SURAHS
              ? copy.fullAllOk(totalSurahsLabel, totalAyahsLabel)
              : copy.fullPartialSaved(formatLocalizedDigits(finalCount, lang), totalSurahsLabel)
        }
      }));
    }
  };

  const activeSurahShort = formatSurahShortLabel(curSurah.id, lang);
  const activeAyahsLabel = formatAyahCount(curSurah.ayahs, lang);

  return (
    <div
      className={`surah-sheet ${open ? 'open' : ''} ${rtl ? 'rtl-ui' : ''} ${lang === 'ur' ? 'urdu-ui' : ''}`}
      dir={rtl ? 'rtl' : 'ltr'}
      aria-label={strings.offlineHeader}
    >
      <div className="surah-sheet-head">
        <img src="/favicon.png" alt="Logo" className="sheet-logo" />
        <span className="offline-header-title">{strings.offlineHeader}</span>
        <button type="button" className="surah-close-btn" onClick={onClose}>
          {strings.close}
        </button>
      </div>

      <div className="surah-list">
        <div className="offline-section-label">
          {strings.activeSurah} · <bdi>{activeSurahShort}</bdi> (<bdi>{activeAyahsLabel}</bdi>)
        </div>

        {reciters.map((r) => {
          const key = `${r.id}-${curSurah.id}`;
          const cached = isSurahMarkedCached(r.id, curSurah.id);
          const running = Boolean(singleRunning[key]);
          const pct = cached && !running ? 100 : singlePct[key] ?? 0;
          const defaultSub =
            r.id === 1 && curSurah.id === 2
              ? copy.cachesHishamBaqarah(activeSurahShort, hishamRangeLabel)
              : copy.cachesOnly(activeSurahShort, activeAyahsLabel);
          const note = singleNote[key] ?? (cached ? copy.savedOffline(activeSurahShort) : defaultSub);

          return (
            <div key={`single-${r.id}`} className="offline-card">
              <div className="offline-card-top">
                <div style={{ cursor: 'pointer', minWidth: 0, flex: 1 }} onClick={() => onSelectReciter(r.id)}>
                  <div className="offline-name">
                    <bdi>{formatLocalizedDigits(r.id, lang, 2)}</bdi> · <bdi>{getReciterDisplayName(r.id, lang)}</bdi>
                  </div>
                  <div className="offline-sub">{note}</div>
                </div>
                <button
                  type="button"
                  className={`offline-dl-btn ${cached && !running ? 'done' : ''} ${running ? 'running' : ''}`}
                  onClick={() => void handleToggleSingleSurah(r)}
                >
                  {running ? strings.pause : cached ? strings.offlineOk : `${strings.cacheSurahPrefix}${formatLocalizedDigits(curSurah.id, lang)}`}
                </button>
              </div>
              <div className="offline-progress-track">
                <div className="offline-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}

        <div className="offline-section-label" style={{ marginTop: '14px' }}>
          {strings.fullQuranAll114} (<bdi>{formatLocalizedDigits(TOTAL_AYAHS, lang)}</bdi>)
        </div>

        {reciters.map((r) => {
          const savedCount = countCachedSurahs(r.id);
          const savedLabel = formatLocalizedDigits(savedCount, lang);
          const fs = fullState[r.id];
          const running = Boolean(fs?.running);
          const isAllDone = savedCount >= TOTAL_SURAHS;
          const overallPct = Math.round((savedCount / TOTAL_SURAHS) * 100);
          const subText =
            fs?.statusNote ??
            (isAllDone
              ? copy.fullAllOk(totalSurahsLabel, totalAyahsLabel)
              : r.id === 1
              ? copy.fullHishamSub(strings.surahs114, hishamRangeLabel, savedLabel, totalSurahsLabel)
              : copy.fullDefaultSub(strings.surahs114, savedLabel, totalSurahsLabel));

          return (
            <div key={`full-${r.id}`} className="offline-card offline-card-full">
              <div className="offline-card-top">
                <div style={{ cursor: 'pointer', minWidth: 0, flex: 1 }} onClick={() => onSelectReciter(r.id)}>
                  <div className="offline-name">
                    <bdi>{formatLocalizedDigits(r.id, lang, 2)}</bdi> · <bdi>{getReciterDisplayName(r.id, lang)}</bdi> (<bdi>{strings.surahs114}</bdi>)
                  </div>
                  <div className="offline-sub">{subText}</div>
                </div>
                <button
                  type="button"
                  className={`offline-dl-btn ${isAllDone && !running ? 'done' : ''} ${running ? 'running' : ''}`}
                  onClick={() => void handleToggleFullQuran(r)}
                >
                  {running
                    ? strings.pause
                    : isAllDone
                    ? strings.all114Ok
                    : savedCount > 0
                    ? `${strings.resume} ${savedLabel}/${totalSurahsLabel}`
                    : strings.cacheAll114}
                </button>
              </div>
              <div className="offline-progress-track">
                <div className="offline-progress-fill" style={{ width: `${overallPct}%` }} />
              </div>
              {running && fs && (
                <div className="offline-sub-progress">
                  <span className="offline-sub-label">
                    <bdi>{formatLocalizedDigits(fs.currentSurahId, lang, 3)}</bdi> · <bdi>{fs.currentSurahName}</bdi>
                  </span>
                  <div className="offline-progress-track mini">
                    <div className="offline-progress-fill cyan" style={{ width: `${fs.currentSurahPct}%` }} />
                  </div>
                  <span className="offline-sub-pct">{formatLocalizedDigits(fs.currentSurahPct, lang)}%</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
