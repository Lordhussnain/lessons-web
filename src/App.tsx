import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createStarterLessons, STARTER_IDS } from './data/starterLessons';
import { ExportModal } from './components/ExportModal';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { IconClose, IconWifiOff } from './components/Icons';
import { LessonFormModal } from './components/LessonFormModal';
import { LibraryView } from './components/LibraryView';
import { PasteJsonModal } from './components/PasteJsonModal';
import { PresentationView } from './components/PresentationView';
import { ShortcutsModal } from './components/ShortcutsModal';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWA';
import { FilterState, Lesson, LessonInput, ThemeMode, UserPrefs, ViewMode } from './types';
import {
  applyThemeToDocument,
  generateId,
  loadLastIndexFromStorage,
  loadLessonsFromStorage,
  loadPrefsFromStorage,
  loadThemeFromStorage,
  saveLastIndexToStorage,
  saveLessonsToStorage,
  savePrefsToStorage,
  saveThemeToStorage,
  shuffleArray,
} from './utils/storage';

interface ToastState {
  id: number;
  message: string;
  tone?: 'neutral' | 'danger';
  undoAction?: () => void;
}

type ActiveModal =
  | null
  | { type: 'paste'; initialText?: string }
  | { type: 'form'; lesson: Lesson | null }
  | { type: 'export' }
  | { type: 'shortcuts' }
  | { type: 'ios-install' };

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  return target.isContentEditable || Boolean(target.closest('[contenteditable="true"]'));
}

