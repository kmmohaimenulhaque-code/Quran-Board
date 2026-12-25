import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import recitersJson from './assets/data/reciters.json';
import surahsJson from './assets/data/surahs-114.json';
import type { Reciter, VerseEntry } from './core/types';
import { loadBookmarks, makeBookmarkId, removeBookmarkById, toggleAyahBookmark, toggleSurahBookmark, type QuranBookmark } from './core/bookmarks';
import { formatTelemetryRange, getSurahSliceOnPage, slicePageVerses } from './core/mushaf-index';
import { clampSlateLines, clampTextScale, nextSlateLinePreset, TEXT_SCALE_STEP } from './core/slate-metrics';
import { getReciterDisplayName, getReciterShortName, getSurahDisplayName,
  formatLocalizedDigits,
  formatFaceBTelemetry,
  formatScopePeek,
  isRtlLanguage, loadSavedLanguage, saveLanguage, UI_TRANSLATIONS, type LangCode } from './core/i18n';
import { expandVersesWithBismillah } from './core/bismillah';
import { computeWaqfPauseMs, useInstrumentStore } from './core/state-machine';
import { DualBufferAudioDeck } from './engine/audio-deck';
import { PublicRecitationProvider } from './engine/public-provider';
import { playMechanicalClick, setClickSfxEnabled } from './engine/click-synth';
import { playNotificationChime } from './engine/notif-sound';
import { requestOsNotificationPermission, sendOsNotification } from './core/native-notify';
import { WebPlatformAdapter } from './platform/web-adapter';
import { Chassis, type ActiveTab } from './ui/Chassis';
import { ControlFace } from './ui/ControlFace';
import { RecitationSlate, type ReadingPageBlock } from './ui/RecitationSlate';
import { ReadingModePanel, type HoldActionTarget } from './ui/ReadingModePanel';
import { WordMeaningPopup } from './ui/WordMeaningPopup';
import type { WordTapTarget } from './core/word-analysis';
import { SurahDrawer } from './ui/SurahDrawer';
import { OfflineDrawer } from './ui/OfflineDrawer';
import { BookmarkDrawer } from './ui/BookmarkDrawer';
import { BookmarkPopup, type BookmarkTapTarget } from './ui/BookmarkPopup';
import { NotificationDrawer } from './ui/NotificationDrawer';
import { SettingsDrawer } from './ui/SettingsDrawer';
import { loadSettings, saveSettings, type AppSettings } from './core/settings';
import {
  getDefaultTranslatorForLang,
  getTranslatorById,
  loadSurahTranslation,
  type TranslationMode
} from './core/translations';
import { loadReadNotificationIds, saveReadNotificationIds, type AppNotification } from './core/notifications';
import { APP_VERSION, checkForAppUpdate, checkPostUpdateNotice, downloadAndInstallUpdate, type UpdateInfo, type UpdateProgress } from './core/updater';
import { getBookmarkCopy, getNotificationCopy, getUpdateSoundFeedCopy } from './core/i18n';
import { useEdgeKeyboardShortcuts, type FaceARowIndex } from './ui/EdgeControls';

const RECITERS = recitersJson as Reciter[];
const SURAHS = surahsJson as Array<{ id: number; english: string; ayahs: number; startPage: number }>;
const SPEED_STEPS = [0.75, 1, 1.25, 1.5, 1.75, 2];
const DISPLAY_PREFS_KEY = 'quran-instrument-display-v1';

