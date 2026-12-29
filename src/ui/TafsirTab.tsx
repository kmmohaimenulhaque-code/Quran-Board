import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatLocalizedDigits, isRtlLanguage, type LangCode } from '../core/i18n';
import {
  fetchAyahTafsirOnline,
  isTafsirBookmarked,
  loadLastTafsirSelection,
  loadTafsirBookmarks,
  loadTafsirCatalog,
  saveLastTafsirSelection,
  sortEditionsAppLangFirst,
  toggleTafsirBookmark,
  type TafsirAyahResponse,
  type TafsirBookGroup,
  type TafsirCatalogPayload,
  type TafsirEditionRecord
} from '../core/tafsir';
import {
  downloadFullBookTafsirPack,
  downloadSurahTafsirPack,
  getAllOfflineEditionMeta,
  isEditionDownloaded,
  isFullBookDownloaded,
  isSurahPackDownloaded,
  readAyahFromOfflinePack,
  removeEditionOfflinePacks,
  resyncStaleTafsirPacks,
  type PackDownloadProgress
} from '../core/tafsir-offline';
import {
  getTafsirUiCopy,
  localizeTafsirAuthor,
  localizeTafsirBookTitle,
  localizeTafsirLanguageName
} from '../core/tafsir-i18n';

interface TafsirTabProps {
  surahId: number;
  ayah: number;
  lang: LangCode;
}