export default function App() {
  const [lessons, setLessons] = useState<Lesson[]>(() => {
    const stored = loadLessonsFromStorage();
    if (stored === null) {
      const starters = createStarterLessons();
      saveLessonsToStorage(starters);
      return starters;
    }
    return stored;
  });

  const [theme, setTheme] = useState<ThemeMode>(() => loadThemeFromStorage());
  const [prefs, setPrefs] = useState<UserPrefs>(() => loadPrefsFromStorage());
  const [filters, setFilters] = useState<FilterState>(() => ({
    search: '',
    category: '',
    source: '',
    tag: '',
    favoritesOnly: false,
    sortOrder: loadPrefsFromStorage().sortOrder,
  }));

  const [randomSeedOrder, setRandomSeedOrder] = useState<string[]>(() =>
    shuffleArray(lessons.map((l) => l.id))
  );

  const [isPresenting, setIsPresenting] = useState(false);
  const [deckIds, setDeckIds] = useState<string[]>([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(() =>
    loadLastIndexFromStorage()
  );
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffledDeckIds, setShuffledDeckIds] = useState<string[]>([]);

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  // Sync theme to <html> and <meta name="theme-color">
  useEffect(() => {
    applyThemeToDocument(theme);
    saveThemeToStorage(theme);
  }, [theme]);

  // Persist prefs
  useEffect(() => {
    savePrefsToStorage(prefs);
  }, [prefs]);

  // Persist last viewed slide index
  useEffect(() => {
    saveLastIndexToStorage(currentSlideIndex);
  }, [currentSlideIndex]);

  const showToast = useCallback(
    (message: string, options?: { tone?: 'neutral' | 'danger'; undoAction?: () => void; duration?: number }) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: Date.now(),
        message,
        tone: options?.tone ?? 'neutral',
        undoAction: options?.undoAction,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
        toastTimerRef.current = null;
      }, options?.duration ?? (options?.undoAction ? 6000 : 3200));
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const persistLessons = useCallback(
    (next: Lesson[]) => {
      setLessons(next);
      const result = saveLessonsToStorage(next);
      if (!result.ok && result.error) {
        showToast(result.error, { tone: 'danger', duration: 6000 });
      }
    },
    [showToast]
  );

  // Unique facets for filter dropdowns & autocomplete
  const { categories, sources, tags } = useMemo(() => {
    const catSet = new Set<string>();
    const srcSet = new Set<string>();
    const tagSet = new Set<string>();
    for (const lesson of lessons) {
      if (lesson.category) catSet.add(lesson.category);
      if (lesson.source) srcSet.add(lesson.source);
      for (const tag of lesson.tags) tagSet.add(tag);
    }
    return {
      categories: Array.from(catSet).sort((a, b) => a.localeCompare(b)),
      sources: Array.from(srcSet).sort((a, b) => a.localeCompare(b)),
      tags: Array.from(tagSet).sort((a, b) => a.localeCompare(b)),
    };
  }, [lessons]);

  const hasStarterLessons = useMemo(
    () => lessons.some((lesson) => STARTER_IDS.has(lesson.id)),
    [lessons]
  );

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count += 1;
    if (filters.category) count += 1;
    if (filters.source) count += 1;
    if (filters.tag) count += 1;
    if (filters.favoritesOnly) count += 1;
    return count;
  }, [filters]);

  const filterContextLabel = useMemo(() => {
    const parts: string[] = [];
    if (filters.favoritesOnly) parts.push('Favorites');
    if (filters.category) parts.push(filters.category);
    if (filters.source) parts.push(filters.source);
    if (filters.tag) parts.push(`#${filters.tag}`);
    if (filters.search.trim()) parts.push(`“${filters.search.trim()}”`);
    return parts.join(' · ');
  }, [filters]);

  // Filtered and sorted library subset
  const filteredLessons = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const matched = lessons.filter((lesson) => {
      if (filters.category && lesson.category !== filters.category) return false;
      if (filters.source && lesson.source !== filters.source) return false;
      if (filters.tag && !lesson.tags.includes(filters.tag)) return false;
      if (filters.favoritesOnly && !lesson.favorite) return false;
      if (query) {
        const haystack = [
          lesson.text,
          lesson.source,
          lesson.category,
          lesson.notes,
          lesson.tags.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const randomRank = new Map<string, number>();
    randomSeedOrder.forEach((id, idx) => randomRank.set(id, idx));

    const sorted = [...matched];
    sorted.sort((a, b) => {
      switch (filters.sortOrder) {
        case 'oldest':
          return Date.parse(a.createdAt) - Date.parse(b.createdAt);
        case 'source':
          return (
            a.source.localeCompare(b.source) ||
            Date.parse(b.createdAt) - Date.parse(a.createdAt)
          );
        case 'category':
          return (
            a.category.localeCompare(b.category) ||
            a.source.localeCompare(b.source)
          );
        case 'random':
          return (randomRank.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (randomRank.get(b.id) ?? Number.MAX_SAFE_INTEGER);
        case 'newest':
        default:
          return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      }
    });

    return sorted;
  }, [lessons, filters, randomSeedOrder]);

  // Map lesson IDs to live records so edits/favorites reflect instantaneously in Presentation Mode
  const lessonById = useMemo(() => {
    const map = new Map<string, Lesson>();
    for (const lesson of lessons) map.set(lesson.id, lesson);
    return map;
  }, [lessons]);

  const activeDeckLessons = useMemo(() => {
    const sourceIds = isShuffled && shuffledDeckIds.length > 0 ? shuffledDeckIds : deckIds;
    const resolved: Lesson[] = [];
    for (const id of sourceIds) {
      const lesson = lessonById.get(id);
      if (lesson) resolved.push(lesson);
    }
    return resolved;
  }, [deckIds, shuffledDeckIds, isShuffled, lessonById]);

  const safeSlideIndex =
    activeDeckLessons.length > 0
      ? Math.min(Math.max(currentSlideIndex, 0), activeDeckLessons.length - 1)
      : 0;
  const activeSlide = activeDeckLessons[safeSlideIndex] ?? null;

  const updateFilters = useCallback((patch: Partial<FilterState>) => {
    setFilters((prev) => {
      const next = { ...prev, ...patch };
      if (patch.sortOrder && patch.sortOrder !== prev.sortOrder) {
        setPrefs((p) => ({ ...p, sortOrder: patch.sortOrder! }));
      }
      return next;
    });
    if (patch.sortOrder === 'random') {
      setRandomSeedOrder((prev) => {
        const allIds = lessons.map((l) => l.id);
        return shuffleArray(allIds.length > 0 ? allIds : prev);
      });
    }
  }, [lessons]);

  const resetFilters = useCallback(() => {
    setFilters((prev) => ({
      search: '',
      category: '',
      source: '',
      tag: '',
      favoritesOnly: false,
      sortOrder: prev.sortOrder,
    }));
  }, []);

  const handleViewModeChange = useCallback((mode: ViewMode) => {
    setPrefs((prev) => ({ ...prev, viewMode: mode }));
  }, []);

  const handleToggleNotes = useCallback(() => {
    setPrefs((prev) => ({ ...prev, showNotesInPresentation: !prev.showNotesInPresentation }));
  }, []);

  const handleStartPresentation = useCallback(
    (startLessonId?: string) => {
      const subset = filteredLessons;
      if (subset.length === 0) {
        showToast('No lessons available to present.');
        return;
      }
      const ids = subset.map((l) => l.id);
      setDeckIds(ids);
      setIsShuffled(false);
      setShuffledDeckIds([]);

      if (startLessonId) {
        const idx = ids.indexOf(startLessonId);
        setCurrentSlideIndex(idx >= 0 ? idx : 0);
      } else {
        const savedIdx = loadLastIndexFromStorage();
        setCurrentSlideIndex(savedIdx >= 0 && savedIdx < ids.length ? savedIdx : 0);
      }

      setIsPresenting(true);
    },
    [filteredLessons, showToast]
  );

  const handleNextSlide = useCallback(() => {
    if (activeDeckLessons.length <= 1) return;
    setCurrentSlideIndex((prev) => (prev + 1) % activeDeckLessons.length);
  }, [activeDeckLessons.length]);

  const handlePrevSlide = useCallback(() => {
    if (activeDeckLessons.length <= 1) return;
    setCurrentSlideIndex((prev) => (prev - 1 + activeDeckLessons.length) % activeDeckLessons.length);
  }, [activeDeckLessons.length]);

  const handleToggleShuffle = useCallback(() => {
    if (deckIds.length <= 1) return;
    const currentLessonId = activeDeckLessons[safeSlideIndex]?.id;

    if (!isShuffled) {
      const rest = shuffleArray(deckIds.filter((id) => id !== currentLessonId));
      const nextOrder = currentLessonId ? [currentLessonId, ...rest] : shuffleArray(deckIds);
      setShuffledDeckIds(nextOrder);
      setIsShuffled(true);
      setCurrentSlideIndex(0);
    } else {
      const restoredIdx = currentLessonId ? deckIds.indexOf(currentLessonId) : 0;
      setIsShuffled(false);
      setShuffledDeckIds([]);
      setCurrentSlideIndex(restoredIdx >= 0 ? restoredIdx : 0);
    }
  }, [deckIds, activeDeckLessons, safeSlideIndex, isShuffled]);

  const handleToggleFavorite = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      const next = lessons.map((lesson) =>
        lesson.id === id ? { ...lesson, favorite: !lesson.favorite, updatedAt: now } : lesson
      );
      persistLessons(next);
    },
    [lessons, persistLessons]
  );

  const handleSaveLesson = useCallback(
    (input: LessonInput, existingId?: string) => {
      const now = new Date().toISOString();
      if (existingId) {
        const next = lessons.map((lesson) =>
          lesson.id === existingId ? { ...lesson, ...input, updatedAt: now } : lesson
        );
        persistLessons(next);
        showToast('Lesson updated.');
      } else {
        const newLesson: Lesson = {
          id: generateId(),
          ...input,
          createdAt: now,
          updatedAt: now,
        };
        persistLessons([newLesson, ...lessons]);
        setRandomSeedOrder((prev) => [newLesson.id, ...prev]);
        showToast('Lesson added to library.');
      }
    },
    [lessons, persistLessons, showToast]
  );

  const handleDeleteLesson = useCallback(
    (lessonToDelete: Lesson) => {
      const originalIndex = lessons.findIndex((item) => item.id === lessonToDelete.id);
      if (originalIndex === -1) return;

      const next = lessons.filter((item) => item.id !== lessonToDelete.id);
      persistLessons(next);

      showToast('Lesson deleted.', {
        undoAction: () => {
          setLessons((current) => {
            if (current.some((item) => item.id === lessonToDelete.id)) return current;
            const restored = [...current];
            const insertAt = Math.min(originalIndex, restored.length);
            restored.splice(insertAt, 0, lessonToDelete);
            saveLessonsToStorage(restored);
            return restored;
          });
          setToast(null);
        },
      });
    },
    [lessons, persistLessons, showToast]
  );

  const handleCommitImport = useCallback(
    (incoming: Lesson[], mode: 'merge' | 'replace') => {
      if (mode === 'replace') {
        persistLessons(incoming);
        setRandomSeedOrder(shuffleArray(incoming.map((l) => l.id)));
        resetFilters();
        setCurrentSlideIndex(0);
        showToast(`Replaced library with ${incoming.length} ${incoming.length === 1 ? 'lesson' : 'lessons'}.`);
      } else {
        const existingIds = new Set(lessons.map((l) => l.id));
        const dedupedIds = incoming.map((item) =>
          existingIds.has(item.id) ? { ...item, id: generateId() } : item
        );
        const merged = [...dedupedIds, ...lessons];
        persistLessons(merged);
        setRandomSeedOrder((prev) => [...dedupedIds.map((l) => l.id), ...prev]);
        showToast(`Imported ${dedupedIds.length} ${dedupedIds.length === 1 ? 'lesson' : 'lessons'}.`);
      }
    },
    [lessons, persistLessons, resetFilters, showToast]
  );

  const handleLoadStarterLessons = useCallback(() => {
    const starters = createStarterLessons();
    const existingIds = new Set(lessons.map((l) => l.id));
    const missing = starters.filter((s) => !existingIds.has(s.id));
    if (missing.length === 0) {
      showToast('Starter lessons are already in your library.');
      return;
    }
    const next = [...lessons, ...missing];
    persistLessons(next);
    setRandomSeedOrder((prev) => [...prev, ...missing.map((l) => l.id)]);
    showToast(`Loaded ${missing.length} starter ${missing.length === 1 ? 'lesson' : 'lessons'}.`);
  }, [lessons, persistLessons, showToast]);

  const handleClearStarterLessons = useCallback(() => {
    const removed = lessons.filter((l) => STARTER_IDS.has(l.id));
    if (removed.length === 0) return;
    const remaining = lessons.filter((l) => !STARTER_IDS.has(l.id));
    persistLessons(remaining);
    showToast(`Cleared ${removed.length} starter lessons.`, {
      undoAction: () => {
        setLessons((current) => {
          const existing = new Set(current.map((l) => l.id));
          const toRestore = removed.filter((r) => !existing.has(r.id));
          const restored = [...current, ...toRestore];
          saveLessonsToStorage(restored);
          return restored;
        });
        setToast(null);
      },
    });
  }, [lessons, persistLessons, showToast]);

  const handleToggleStarterLessons = useCallback(() => {
    if (hasStarterLessons) {
      handleClearStarterLessons();
    } else {
      handleLoadStarterLessons();
    }
  }, [hasStarterLessons, handleClearStarterLessons, handleLoadStarterLessons]);

  const handleReshuffleRandom = useCallback(() => {
    setRandomSeedOrder(shuffleArray(lessons.map((l) => l.id)));
  }, [lessons]);

  // Global keyboard shortcuts (ignore when typing inside inputs, textareas, selects, contenteditable)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === 'Escape') {
        if (activeModal) {
          event.preventDefault();
          setActiveModal(null);
          return;
        }
        if (isPresenting) {
          event.preventDefault();
          setIsPresenting(false);
          return;
        }
        return;
      }

      if (isEditableElement(event.target)) return;

      const key = event.key;

      if (key === '?') {
        event.preventDefault();
        setActiveModal((prev) => (prev?.type === 'shortcuts' ? null : { type: 'shortcuts' }));
        return;
      }

      // Do not trigger navigation shortcuts while a modal dialog is open
      if (activeModal) return;

      if (key.toLowerCase() === 'p') {
        event.preventDefault();
        if (isPresenting) {
          setIsPresenting(false);
        } else {
          handleStartPresentation();
        }
        return;
      }

      if (!isPresenting) return;

      if (key === 'ArrowRight') {
        event.preventDefault();
        handleNextSlide();
      } else if (key === 'ArrowLeft') {
        event.preventDefault();
        handlePrevSlide();
      } else if (key === ' ' || event.code === 'Space') {
        event.preventDefault();
        if (event.shiftKey) {
          handlePrevSlide();
        } else {
          handleNextSlide();
        }
      } else if (key.toLowerCase() === 'n') {
        event.preventDefault();
        handleToggleNotes();
      } else if (key.toLowerCase() === 'f') {
        event.preventDefault();
        if (activeSlide) {
          handleToggleFavorite(activeSlide.id);
        }
      } else if (key.toLowerCase() === 's') {
        event.preventDefault();
        handleToggleShuffle();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeModal,
    isPresenting,
    activeSlide,
    handleStartPresentation,
    handleNextSlide,
    handlePrevSlide,
    handleToggleNotes,
    handleToggleFavorite,
    handleToggleShuffle,
  ]);

  const installAction = !isInstalled
    ? isInstallable
      ? { label: 'Install App', onClick: () => void install() }
      : isIOS
        ? { label: 'Install App', onClick: () => setActiveModal({ type: 'ios-install' }) }
        : null
    : null;

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}>
      {/* Library view */}
      <Header
        totalCount={lessons.length}
        filteredCount={filteredLessons.length}
        search={filters.search}
        onSearchChange={(value) => updateFilters({ search: value })}
        theme={theme}
        onThemeChange={setTheme}
        onAddLesson={() => setActiveModal({ type: 'form', lesson: null })}
        onOpenPasteJson={() => setActiveModal({ type: 'paste' })}
        onOpenExport={() => setActiveModal({ type: 'export' })}
        onPresent={() => handleStartPresentation()}
        canPresent={filteredLessons.length > 0}
        searchInputRef={searchInputRef}
        installAction={installAction}
      />

      <FilterBar
        filters={filters}
        categories={categories}
        sources={sources}
        tags={tags}
        activeFilterCount={activeFilterCount}
        viewMode={prefs.viewMode}
        hasStarterLessons={hasStarterLessons}
        onFilterChange={updateFilters}
        onResetFilters={resetFilters}
        onViewModeChange={handleViewModeChange}
        onReshuffleRandom={handleReshuffleRandom}
        onOpenShortcuts={() => setActiveModal({ type: 'shortcuts' })}
        onToggleStarterLessons={handleToggleStarterLessons}
      />

      <div className="flex-1">
        <LibraryView
          lessons={filteredLessons}
          totalCount={lessons.length}
          viewMode={prefs.viewMode}
          activeFilterCount={activeFilterCount}
          onToggleFavorite={handleToggleFavorite}
          onEdit={(lesson) => setActiveModal({ type: 'form', lesson })}
          onDelete={handleDeleteLesson}
          onOpenSlideHere={(lessonId) => handleStartPresentation(lessonId)}
          onFilterByCategory={(category) => updateFilters({ category })}
          onFilterByTag={(tag) => updateFilters({ tag })}
          onResetFilters={resetFilters}
          onAddLesson={() => setActiveModal({ type: 'form', lesson: null })}
          onOpenPasteJson={() => setActiveModal({ type: 'paste' })}
          onLoadStarterLessons={handleLoadStarterLessons}
        />
      </div>

      {/* Presentation Mode */}
      {isPresenting && activeSlide && (
        <PresentationView
          lesson={activeSlide}
          currentIndex={safeSlideIndex}
          totalSlides={activeDeckLessons.length}
          showNotes={prefs.showNotesInPresentation}
          isShuffled={isShuffled}
          filterContextLabel={filterContextLabel || undefined}
          onPrev={handlePrevSlide}
          onNext={handleNextSlide}
          onToggleNotes={handleToggleNotes}
          onToggleFavorite={() => handleToggleFavorite(activeSlide.id)}
          onToggleShuffle={handleToggleShuffle}
          onOpenShortcuts={() => setActiveModal({ type: 'shortcuts' })}
          onExit={() => setIsPresenting(false)}
        />
      )}

      {/* Modals */}
      {activeModal?.type === 'paste' && (
        <PasteJsonModal
          existingLessons={lessons}
          initialText={activeModal.initialText}
          skipDuplicatesDefault={prefs.skipDuplicatesOnImport}
          onSkipDuplicatesPreferenceChange={(value) =>
            setPrefs((prev) => ({ ...prev, skipDuplicatesOnImport: value }))
          }
          onCommitImport={handleCommitImport}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'form' && (
        <LessonFormModal
          lesson={activeModal.lesson}
          existingCategories={categories}
          existingSources={sources}
          onSave={handleSaveLesson}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'export' && (
        <ExportModal
          allLessons={lessons}
          filteredLessons={filteredLessons}
          isFiltered={activeFilterCount > 0}
          hasStarterLessons={hasStarterLessons}
          onImportFileText={(text) => setActiveModal({ type: 'paste', initialText: text })}
          onToggleStarterLessons={handleToggleStarterLessons}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal?.type === 'shortcuts' && (
        <ShortcutsModal onClose={() => setActiveModal(null)} />
      )}

      {activeModal?.type === 'ios-install' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-overlay"
          style={{ backgroundColor: 'var(--overlay)' }}
          onClick={() => setActiveModal(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div
            className="animate-modal w-full max-w-sm rounded-xl border p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="ios-install-title" className="font-editorial text-lg font-normal">
                Install on iPhone or iPad
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close"
                className="p-1.5 rounded-md cursor-pointer"
                style={{ color: 'var(--ink-muted)' }}
              >
                <IconClose size={16} />
              </button>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              1. Tap the <strong>Share</strong> button in Safari.
              <br />
              2. Scroll down and select <strong>Add to Home Screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full rounded-md py-2 text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Subtle Offline Badge */}
      {!isOnline && (
        <div
          className="fixed bottom-4 left-4 z-50 inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border-strong)',
            color: 'var(--ink-secondary)',
          }}
          role="status"
          aria-live="polite"
        >
          <IconWifiOff size={13} />
          <span>Offline · Using local storage</span>
        </div>
      )}

      {/* Undo / Notification Toast */}
      {toast && (
        <div
          key={toast.id}
          className="fixed bottom-5 right-4 sm:right-6 z-50 inline-flex items-center gap-3 rounded-lg border px-4 py-2.5 text-xs sm:text-[13px] animate-modal max-w-[92vw]"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: toast.tone === 'danger' ? 'var(--danger)' : 'var(--border-strong)',
            color: 'var(--ink)',
          }}
          role="status"
          aria-live="polite"
        >
          <span>{toast.message}</span>
          {toast.undoAction && (
            <button
              type="button"
              onClick={toast.undoAction}
              className="font-medium cursor-pointer hover:underline underline-offset-4 whitespace-nowrap"
              style={{ color: 'var(--accent)' }}
            >
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss message"
            className="cursor-pointer p-0.5"
            style={{ color: 'var(--ink-muted)' }}
          >
            <IconClose size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