function loadDisplayPrefs(): { slateLines: number; textScale: number } {
  try {
    const raw = localStorage.getItem(DISPLAY_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { slateLines?: number; textScale?: number };
      return {
        slateLines: clampSlateLines(parsed.slateLines ?? 8),
        textScale: clampTextScale(parsed.textScale ?? 1)
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return { slateLines: 8, textScale: 1 };
}

export const App: React.FC = () => {
  const store = useInstrumentStore();
  const [bezelPeek, setBezelPeek] = useState<string | null>(() => {
    const initialLang = loadSavedLanguage();
    return `${formatLocalizedDigits(1, initialLang, 2)} · ${getReciterDisplayName(1, initialLang)} · ${getSurahDisplayName(2, initialLang)}`;
  });
  const [peekError, setPeekError] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [activeRow, setActiveRow] = useState<FaceARowIndex>(0);
  const [focusRequestSeq, setFocusRequestSeq] = useState(0);
  const [srAnnouncement, setSrAnnouncement] = useState('');
  const [slateLines, setSlateLines] = useState<number>(() => loadDisplayPrefs().slateLines);
  const [textScale, setTextScale] = useState<number>(() => loadDisplayPrefs().textScale);
  const [lang, setLang] = useState<LangCode>(() => loadSavedLanguage());
  const strings = UI_TRANSLATIONS[lang];
  const [playbackMode, setPlaybackMode] = useState<'page' | 'surah'>('page');
  const [selectedSurahId, setSelectedSurahId] = useState<number | null>(null);
  const [openDrawer, setOpenDrawer] = useState<'none' | 'surahs' | 'offline' | 'bookmarks' | 'notifications' | 'settings'>('none');
  const [settings, setSettings] = useState<AppSettings>(() => {
    const s = loadSettings();
    setClickSfxEnabled(s.clickSfx);
    return s;
  });
  const [updateInfo, setUpdateInfo] = useState<UpdateInfo | null>(null);
  const [updateProgress, setUpdateProgress] = useState<UpdateProgress>({
    phase: 'idle',
    pct: 0,
    downloadedMb: '0.0',
    totalMb: '0.0'
  });
  const [readNotifMap, setReadNotifMap] = useState<Record<string, boolean>>(() => loadReadNotificationIds());
  const [dismissedNotifs, setDismissedNotifs] = useState<Record<string, boolean>>({});
  const [justUpdatedVer, setJustUpdatedVer] = useState<string | null>(() => checkPostUpdateNotice());
  const autoTriggeredVerRef = useRef<string | null>(null);
  const [readingPanelOpen, setReadingPanelOpen] = useState(false);
  const [holdTarget, setHoldTarget] = useState<HoldActionTarget | null>(null);
  const [wordTarget, setWordTarget] = useState<WordTapTarget | null>(null);
  const [readingPages, setReadingPages] = useState<ReadingPageBlock[]>([]);
  const [visibleReadingPage, setVisibleReadingPage] = useState<{ page: number; verses: VerseEntry[] } | null>(null);
  const loadingReadingPagesRef = useRef<Set<number>>(new Set());
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>(() => loadBookmarks());
  const [bookmarkTarget, setBookmarkTarget] = useState<BookmarkTapTarget | null>(null);
  const [localMp3Url, setLocalMp3Url] = useState<string | null>(null);
  const [localMp3Name, setLocalMp3Name] = useState<string | null>(null);
  const [localMp3DurationSec, setLocalMp3DurationSec] = useState<number>(0);

  const peekTimer = useRef<number | null>(null);
  const peekFollowupTimer = useRef<number | null>(null);
  const stringsRef = useRef(strings);
  stringsRef.current = strings;
  const longPressTimer = useRef<number | null>(null);
  const waqfTimerRef = useRef<number | null>(null);
  const didLongPress = useRef(false);
  const pausedByDrawerRef = useRef(false);
  const startTokenRef = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const bridge = useMemo(() => new WebPlatformAdapter(), []);
  const provider = useMemo(() => new PublicRecitationProvider(bridge), [bridge]);
  const [activeScopeVerses, setActiveScopeVerses] = useState<VerseEntry[]>(
    () => provider.getCachedPageVerses(useInstrumentStore.getState().page) ?? []
  );
  const [translationsByEdition, setTranslationsByEdition] = useState<Record<string, Record<string, string>>>({});

  const clearWaqfTimer = useCallback(() => {
    if (waqfTimerRef.current !== null) {
      window.clearTimeout(waqfTimerRef.current);
      waqfTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    void provider.cacheAllReciterBismillahs(RECITERS);
    return () => {
      clearWaqfTimer();
      if (peekTimer.current) window.clearTimeout(peekTimer.current);
      if (peekFollowupTimer.current) window.clearTimeout(peekFollowupTimer.current);
    };
  }, [provider, clearWaqfTimer]);

  // Keep Face A verse range synced in real time with either the active Page or active Full Surah
  useEffect(() => {
    let cancelled = false;

    if (playbackMode === 'surah' && selectedSurahId !== null) {
      const cachedSurah = provider.getCachedSurahVerses(selectedSurahId);
      if (cachedSurah && cachedSurah.length > 0) {
        setActiveScopeVerses(cachedSurah);
        if (useInstrumentStore.getState().pageMaxVerse !== cachedSurah.length) {
          useInstrumentStore.getState().setPageRange(store.page, cachedSurah.length, 1, cachedSurah.length);
        }
        return;
      }
      void provider
        .getSurahVerses(selectedSurahId)
        .then((vs) => {
          if (cancelled || vs.length === 0) return;
          setActiveScopeVerses(vs);
          useInstrumentStore.getState().setPageRange(store.page, vs.length, 1, vs.length);
        })
        .catch(() => {
          // Offline fallback
        });
      return () => {
        cancelled = true;
      };
    }

    const cached = provider.getCachedPageVerses(store.page);
    if (cached && cached.length > 0) {
      setActiveScopeVerses(cached);
      if (selectedSurahId !== null) {
        const slice = getSurahSliceOnPage(cached, selectedSurahId);
        if (slice) {
          useInstrumentStore
            .getState()
            .setPageRange(store.page, cached.length, slice.rangeStart, slice.rangeEnd);
          return;
        }
      }
      if (useInstrumentStore.getState().pageMaxVerse !== cached.length) {
        useInstrumentStore.getState().setPage(store.page, cached.length);
      }
      return;
    }

    void provider
      .getPageVerses(store.page)
      .then((vs) => {
        if (cancelled || vs.length === 0) return;
        setActiveScopeVerses(vs);
        if (selectedSurahId !== null) {
          const slice = getSurahSliceOnPage(vs, selectedSurahId);
          if (slice) {
            useInstrumentStore
              .getState()
              .setPageRange(store.page, vs.length, slice.rangeStart, slice.rangeEnd);
            return;
          }
        }
        useInstrumentStore.getState().setPage(store.page, vs.length);
      })
      .catch(() => {
        // Offline page not cached yet
      });

    return () => {
      cancelled = true;
    };
  }, [provider, store.page, playbackMode, selectedSurahId]);

  const deckRef = useRef<DualBufferAudioDeck | null>(null);

  const showPeek = useCallback((msg: string, isErr = false) => {
    if (peekFollowupTimer.current) {
      window.clearTimeout(peekFollowupTimer.current);
      peekFollowupTimer.current = null;
    }
    setBezelPeek(msg);
    setPeekError(isErr);
    if (peekTimer.current) window.clearTimeout(peekTimer.current);
    peekTimer.current = window.setTimeout(() => setBezelPeek(null), 2600);
  }, []);

  const showOfflineSequence = useCallback(() => {
    showPeek(stringsRef.current.offline, true);
    peekFollowupTimer.current = window.setTimeout(() => {
      peekFollowupTimer.current = null;
      showPeek(stringsRef.current.notDownloaded, true);
    }, 2500);
  }, [showPeek]);

  const showScopePeek = useCallback(
    (verses: VerseEntry[], pageNum: number, rStart: number, rEnd: number) => {
      const sliced = slicePageVerses(verses, rStart, rEnd);
      if (sliced.length === 0) return;
      const span = formatTelemetryRange(sliced);
      const firstSurah = SURAHS[sliced[0].surah - 1];
      const sameSurah = sliced[0].surah === sliced[sliced.length - 1].surah;
      const msg = formatScopePeek(pageNum, sameSurah && firstSurah ? firstSurah.id : null, span, lang);
      showPeek(msg);
      setSrAnnouncement(msg);
    },
    [showPeek, lang]
  );

  const getDeck = useCallback(() => {
    if (!deckRef.current) {
      deckRef.current = new DualBufferAudioDeck({
        onWordChange: (w) => useInstrumentStore.getState().setActiveWord(w),
        onOfflineError: () => {
          clearWaqfTimer();
          void bridge.releaseWakeLock();
          const st = useInstrumentStore.getState();
          if (st.phase !== 'IDLE') {
            st.stopAndFlip();
            window.setTimeout(() => {
              useInstrumentStore.getState().finishFlipToControl();
            }, 420);
          }
          showOfflineSequence();
        },
        onAyahEnded: () => {
          clearWaqfTimer();
          const s = useInstrumentStore.getState();
          const endedBundle = s.bundles[s.currentAyahIdx];
          // Light up the completed ayah's medallion immediately during the waqf breath
          if (endedBundle) {
            s.setActiveWord(endedBundle.words.length + 1);
          }

          const isLastInPass = s.currentAyahIdx >= s.bundles.length - 1;
          if (!isLastInPass) {
            const nextBundle = s.bundles[s.currentAyahIdx + 1];
            const waqfMs = computeWaqfPauseMs(endedBundle, nextBundle);
            waqfTimerRef.current = window.setTimeout(() => {
              waqfTimerRef.current = null;
              const latest = useInstrumentStore.getState();
              if (latest.phase !== 'PLAYING') return;
              const res = latest.advanceAyah();
              if (res.nextPhase === 'PLAYING') {
                const b = latest.bundles[res.nextAyahIdx];
                const nextB = latest.bundles[res.nextAyahIdx + 1];
                if (b) {
                  void (async () => {
                    await provider.resolveBundleAudio(b);
                    if (nextB) void provider.resolveBundleAudio(nextB).then(() => deckRef.current?.preloadNext(nextB));
                    await deckRef.current?.play(b, nextB);
                  })();
                }
              }
            }, waqfMs);
            return;
          }

          const res = s.advanceAyah();
          if (res.nextPhase === 'PASS_RESET') {
            waqfTimerRef.current = window.setTimeout(() => {
              waqfTimerRef.current = null;
              const latest = useInstrumentStore.getState();
              if (latest.phase !== 'PASS_RESET') return;
              latest.finishPassReset();
              const updated = useInstrumentStore.getState();
              const startIdx = updated.currentAyahIdx;
              const first = updated.bundles[startIdx];
              const second = updated.bundles[startIdx + 1];
              if (first) {
                void (async () => {
                  await provider.resolveBundleAudio(first);
                  if (second) void provider.resolveBundleAudio(second).then(() => deckRef.current?.preloadNext(second));
                  await deckRef.current?.play(first, second);
                })();
              }
            }, 520);
          } else {
            void bridge.releaseWakeLock();
          }
        }
      });
    }
    return deckRef.current;
  }, [bridge, clearWaqfTimer, provider, showOfflineSequence]);

  const cancelPrefetchIfActive = useCallback(() => {
    const s = useInstrumentStore.getState();
    if (s.phase === 'PREFETCHING') {
      startTokenRef.current += 1;
      s.finishFlipToControl();
    }
  }, []);

  const handleStart = useCallback(async () => {
    setOpenDrawer('none');
    pausedByDrawerRef.current = false;
    clearWaqfTimer();
    const s = useInstrumentStore.getState();
    if (s.phase !== 'IDLE') return;
    const token = ++startTokenRef.current;
    getDeck().unlock();
    playMechanicalClick(true);
    s.beginPrefetch();
    try {
      const verses =
        playbackMode === 'surah' && selectedSurahId !== null
          ? await provider.getSurahVerses(selectedSurahId)
          : await provider.getPageVerses(s.page);
      if (startTokenRef.current !== token) return;
      if (verses.length === 0) {
        throw new Error(`Page ${s.page} not available offline yet`);
      }
      const selected = expandVersesWithBismillah(slicePageVerses(verses, s.rangeStart, s.rangeEnd));
      const reciter = RECITERS[s.reciterId - 1] ?? RECITERS[0];
      // Build all bundles synchronously (<2ms) and resolve ONLY the first bundle before flipping
      const bundles = localMp3Url
        ? provider.buildLocalMp3Bundles(selected, reciter, localMp3Url, localMp3DurationSec)
        : selected.map((v) => provider.buildProvisionalBundle(v, reciter, null));
      if (bundles[0]) {
        await provider.resolveBundleAudio(bundles[0]);
      }
      if (startTokenRef.current !== token) return;
      // Warm second bundle in background during the 560ms flip animation
      if (bundles[1]) {
        void provider.resolveBundleAudio(bundles[1]);
      }
      s.readyToFlip(bundles);
      window.setTimeout(() => {
        if (startTokenRef.current !== token) return;
        const latest = useInstrumentStore.getState();
        if (latest.phase !== 'FLIPPING_TO_SLATE') return;
        latest.enterPlaying();
        void bridge.acquireWakeLock();
        void (async () => {
          if (bundles[0]) await provider.resolveBundleAudio(bundles[0]);
          if (bundles[1]) void provider.resolveBundleAudio(bundles[1]);
          if (bundles[0]) await getDeck().play(bundles[0], bundles[1]);
        })();
      }, 560);
    } catch (err) {
      if (startTokenRef.current !== token) return;
      const msg = err instanceof Error ? err.message : 'Unable to load audio';
      s.failPrefetch(msg);
      if ((typeof navigator !== 'undefined' && navigator.onLine === false) || /offline|failed to fetch/i.test(msg)) {
        showOfflineSequence();
      } else {
        showPeek(msg, true);
      }
    }
  }, [bridge, clearWaqfTimer, getDeck, localMp3DurationSec, localMp3Url, playbackMode, provider, selectedSurahId, showOfflineSequence, showPeek]);

  const handleTogglePause = useCallback(() => {
    const s = useInstrumentStore.getState();
    playMechanicalClick(true);
    if (s.phase === 'PLAYING') {
      clearWaqfTimer();
      getDeck().pause();
      s.togglePause();
      void bridge.releaseWakeLock();
    } else if (s.phase === 'PAUSED') {
      s.togglePause();
      void bridge.acquireWakeLock();
      const latest = useInstrumentStore.getState();
      const curBundle = latest.bundles[latest.currentAyahIdx];
      // If paused during a waqf pause right after an ayah finished, advance to next ayah cleanly
      if (curBundle && latest.activeWordIndex > curBundle.words.length) {
        const res = latest.advanceAyah();
        if (res.nextPhase === 'PLAYING') {
          const b = latest.bundles[res.nextAyahIdx];
          if (b) void getDeck().play(b, latest.bundles[res.nextAyahIdx + 1]);
        }
      } else {
        void getDeck().resume();
      }
    }
  }, [bridge, clearWaqfTimer, getDeck]);

  const handleStopAndFlip = useCallback(() => {
    setOpenDrawer('none');
    setBookmarkTarget(null);
    setWordTarget(null);
    setHoldTarget(null);
    setReadingPanelOpen(false);
    pausedByDrawerRef.current = false;
    clearWaqfTimer();
    startTokenRef.current += 1;
    const s = useInstrumentStore.getState();
    if (s.phase === 'IDLE') return;
    playMechanicalClick(true);
    getDeck().stop();
    void bridge.releaseWakeLock();
    if (s.phase === 'PREFETCHING') {
      s.finishFlipToControl();
      return;
    }
    s.stopAndFlip();
    window.setTimeout(() => {
      useInstrumentStore.getState().finishFlipToControl();
    }, 560);
  }, [bridge, clearWaqfTimer, getDeck]);

  const handleCloseDrawer = useCallback(() => {
    setOpenDrawer('none');
    if (pausedByDrawerRef.current) {
      pausedByDrawerRef.current = false;
      const s = useInstrumentStore.getState();
      if (s.phase === 'PAUSED') {
        s.togglePause();
        void bridge.acquireWakeLock();
        void getDeck().resume();
      }
    }
  }, [bridge, getDeck]);

  const handleToggleDrawer = useCallback(
    (target: 'surahs' | 'offline' | 'bookmarks' | 'notifications' | 'settings') => {
      playMechanicalClick();
      cancelPrefetchIfActive();
      if (openDrawer === target) {
        handleCloseDrawer();
        return;
      }
      const s = useInstrumentStore.getState();
      if (s.phase === 'PLAYING') {
        clearWaqfTimer();
        getDeck().pause();
        s.togglePause();
        void bridge.releaseWakeLock();
        pausedByDrawerRef.current = true;
      }
      setOpenDrawer(target);
    },
    [bridge, cancelPrefetchIfActive, clearWaqfTimer, getDeck, handleCloseDrawer, openDrawer]
  );

  const saveDisplayPrefs = useCallback((lines: number, scale: number) => {
    try {
      localStorage.setItem(DISPLAY_PREFS_KEY, JSON.stringify({ slateLines: lines, textScale: scale }));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const handleCycleLines = useCallback(() => {
    playMechanicalClick();
    setSlateLines((prev) => {
      const next = nextSlateLinePreset(prev);
      saveDisplayPrefs(next, textScale);
      return next;
    });
  }, [saveDisplayPrefs, textScale]);

  const handleStepTextScale = useCallback(
    (delta: 1 | -1) => {
      playMechanicalClick();
      setTextScale((prev) => {
        const next = clampTextScale(prev + delta * TEXT_SCALE_STEP);
        saveDisplayPrefs(slateLines, next);
        return next;
      });
    },
    [saveDisplayPrefs, slateLines]
  );

  const handleCycleSpeed = useCallback(() => {
    playMechanicalClick();
    setPlaybackRate((prev) => {
      const next = SPEED_STEPS[(SPEED_STEPS.indexOf(prev) + 1) % SPEED_STEPS.length];
      getDeck().setPlaybackRate(next);
      return next;
    });
  }, [getDeck]);

  const handleStepSpeed = useCallback(
    (delta: 1 | -1) => {
      playMechanicalClick();
      setPlaybackRate((prev) => {
        const idx = SPEED_STEPS.indexOf(prev);
        const cur = idx === -1 ? 1 : idx;
        const nextIdx = Math.max(0, Math.min(SPEED_STEPS.length - 1, cur + delta));
        const next = SPEED_STEPS[nextIdx];
        getDeck().setPlaybackRate(next);
        setSrAnnouncement(`${next}x`);
        return next;
      });
    },
    [getDeck]
  );

  const handleToggleMute = useCallback(() => {
    playMechanicalClick();
    setIsMuted((prev) => {
      const next = !prev;
      getDeck().setMuted(next);
      setSrAnnouncement(next ? 'Muted' : 'Unmuted');
      return next;
    });
  }, [getDeck]);

  const handleStepAyah = useCallback(
    (delta: 1 | -1) => {
      const s = useInstrumentStore.getState();
      if (s.bundles.length === 0) return;
      const targetIdx = Math.max(0, Math.min(s.bundles.length - 1, s.currentAyahIdx + delta));
      if (targetIdx === s.currentAyahIdx) return;
      playMechanicalClick();
      clearWaqfTimer();
      s.jumpToAyah(targetIdx);
      const target = s.bundles[targetIdx];
      const next = s.bundles[targetIdx + 1];
      if (!target) return;
      setSrAnnouncement(target.verseKey);
      if (s.phase === 'PAUSED') {
        s.togglePause();
        void bridge.acquireWakeLock();
      }
      void (async () => {
        await provider.resolveBundleAudio(target);
        if (next) void provider.resolveBundleAudio(next);
        await getDeck().play(target, next);
      })();
    },
    [bridge, clearWaqfTimer, getDeck, provider]
  );

  const handleStepReciter = useCallback(
    (d: 1 | -1) => {
      store.stepReciter(d);
      const next = RECITERS[useInstrumentStore.getState().reciterId - 1];
      if (next) {
        const msg = `${formatLocalizedDigits(next.id, lang, 2)} · ${getReciterDisplayName(next.id, lang)}`;
        showPeek(msg);
        setSrAnnouncement(msg);
      }
    },
    [lang, showPeek, store]
  );

  const handleStepPage = useCallback(
    (d: 1 | -1) => {
      const live = useInstrumentStore.getState();
      const nextPage = Math.max(1, Math.min(604, live.page + d));
      setSelectedSurahId(null);
      if (playbackMode === 'surah') setPlaybackMode('page');
      const cached = provider.getCachedPageVerses(nextPage);
      live.setPage(nextPage, cached?.length ?? live.pageMaxVerse);
      if (cached && cached.length > 0) {
        setActiveScopeVerses(cached);
        showScopePeek(cached, nextPage, 1, cached.length);
      }
    },
    [playbackMode, provider, showScopePeek]
  );

  const handleStepRange = useCallback(
    (d: 1 | -1) => {
      store.stepRange(d);
      const next = useInstrumentStore.getState();
      showScopePeek(activeScopeVerses, next.page, next.rangeStart, next.rangeEnd);
    },
    [activeScopeVerses, showScopePeek, store]
  );

  const handleStepRepetition = useCallback(
    (d: 1 | -1) => {
      const live = useInstrumentStore.getState();
      const nextRep = Math.max(1, Math.min(99, live.repetition + d));
      live.setRepetition(nextRep);
      setSrAnnouncement(`${strings.repetition} ${formatLocalizedDigits(nextRep, lang, 2)}`);
    },
    [lang, strings.repetition]
  );

  const handleStepRow = useCallback(
    (row: FaceARowIndex, delta: 1 | -1) => {
      playMechanicalClick();
      if (row === 0) handleStepReciter(delta);
      else if (row === 1) handleStepPage(delta);
      else if (row === 2) handleStepRange(delta);
      else handleStepRepetition(delta);
    },
    [handleStepPage, handleStepRange, handleStepReciter, handleStepRepetition]
  );

  const handleFocusRowFromKeyboard = useCallback((row: FaceARowIndex) => {
    setActiveRow(row);
    setFocusRequestSeq((n) => n + 1);
  }, []);

  const flipped =
    store.phase === 'FLIPPING_TO_SLATE' ||
    store.phase === 'PLAYING' ||
    store.phase === 'PAUSED' ||
    store.phase === 'PASS_RESET' ||
    store.phase === 'COMPLETED';

  const loadReadingPageIntoWindow = useCallback(
    async (pageNum: number, direction: 'init' | 'prev' | 'next') => {
      if (pageNum < 1 || pageNum > 604) return;
      if (loadingReadingPagesRef.current.has(pageNum)) return;
      loadingReadingPagesRef.current.add(pageNum);
      try {
        const verses = await provider.getPageVerses(pageNum);
        setReadingPages((prev) => {
          if (prev.some((b) => b.page === pageNum)) return prev;
          const next = [...prev, { page: pageNum, verses }].sort((a, b) => a.page - b.page);
          if (next.length > 7) {
            return direction === 'prev' ? next.slice(0, 7) : next.slice(next.length - 7);
          }
          return next;
        });
      } catch {
        // Ignore offline/unfetched edge page
      } finally {
        loadingReadingPagesRef.current.delete(pageNum);
      }
    },
    [provider]
  );

  useEffect(() => {
    if (!settings.readingMode || !flipped) {
      setVisibleReadingPage(null);
      setReadingPages([]);
      return;
    }
    const base = useInstrumentStore.getState().page;
    const seedPages = [base - 2, base - 1, base, base + 1, base + 2].filter((p) => p >= 1 && p <= 604);
    const cachedBlocks: ReadingPageBlock[] = [];
    for (const p of seedPages) {
      const c = provider.getCachedPageVerses(p);
      if (c && c.length > 0) cachedBlocks.push({ page: p, verses: c });
    }
    if (cachedBlocks.length > 0) {
      setReadingPages(cachedBlocks);
    }
    for (const p of seedPages) {
      void loadReadingPageIntoWindow(p, 'init');
    }
  }, [settings.readingMode, flipped, provider, loadReadingPageIntoWindow]);

  const handleLoadMoreReadingPages = useCallback(
    (direction: 'prev' | 'next') => {
      if (readingPages.length === 0) return;
      const target =
        direction === 'prev'
          ? readingPages[0].page - 1
          : readingPages[readingPages.length - 1].page + 1;
      void loadReadingPageIntoWindow(target, direction);
    },
    [loadReadingPageIntoWindow, readingPages]
  );

  const handleVisibleReadingPageChange = useCallback(
    (pageNum: number, verses: VerseEntry[]) => {
      setVisibleReadingPage((prev) => (prev?.page === pageNum ? prev : { page: pageNum, verses }));
      const live = useInstrumentStore.getState();
      if (live.page !== pageNum && verses.length > 0) {
        live.setPage(pageNum, verses.length);
        setActiveScopeVerses(verses);
        setSelectedSurahId(verses[0]?.surah ?? null);
      }
    },
    []
  );

  const handleToggleReadingMode = useCallback(() => {
    playMechanicalClick(true);
    setSettings((prev) => {
      const next = { ...prev, readingMode: !prev.readingMode };
      saveSettings(next);
      setSrAnnouncement(next.readingMode ? 'Reading Mode ON' : 'Reading Mode OFF');
      return next;
    });
  }, []);


  const activeTranslatorId = settings.translationEditions[lang] ?? getDefaultTranslatorForLang(lang);
  const activeTranslatorMeta = getTranslatorById(activeTranslatorId);
  const trRtl = Boolean(activeTranslatorMeta?.rtl ?? isRtlLanguage(lang));

  const handleCycleTranslationMode = useCallback(() => {
    playMechanicalClick();
    setSettings((prev) => {
      const nextMode: TranslationMode = prev.translationMode === 'off' ? 'ayah' : 'off';
      const next = { ...prev, translationMode: nextMode };
      saveSettings(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (settings.translationMode !== 'ayah') return;
    let cancelled = false;
    const editionSnapshot = activeTranslatorId;

    const surahsToLoad = new Set<number>();
    if (settings.readingMode && readingPages.length > 0) {
      for (const blk of readingPages) {
        for (const v of blk.verses) surahsToLoad.add(v.surah);
      }
    } else {
      for (const v of activeScopeVerses) surahsToLoad.add(v.surah);
      for (const b of store.bundles) {
        if (!b.isBismillah) surahsToLoad.add(b.surah);
      }
    }

    if (surahsToLoad.size === 0) return;

    void Promise.all(
      Array.from(surahsToLoad).map((s) => loadSurahTranslation(editionSnapshot, s))
    ).then((chunks) => {
      if (cancelled) return;
      const merged: Record<string, string> = {};
      for (const c of chunks) Object.assign(merged, c);
      setTranslationsByEdition((prev) => ({
        ...prev,
        [editionSnapshot]: { ...(prev[editionSnapshot] ?? {}), ...merged }
      }));
    });

    return () => {
      cancelled = true;
    };
  }, [
    settings.translationMode,
    settings.readingMode,
    activeTranslatorId,
    readingPages,
    store.bundles,
    activeScopeVerses
  ]);

  useEdgeKeyboardShortcuts({
    phase: store.phase,
    flipped,
    rtl: isRtlLanguage(lang),
    drawerOpen: openDrawer !== 'none',
    activeRow,
    rangeFocus: store.rangeFocus,
    onCloseDrawer: handleCloseDrawer,
    onFocusRow: handleFocusRowFromKeyboard,
    onFocusRange: (f) => store.setRangeFocus(f),
    onStepRow: handleStepRow,
    onStart: handleStart,
    onTogglePause: handleTogglePause,
    onStopAndFlip: handleStopAndFlip,
    onStepAyah: handleStepAyah,
    onStepSpeed: handleStepSpeed,
    onToggleMute: handleToggleMute,
    onToggleReadingMode: handleToggleReadingMode,
    onCycleTranslationMode: handleCycleTranslationMode
  });

  const handleTapAyahForBookmark = useCallback((target: BookmarkTapTarget) => {
    playMechanicalClick();
    setBookmarkTarget(target);
  }, []);

  const handleSelectBookmark = useCallback(
    async (bm: QuranBookmark) => {
      playMechanicalClick(true);
      pausedByDrawerRef.current = false;
      clearWaqfTimer();
      getDeck().stop();
      void bridge.releaseWakeLock();
      useInstrumentStore.getState().finishFlipToControl();

      if (bm.type === 'surah') {
        setPlaybackMode('surah');
        setSelectedSurahId(bm.surahId);
        try {
          const allVerses = await provider.getSurahVerses(bm.surahId);
          useInstrumentStore.getState().setPage(bm.page, allVerses.length || 7);
          setActiveScopeVerses(allVerses);
          const surahName = getSurahDisplayName(bm.surahId, lang);
          showPeek(surahName);
        } catch {
          useInstrumentStore.getState().setPage(bm.page, 7);
        }
        return;
      }

      setPlaybackMode('page');
      setSelectedSurahId(null);
      try {
        const verses = await provider.getPageVerses(bm.page);
        const total = Math.max(1, verses.length);
        const matchIdx = verses.findIndex((v) => v.surah === bm.surahId && v.ayah === bm.ayah);
        const idx = matchIdx >= 0 ? matchIdx + 1 : 1;
        const st = useInstrumentStore.getState();
        st.setPage(bm.page, total);
        st.setRangeFocus('start');
        useInstrumentStore.setState({ rangeStart: idx, rangeEnd: idx });
        setActiveScopeVerses(verses);
        showScopePeek(verses, bm.page, idx, idx);
      } catch {
        useInstrumentStore.getState().setPage(bm.page, 7);
      }
    },
    [bridge, clearWaqfTimer, getDeck, lang, provider, showPeek, showScopePeek]
  );

  const handleRunUpdateCheck = useCallback(async () => {
    setUpdateProgress((p) => ({ ...p, phase: 'checking' }));
    const res = await checkForAppUpdate();
    if (res) setUpdateInfo(res);
    setUpdateProgress((p) => (p.phase === 'checking' ? { ...p, phase: 'idle' } : p));
  }, []);

  const handleStartUpdate = useCallback(() => {
    if (!updateInfo) return;
    playMechanicalClick(true);
    void downloadAndInstallUpdate(updateInfo, setUpdateProgress);
  }, [updateInfo]);

  useEffect(() => {
    if (justUpdatedVer) {
      void playNotificationChime(settings.notifSound, settings.customNotifSoundDataUrl);
      if (settings.osNotifications) {
        const uCopy = getUpdateSoundFeedCopy(lang);
        void sendOsNotification(uCopy.updatedTitle, uCopy.updatedBody(formatLocalizedDigits(justUpdatedVer, lang)));
      }
    }
  }, [justUpdatedVer]);

  const lastNotifiedVerRef = useRef<string | null>(null);
  const lastCheckAtRef = useRef<number>(0);

  useEffect(() => {
    if (!settings.autoCheckUpdates && !settings.autoUpdate) return;
    const runCheck = (force = false) => {
      const now = Date.now();
      if (!force && now - lastCheckAtRef.current < 15000) return;
      lastCheckAtRef.current = now;
      void checkForAppUpdate().then((res) => {
        if (!res) return;
        setUpdateInfo(res);
        if (res.available) {
          if (settings.autoUpdate && useInstrumentStore.getState().phase === 'IDLE' && autoTriggeredVerRef.current !== res.latestVersion) {
            autoTriggeredVerRef.current = res.latestVersion;
            void downloadAndInstallUpdate(res, setUpdateProgress);
          } else if (lastNotifiedVerRef.current !== res.latestVersion) {
            lastNotifiedVerRef.current = res.latestVersion;
            void playNotificationChime(settings.notifSound, settings.customNotifSoundDataUrl);
            if (settings.osNotifications) {
              const nCopy = getNotificationCopy(lang);
              const uCopy = getUpdateSoundFeedCopy(lang);
              void sendOsNotification(
                nCopy.updateAvailableTitle(formatLocalizedDigits(res.latestVersion, lang)),
                uCopy.versionAvailable(formatLocalizedDigits(res.latestVersion, lang))
              );
            }
          }
        }
      });
    };
    const onFocusOrOnline = () => runCheck(false);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') runCheck(false);
    };
    const t = window.setTimeout(() => runCheck(true), 1800);
    const interval = window.setInterval(() => runCheck(true), 180000);
    window.addEventListener('online', onFocusOrOnline);
    window.addEventListener('focus', onFocusOrOnline);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(interval);
      window.removeEventListener('online', onFocusOrOnline);
      window.removeEventListener('focus', onFocusOrOnline);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [settings.autoCheckUpdates, settings.autoUpdate, settings.osNotifications, settings.notifSound, settings.customNotifSoundDataUrl, lang]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    playMechanicalClick();
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      setClickSfxEnabled(next.clickSfx);
      return next;
    });
  }, []);

  const notifications = useMemo<AppNotification[]>(() => {
    const list: AppNotification[] = [];
    const nCopy = getNotificationCopy(lang);
    const bCopy = getBookmarkCopy(lang);

    const uCopy = getUpdateSoundFeedCopy(lang);
    if (justUpdatedVer && !dismissedNotifs[`updated:${justUpdatedVer}`]) {
      const id = `updated:${justUpdatedVer}`;
      list.push({
        id,
        kind: 'info',
        title: uCopy.updatedTitle,
        body: uCopy.updatedBody(formatLocalizedDigits(justUpdatedVer, lang)),
        read: Boolean(readNotifMap[id]),
        createdAt: Date.now()
      });
    }

    if (updateInfo?.available && !dismissedNotifs[`upd:${updateInfo.latestVersion}`]) {
      const id = `upd:${updateInfo.latestVersion}`;
      list.push({
        id,
        kind: 'update',
        title: nCopy.updateAvailableTitle(formatLocalizedDigits(updateInfo.latestVersion, lang)),
        body: uCopy.versionAvailable(formatLocalizedDigits(updateInfo.latestVersion, lang)),
        read: Boolean(readNotifMap[id]),
        createdAt: Date.now()
      });
    }

    if (settings.bookmarkReminders && bookmarks.length > 0) {
      const latestBm = bookmarks[0];
      const id = `bm:${latestBm.id}`;
      if (!dismissedNotifs[id]) {
        const sName = getSurahDisplayName(latestBm.surahId, lang);
        const label =
          latestBm.type === 'ayah' && latestBm.ayah !== undefined
            ? bCopy.ayahLabel(sName, formatLocalizedDigits(latestBm.surahId, lang), formatLocalizedDigits(latestBm.ayah, lang))
            : bCopy.surahLabel(sName, formatLocalizedDigits(latestBm.surahId, lang, 3));
        list.push({
          id,
          kind: 'bookmark',
          title: nCopy.bookmarkReminderTitle,
          body: nCopy.bookmarkReminderBody(label),
          read: Boolean(readNotifMap[id]),
          createdAt: latestBm.createdAt,
          bookmarkId: latestBm.id
        });
      }
    }

    return list;
  }, [bookmarks, dismissedNotifs, justUpdatedVer, lang, readNotifMap, settings.bookmarkReminders, updateInfo]);

  const unreadNotifCount = useMemo(
    () => notifications.filter((n) => !n.read).length + (updateInfo?.available && !notifications.some((n) => n.kind === 'update') ? 1 : 0),
    [notifications, updateInfo]
  );

  const handleMarkAllNotifsRead = useCallback(() => {
    playMechanicalClick();
    setReadNotifMap((prev) => {
      const next = { ...prev };
      for (const n of notifications) next[n.id] = true;
      saveReadNotificationIds(next);
      return next;
    });
    setJustUpdatedVer(null);
  }, [notifications]);

  const handleClearNotifs = useCallback(() => {
    playMechanicalClick();
    setDismissedNotifs((prev) => {
      const next = { ...prev };
      for (const n of notifications) next[n.id] = true;
      return next;
    });
    setJustUpdatedVer(null);
  }, [notifications]);

  const activeTab: ActiveTab =
    openDrawer === 'surahs'
      ? 'surahs'
      : openDrawer === 'offline'
      ? 'offline'
      : openDrawer === 'bookmarks'
      ? 'bookmarks'
      : openDrawer === 'notifications'
      ? 'notifications'
      : openDrawer === 'settings'
      ? 'settings'
      : flipped
      ? 'face-b'
      : 'face-a';

  const currentReciter = RECITERS[store.reciterId - 1] ?? RECITERS[0];
  const verseSpan = formatTelemetryRange(
    store.bundles
      .filter((b) => !b.isBismillah)
      .map((b) => ({ verseKey: b.verseKey, surah: b.surah, ayah: b.ayah, textUthmani: '' }))
  );
  const effectivePage = settings.readingMode && visibleReadingPage ? visibleReadingPage.page : store.page;
  const effectiveSpan =
    settings.readingMode && visibleReadingPage && visibleReadingPage.verses.length > 0
      ? formatTelemetryRange(visibleReadingPage.verses)
      : verseSpan;
  const baseTelemetryLeft = formatFaceBTelemetry({
    currentPass: store.currentPass,
    repetition: store.repetition,
    playbackMode: settings.readingMode && visibleReadingPage ? 'page' : playbackMode,
    selectedSurahId,
    page: effectivePage,
    verseSpan: effectiveSpan,
    lang
  });
  const telemetryLeft = localMp3Name ? `${localMp3Name} · ${baseTelemetryLeft}` : baseTelemetryLeft;

  // Map 1-based scope indices to actual Surah Ayah numbers for Face A LEDs
  const displayRangeStart = activeScopeVerses[store.rangeStart - 1]?.ayah ?? store.rangeStart;
  const displayRangeEnd = activeScopeVerses[store.rangeEnd - 1]?.ayah ?? store.rangeEnd;

  const edgeClassName =
    store.phase === 'PREFETCHING'
      ? 'prefetching'
      : flipped
      ? store.phase === 'PAUSED'
        ? 'slate-paused'
        : 'slate-active'
      : '';

  return (
    <>
      <Chassis
        flipped={flipped}
        activeTab={activeTab}
        lang={lang}
        strings={strings}
        onSelectLanguage={(code) => {
          playMechanicalClick();
          setLang(code);
          saveLanguage(code);
          const activeSurah = activeScopeVerses[0]?.surah ?? selectedSurahId ?? 2;
          showPeek(
            `${formatLocalizedDigits(store.reciterId, code, 2)} · ${getReciterDisplayName(store.reciterId, code)} · ${getSurahDisplayName(activeSurah, code)}`
          );
        }}
        edgeClassName={edgeClassName}
        onSelectFaceA={handleStopAndFlip}
        onSelectFaceB={handleStart}
        onToggleSurahs={() => handleToggleDrawer('surahs')}
        onToggleOffline={() => handleToggleDrawer('offline')}
        onToggleBookmarks={() => handleToggleDrawer('bookmarks')}
        bookmarkCount={bookmarks.length}
        onToggleNotifications={() => handleToggleDrawer('notifications')}
        onToggleSettings={() => handleToggleDrawer('settings')}
        unreadNotifCount={unreadNotifCount}
        translationMode={settings.translationMode}
        activeTranslatorId={activeTranslatorId}
        onSelectTranslationMode={(mode) => {
          handleUpdateSettings({ translationMode: mode });
        }}
        onSelectTranslator={(editionId) => {
          handleUpdateSettings({
            translationEditions: { ...settings.translationEditions, [lang]: editionId }
          });
        }}
        onEdgePressStart={() => {
          didLongPress.current = false;
          if (store.phase !== 'IDLE') {
            longPressTimer.current = window.setTimeout(() => {
              didLongPress.current = true;
              handleStopAndFlip();
            }, 450);
          }
        }}
        onEdgePressEnd={() => {
          if (longPressTimer.current) window.clearTimeout(longPressTimer.current);
          if (store.phase === 'IDLE') void handleStart();
          else if (store.phase === 'PREFETCHING') handleStopAndFlip();
          else if (!didLongPress.current) handleTogglePause();
        }}
        overlays={
          <>
            <SurahDrawer
              open={openDrawer === 'surahs'}
              currentPage={store.page}
              selectedSurahId={selectedSurahId}
              playbackMode={playbackMode}
              lang={lang}
              strings={strings}
              onChangeMode={(m) => {
                playMechanicalClick();
                setPlaybackMode(m);
                if (m === 'surah' && selectedSurahId === null) {
                  // Default Full Surah Mode to the Surah at the start of the current page
                  const firstOnPage = activeScopeVerses[0]?.surah ?? 1;
                  setSelectedSurahId(firstOnPage);
                }
              }}
              onSelectSurah={(surahId, startPage) => {
                playMechanicalClick(true);
                pausedByDrawerRef.current = false;
                if (store.phase !== 'IDLE') handleStopAndFlip();
                setSelectedSurahId(surahId);
                const sr = SURAHS[surahId - 1];

                if (playbackMode === 'surah') {
                  const cachedSurah = provider.getCachedSurahVerses(surahId);
                  const totalAyahs = cachedSurah?.length ?? sr?.ayahs ?? store.pageMaxVerse;
                  store.setPageRange(startPage, totalAyahs, 1, totalAyahs);
                  if (cachedSurah) setActiveScopeVerses(cachedSurah);
                  if (sr) showPeek(`FULL SURAH · ${getSurahDisplayName(sr.id, lang)} (1–${sr.ayahs})`);
                } else {
                  const cachedPage = provider.getCachedPageVerses(startPage);
                  if (cachedPage && cachedPage.length > 0) {
                    setActiveScopeVerses(cachedPage);
                    const slice = getSurahSliceOnPage(cachedPage, surahId);
                    if (slice) {
                      store.setPageRange(startPage, cachedPage.length, slice.rangeStart, slice.rangeEnd);
                      showScopePeek(cachedPage, startPage, slice.rangeStart, slice.rangeEnd);
                    } else {
                      store.setPage(startPage, cachedPage.length);
                      if (sr) showPeek(`P.${String(startPage).padStart(3, '0')} · ${getSurahDisplayName(sr.id, lang)} (${sr.ayahs}v)`);
                    }
                  } else {
                    store.setPage(startPage, store.pageMaxVerse);
                    if (sr) showPeek(`P.${String(startPage).padStart(3, '0')} · ${getSurahDisplayName(sr.id, lang)} (${sr.ayahs}v)`);
                  }
                }
              }}
              onClose={handleCloseDrawer}
            />
            <OfflineDrawer
              open={openDrawer === 'offline'}
              reciters={RECITERS}
              currentPage={store.page}
              selectedSurahId={selectedSurahId}
              bridge={bridge}
              lang={lang}
              strings={strings}
              onSelectReciter={(id) => {
                playMechanicalClick();
                store.setReciter(id);
                const r = RECITERS[id - 1];
                if (r) showPeek(`${formatLocalizedDigits(r.id, lang, 2)} · ${getReciterDisplayName(r.id, lang)}`);
                handleCloseDrawer();
              }}
              onClose={handleCloseDrawer}
            />
            <BookmarkDrawer
              open={openDrawer === 'bookmarks'}
              bookmarks={bookmarks}
              lang={lang}
              strings={strings}
              onSelectBookmark={(bm) => {
                void handleSelectBookmark(bm);
              }}
              onRemoveBookmark={(id) => {
                playMechanicalClick();
                setBookmarks((prev) => removeBookmarkById(prev, id));
              }}
              onClose={handleCloseDrawer}
            />
            <NotificationDrawer
              open={openDrawer === 'notifications'}
              notifications={notifications}
              updateInfo={updateInfo}
              updateProgress={updateProgress}
              lang={lang}
              strings={strings}
              onStartUpdate={handleStartUpdate}
              onOpenBookmarkId={(bmId) => {
                const found = bookmarks.find((b) => b.id === bmId);
                if (found) void handleSelectBookmark(found);
              }}
              onMarkAllRead={handleMarkAllNotifsRead}
              onClearAll={handleClearNotifs}
              onClose={handleCloseDrawer}
            />
            <SettingsDrawer
              open={openDrawer === 'settings'}
              settings={settings}
              appVersion={APP_VERSION}
              updateInfo={updateInfo}
              updateProgress={updateProgress}
              slateLines={slateLines}
              textScale={textScale}
              lang={lang}
              strings={strings}
              onUpdateSettings={handleUpdateSettings}
              onCheckUpdates={() => {
                playMechanicalClick();
                void handleRunUpdateCheck();
              }}
              onStartUpdate={handleStartUpdate}
              onSetSlateLines={(lines) => {
                playMechanicalClick();
                setSlateLines(lines);
                saveDisplayPrefs(lines, textScale);
              }}
              onStepTextScale={handleStepTextScale}
              onSelectLanguage={(code) => {
                playMechanicalClick();
                setLang(code);
                saveLanguage(code);
              }}
              onPreviewNotifSound={(id) => {
                void playNotificationChime(id, settings.customNotifSoundDataUrl);
              }}
              onToggleOsNotifications={() => {
                const nextEnabled = !settings.osNotifications;
                handleUpdateSettings({ osNotifications: nextEnabled });
                if (nextEnabled) {
                  void requestOsNotificationPermission();
                }
              }}
              onClose={handleCloseDrawer}
            />
          </>
        }
      >
        <ControlFace
          reciterId={store.reciterId}
          page={store.page}
          pageMaxVerse={store.pageMaxVerse}
          activeSurahId={activeScopeVerses[0]?.surah ?? selectedSurahId ?? 2}
          rangeStart={displayRangeStart}
          rangeEnd={displayRangeEnd}
          rangeFocus={store.rangeFocus}
          repetition={store.repetition}
          activeRow={activeRow}
          focusRequestSeq={focusRequestSeq}
          bezelPeek={bezelPeek}
          isError={peekError}
          localMp3Loaded={Boolean(localMp3Url)}
          lang={lang}
          strings={strings}
          onSelectRow={setActiveRow}
          onStepReciter={handleStepReciter}
          onStepPage={handleStepPage}
          onStepRange={handleStepRange}
          onFocusRange={(f) => store.setRangeFocus(f)}
          onStepRepetition={handleStepRepetition}
          onOpenMp3Slot={() => {
            playMechanicalClick();
            fileInputRef.current?.click();
          }}
          onClearMp3Slot={() => {
            playMechanicalClick();
            if (localMp3Url) URL.revokeObjectURL(localMp3Url);
            setLocalMp3Url(null);
            setLocalMp3Name(null);
            setLocalMp3DurationSec(0);
          }}
        />

        <RecitationSlate
          bundles={store.bundles}
          currentAyahIdx={store.currentAyahIdx}
          activeWordIndex={store.activeWordIndex}
          phase={store.phase}
          currentPage={effectivePage}
          readingMode={settings.readingMode}
          readingPages={readingPages}
          telemetryLeft={telemetryLeft}
          telemetryRight={getReciterShortName(currentReciter.id, lang)}
          playbackRate={playbackRate}
          isMuted={isMuted}
          slateLines={slateLines}
          textScale={textScale}
          lang={lang}
          strings={strings}
          translationMode={settings.translationMode}
          trRtl={trRtl}
          ayahTranslations={translationsByEdition[activeTranslatorId] ?? {}}
          onCycleSpeed={handleCycleSpeed}
          onCycleLines={handleCycleLines}
          onStepTextScale={handleStepTextScale}
          onToggleMute={handleToggleMute}
          onTapAyah={handleTapAyahForBookmark}
          onTapWord={(wt) => {
            playMechanicalClick();
            setWordTarget(wt);
          }}
          onHoldReadingPanel={(ht) => {
            playMechanicalClick(true);
            setHoldTarget(ht);
            setReadingPanelOpen(true);
          }}
          onLoadMoreReadingPages={handleLoadMoreReadingPages}
          onVisibleReadingPageChange={handleVisibleReadingPageChange}
          onStopAndFlip={handleStopAndFlip}
        />
      </Chassis>
      <ReadingModePanel
        open={readingPanelOpen}
        readingMode={settings.readingMode}
        target={
          holdTarget ?? {
            surahId: visibleReadingPage?.verses[0]?.surah ?? activeScopeVerses[0]?.surah ?? selectedSurahId ?? 1,
            ayah: visibleReadingPage?.verses[0]?.ayah ?? activeScopeVerses[0]?.ayah ?? 1,
            page: effectivePage
          }
        }
        ayahSaved={
          holdTarget
            ? bookmarks.some((b) => b.id === makeBookmarkId('ayah', holdTarget.surahId, holdTarget.ayah))
            : false
        }
        surahSaved={
          holdTarget
            ? bookmarks.some((b) => b.id === makeBookmarkId('surah', holdTarget.surahId))
            : false
        }
        lang={lang}
        onToggleReadingMode={handleToggleReadingMode}
        onToggleBookmarkAyah={(t) => {
          playMechanicalClick();
          setBookmarks((prev) => toggleAyahBookmark(prev, t.surahId, t.ayah, t.page).next);
        }}
        onToggleBookmarkSurah={(surahId) => {
          playMechanicalClick();
          const meta = SURAHS[surahId - 1];
          const sp = meta?.startPage ?? store.page;
          setBookmarks((prev) => toggleSurahBookmark(prev, surahId, sp).next);
        }}
        onClose={() => {
          setReadingPanelOpen(false);
          setHoldTarget(null);
        }}
      />
      <WordMeaningPopup
        target={wordTarget}
        lang={lang}
        onClose={() => setWordTarget(null)}
      />
      <BookmarkPopup
        target={bookmarkTarget}
        lang={lang}
        ayahSaved={
          bookmarkTarget
            ? bookmarks.some((b) => b.id === makeBookmarkId('ayah', bookmarkTarget.surahId, bookmarkTarget.ayah))
            : false
        }
        surahSaved={
          bookmarkTarget
            ? bookmarks.some((b) => b.id === makeBookmarkId('surah', bookmarkTarget.surahId))
            : false
        }
        onToggleAyah={(t) => {
          playMechanicalClick();
          setBookmarks((prev) => toggleAyahBookmark(prev, t.surahId, t.ayah, t.page).next);
        }}
        onToggleSurah={(surahId) => {
          playMechanicalClick();
          const meta = SURAHS[surahId - 1];
          const sp = meta?.startPage ?? store.page;
          setBookmarks((prev) => toggleSurahBookmark(prev, surahId, sp).next);
        }}
        onClose={() => setBookmarkTarget(null)}
      />
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {srAnnouncement}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/*"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          if (localMp3Url) URL.revokeObjectURL(localMp3Url);
          const url = URL.createObjectURL(f);
          setLocalMp3Url(url);
          setLocalMp3Name(f.name);
          setLocalMp3DurationSec(0);
          const probe = new Audio();
          probe.preload = 'metadata';
          probe.src = url;
          probe.onloadedmetadata = () => {
            if (Number.isFinite(probe.duration) && probe.duration > 0) {
              setLocalMp3DurationSec(probe.duration);
            }
            probe.src = '';
          };
          showPeek(`Loaded: ${f.name.slice(0, 32)}`);
        }}
      />
    </>
  );
};

export default App;