export const TafsirTab: React.FC<TafsirTabProps> = ({ surahId, ayah, lang }) => {
  const copy = getTafsirUiCopy(lang);
  const uiRtl = isRtlLanguage(lang);
  const ayahKey = `${surahId}:${ayah}`;

  const [catalog, setCatalog] = useState<TafsirCatalogPayload | null>(null);
  const [selectedEdition, setSelectedEdition] = useState<TafsirEditionRecord | null>(null);
  const [loadingAyah, setLoadingAyah] = useState(false);
  const [ayahData, setAyahData] = useState<TafsirAyahResponse | null>(null);
  const [showFull, setShowFull] = useState(false);
  const [bookmarks, setBookmarks] = useState(() => loadTafsirBookmarks());
  const [lastUsed, setLastUsed] = useState(() => loadLastTafsirSelection());
  const [offlineMetaVersion, setOfflineMetaVersion] = useState(0);
  const [downloadProgress, setDownloadProgress] = useState<PackDownloadProgress | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Always start on the book list when switching to a new ayah.
  useEffect(() => {
    setSelectedEdition(null);
    setShowFull(false);
    setAyahData(null);
    setDownloadError(null);
  }, [surahId, ayah]);

  // Load dynamic catalog (with bundled 23-edition fallback) & run quiet 7-day re-sync.
  useEffect(() => {
    let cancelled = false;
    void loadTafsirCatalog().then((cat) => {
      if (cancelled) return;
      setCatalog(cat);
      void resyncStaleTafsirPacks(cat.editions).then((updated) => {
        if (!cancelled && updated > 0) setOfflineMetaVersion((v) => v + 1);
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load ayah Tafsir whenever an edition is tapped (offline pack / bundled -> online proxy/v4).
  useEffect(() => {
    if (!selectedEdition) return;
    let cancelled = false;
    setLoadingAyah(true);
    setShowFull(false);
    setAyahData(null);
    setDownloadError(null);

    const run = async () => {
      const offlineHit = await readAyahFromOfflinePack(ayahKey, selectedEdition);
      if (offlineHit && !cancelled) {
        setAyahData(offlineHit);
        setLoadingAyah(false);
        return;
      }
      const online = await fetchAyahTafsirOnline(ayahKey, selectedEdition);
      if (!cancelled) {
        setAyahData(online);
        setLoadingAyah(false);
      }
    };
    void run();

    return () => {
      cancelled = true;
    };
  }, [selectedEdition, ayahKey]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const offlineMetaMap = useMemo(
    () => getAllOfflineEditionMeta(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [offlineMetaVersion]
  );

  const handleOpenEdition = (edition: TafsirEditionRecord) => {
    setSelectedEdition(edition);
    const sel = {
      bookSlug: edition.bookSlug,
      editionId: String(edition.id),
      languageCode: edition.languageCode
    };
    saveLastTafsirSelection(sel);
    setLastUsed(sel);
  };

  const handleToggleBookmark = (edition: TafsirEditionRecord, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const res = toggleTafsirBookmark({ surahId, ayah, edition });
    setBookmarks(res.bookmarks);
  };

  const handleDownloadSurah = async () => {
    if (!selectedEdition || selectedEdition.downloadAllowed === false) return;
    setDownloadError(null);
    setDownloadProgress({
      editionId: String(selectedEdition.id),
      completedSurahs: 0,
      totalSurahs: 1,
      currentSurah: surahId,
      done: false
    });
    try {
      await downloadSurahTafsirPack(selectedEdition, surahId, (p) => setDownloadProgress(p));
      setOfflineMetaVersion((v) => v + 1);
    } catch {
      setDownloadError(copy.offlineEmpty);
    } finally {
      setDownloadProgress(null);
    }
  };

  const handleDownloadFullBook = async () => {
    if (!selectedEdition || selectedEdition.downloadAllowed === false) return;
    setDownloadError(null);
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setDownloadProgress({
      editionId: String(selectedEdition.id),
      completedSurahs: offlineMetaMap[String(selectedEdition.id)]?.downloadedSurahs.length ?? 0,
      totalSurahs: 114,
      currentSurah: 1,
      done: false
    });
    try {
      await downloadFullBookTafsirPack(
        selectedEdition,
        (p) => setDownloadProgress(p),
        ctrl.signal
      );
      setOfflineMetaVersion((v) => v + 1);
    } catch {
      setDownloadError(copy.offlineEmpty);
    } finally {
      setDownloadProgress(null);
    }
  };

  const handleRemovePack = async () => {
    if (!selectedEdition) return;
    await removeEditionOfflinePacks(selectedEdition.id);
    setOfflineMetaVersion((v) => v + 1);
  };

  const renderBookRow = (book: TafsirBookGroup) => {
    const orderedEditions = sortEditionsAppLangFirst(book.editions, lang);
    const isLastBook = lastUsed?.bookSlug === book.bookSlug;
    const localTitle = localizeTafsirBookTitle(book.bookSlug, book.bookTitle, lang);
    const localAuthor = localizeTafsirAuthor(book.bookSlug, book.author, lang);

    return (
      <div
        key={book.bookSlug}
        className={`tafsir-book-row ${book.isGoldStandard ? 'is-gold' : ''} ${isLastBook ? 'is-last-used' : ''}`}
      >
        <div className="tafsir-book-meta">
          <div className="tafsir-book-title-line">
            <span className="tafsir-book-title">{localTitle}</span>
            {book.isGoldStandard && (
              <span className="tafsir-gold-badge">{copy.goldBadge}</span>
            )}
          </div>
          {localAuthor && <div className="tafsir-book-author">{localAuthor}</div>}
        </div>

        <div className="tafsir-lang-tags">
          {orderedEditions.map((ed) => {
            const matchesAppLang = ed.languageCode.toLowerCase() === lang.toLowerCase();
            const isDownloaded = Boolean(ed.isBundledOffline) || isEditionDownloaded(ed.id);
            const isSavedBookmark = isTafsirBookmarked(ayahKey, ed.id, bookmarks);
            const isLastEd = lastUsed?.editionId === String(ed.id);
            const localLangName = localizeTafsirLanguageName(ed.languageCode, ed.languageName, lang);

            return (
              <button
                key={String(ed.id)}
                type="button"
                className={`tafsir-lang-pill ${matchesAppLang ? 'glow' : ''} ${isLastEd ? 'last-used' : ''}`}
                onClick={() => handleOpenEdition(ed)}
              >
                <span>{localLangName}</span>
                {isDownloaded && (
                  <span className="tafsir-pill-dot offline" title={copy.offlineBadge} aria-label={copy.offlineBadge} />
                )}
                {isSavedBookmark && (
                  <span className="tafsir-pill-star" title={copy.bookmarked} aria-label={copy.bookmarked}>
                    ★
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // Reader View (after tapping a language tag)
  if (selectedEdition) {
    const edId = String(selectedEdition.id);
    const saved = isTafsirBookmarked(ayahKey, edId, bookmarks);
    const surahSaved = isSurahPackDownloaded(edId, surahId);
    const fullSaved = isFullBookDownloaded(edId);
    const isBundled = Boolean(selectedEdition.isBundledOffline);
    const anyOffline = isBundled || isEditionDownloaded(edId);
    const canDownload = !selectedEdition.isShanENuzul && selectedEdition.downloadAllowed !== false;
    const isDownloading = downloadProgress?.editionId === edId;
    const localTitle = localizeTafsirBookTitle(selectedEdition.bookSlug, selectedEdition.bookTitle, lang);
    const localAuthor = localizeTafsirAuthor(selectedEdition.bookSlug, selectedEdition.author, lang);
    const localLangName = localizeTafsirLanguageName(selectedEdition.languageCode, selectedEdition.languageName, lang);
    const isNonCommercial = selectedEdition.licenseNote === 'non_commercial' || ayahData?.licenseNote === 'non_commercial';
    const isOnlineOnly = selectedEdition.licenseNote === 'online_only_attribution';

    return (
      <div className="tafsir-reader" dir={uiRtl ? 'rtl' : 'ltr'}>
        <div className="tafsir-reader-bar">
          <button
            type="button"
            className="tafsir-back-btn"
            onClick={() => setSelectedEdition(null)}
          >
            <span aria-hidden="true">{uiRtl ? '→' : '←'}</span>
            <span>{copy.backToBooks}</span>
          </button>

          <div className="tafsir-reader-actions">
            {anyOffline ? (
              <span className="tafsir-offline-chip">{copy.offlineBadge}</span>
            ) : isOnlineOnly ? (
              <span className="tafsir-online-chip">{copy.onlineOnlyBadge}</span>
            ) : null}
            <button
              type="button"
              className={`tafsir-bookmark-btn ${saved ? 'active' : ''}`}
              aria-pressed={saved}
              onClick={(e) => handleToggleBookmark(selectedEdition, e)}
            >
              <span aria-hidden="true">{saved ? '★' : '☆'}</span>
              <span>{saved ? copy.bookmarked : copy.bookmark}</span>
            </button>
          </div>
        </div>

        <div className="tafsir-reader-head">
          <div className="tafsir-reader-title">{localTitle}</div>
          <div className="tafsir-reader-sub">
            <span>{localLangName}</span>
            <span>·</span>
            <span>
              {formatLocalizedDigits(surahId, lang)}:{formatLocalizedDigits(ayah, lang)}
            </span>
          </div>
          {isNonCommercial && (
            <div className="tafsir-license-pill">{copy.licenseNonCommercial}</div>
          )}
        </div>

        <div
          className={`tafsir-reader-body ${selectedEdition.direction === 'rtl' ? 'rtl-prose' : 'ltr-prose'}`}
          dir={selectedEdition.direction}
          lang={selectedEdition.languageCode}
        >
          {loadingAyah ? (
            <div className="word-popup-muted">{copy.loading}</div>
          ) : ayahData?.found ? (
            <>
              {ayahData.grading && (
                <div className="tafsir-grading-pill">
                  {copy.gradingLabel}: {ayahData.grading}
                </div>
              )}
              {showFull || !ayahData.isTruncated ? (
                <div
                  className="tafsir-html-content"
                  dangerouslySetInnerHTML={{ __html: ayahData.fullHtml }}
                />
              ) : (
                <div className="tafsir-preview-text">{ayahData.previewText}</div>
              )}
            </>
          ) : ayahData?.emptyReason === 'known_gap' ? (
            <div className="tafsir-empty-box">{copy.knownGap}</div>
          ) : ayahData?.emptyReason === 'dataset_pending' ? (
            <div className="tafsir-empty-box">{copy.shanPending}</div>
          ) : ayahData?.emptyReason === 'offline' ? (
            <div className="tafsir-empty-box">{copy.offlineEmpty}</div>
          ) : (
            <div className="tafsir-empty-box">{copy.noReport}</div>
          )}
        </div>

        {ayahData?.found && ayahData.isTruncated && (
          <button
            type="button"
            className="tafsir-readmore-btn"
            onClick={() => setShowFull((v) => !v)}
          >
            {showFull ? copy.showLess : copy.readMore}
          </button>
        )}

        {canDownload ? (
          <div className="tafsir-pack-controls">
            <button
              type="button"
              className="tafsir-pack-btn"
              disabled={isDownloading || surahSaved}
              onClick={handleDownloadSurah}
            >
              {surahSaved ? `✓ ${copy.surahSaved}` : copy.downloadSurah}
            </button>

            <button
              type="button"
              className="tafsir-pack-btn"
              disabled={isDownloading || fullSaved}
              onClick={handleDownloadFullBook}
            >
              {fullSaved
                ? `✓ ${copy.fullBookSaved}`
                : isDownloading && downloadProgress && downloadProgress.totalSurahs > 1
                ? `${copy.downloading} ${downloadProgress.completedSurahs}/${downloadProgress.totalSurahs}`
                : copy.downloadBook}
            </button>

            {isEditionDownloaded(edId) && (
              <button
                type="button"
                className="tafsir-pack-btn danger"
                disabled={isDownloading}
                onClick={handleRemovePack}
              >
                {copy.removePack}
              </button>
            )}
          </div>
        ) : isOnlineOnly ? (
          <div className="tafsir-online-note">{copy.onlineOnlyNote}</div>
        ) : null}

        {downloadError && <div className="tafsir-download-err">{downloadError}</div>}

        <div className="tafsir-attribution">
          <span>
            {copy.sourceLabel}: {localTitle}
            {localAuthor ? ` — ${localAuthor}` : ''} ({localLangName})
          </span>
          {!isBundled && anyOffline && <span className="tafsir-resync-note">{copy.resyncNote}</span>}
        </div>
      </div>
    );
  }

  // Book List View (always opens first)
  return (
    <div className="tafsir-list-view" dir={uiRtl ? 'rtl' : 'ltr'}>
      <div className="tafsir-section-label">{copy.booksHeading}</div>
      {!catalog ? (
        <div className="word-popup-muted">{copy.loading}</div>
      ) : (
        <div className="tafsir-books-list">
          {catalog.books.map(renderBookRow)}
        </div>
      )}

      {catalog && catalog.shanENuzul.length > 0 && (
        <div className="tafsir-shan-section">
          <div className="tafsir-section-label">{copy.shanHeading}</div>
          <div className="tafsir-shan-sub">{copy.shanSub}</div>
          <div className="tafsir-books-list">
            {catalog.shanENuzul.map(renderBookRow)}
          </div>
        </div>
      )}
    </div>
  );
};
