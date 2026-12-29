import {
  DEFAULT_PREFS,
  Lesson,
  STORAGE_KEYS,
  SortOption,
  THEME_COLORS,
  ThemeMode,
  UserPrefs,
} from '../types';

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `lesson-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function normalizeTextKey(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

export function toTitleCaseCategory(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'General';
  return cleaned
    .split(' ')
    .slice(0, 3)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function normalizeTags(raw: unknown): string[] {
  const sourceList: string[] = Array.isArray(raw)
    ? raw.map((item) => String(item ?? ''))
    : typeof raw === 'string'
      ? raw.split(/[,;#]+/)
      : [];

  const seen = new Set<string>();
  const result: string[] = [];

  for (const entry of sourceList) {
    const normalized = entry
      .trim()
      .toLowerCase()
      .replace(/^#+/, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');

    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }

  return result;
}

export function safeReadStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeWriteStorage(key: string, value: string): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(key, value);
    return { ok: true };
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'QuotaExceededError'
        ? 'Storage is full. Export a backup and remove unused lessons.'
        : 'Browser storage is unavailable in this session. Changes will stay in memory.';
    return { ok: false, error: message };
  }
}

function isValidLessonShape(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function hydrateLesson(raw: Record<string, unknown>): Lesson | null {
  const text = typeof raw.text === 'string' ? raw.text.trim() : '';
  if (!text) return null;

  const now = new Date().toISOString();
  const source =
    typeof raw.source === 'string' && raw.source.trim() ? raw.source.trim() : 'Unknown Source';
  const category =
    typeof raw.category === 'string' && raw.category.trim()
      ? toTitleCaseCategory(raw.category)
      : 'General';
  const notes = typeof raw.notes === 'string' ? raw.notes.trim() : '';
  const favorite = Boolean(raw.favorite);
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : generateId();
  const createdAt =
    typeof raw.createdAt === 'string' && !Number.isNaN(Date.parse(raw.createdAt))
      ? raw.createdAt
      : now;
  const updatedAt =
    typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt))
      ? raw.updatedAt
      : createdAt;

  return {
    id,
    text,
    source,
    category,
    tags: normalizeTags(raw.tags),
    notes,
    favorite,
    createdAt,
    updatedAt,
  };
}

/**
 * Returns null when no lessons have ever been persisted (first load).
 * Returns an array (possibly empty) when the user has previously saved state.
 */
export function loadLessonsFromStorage(): Lesson[] | null {
  const raw = safeReadStorage(STORAGE_KEYS.lessons);
  if (raw === null) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const lessons: Lesson[] = [];
    for (const item of parsed) {
      if (isValidLessonShape(item)) {
        const hydrated = hydrateLesson(item);
        if (hydrated) lessons.push(hydrated);
      }
    }
    return lessons;
  } catch {
    return null;
  }
}

export function saveLessonsToStorage(lessons: Lesson[]): { ok: boolean; error?: string } {
  return safeWriteStorage(STORAGE_KEYS.lessons, JSON.stringify(lessons));
}

export function loadThemeFromStorage(): ThemeMode {
  const raw = safeReadStorage(STORAGE_KEYS.theme);
  if (raw === 'oled' || raw === 'paper' || raw === 'dark') {
    return raw;
  }
  return 'dark';
}

export function saveThemeToStorage(theme: ThemeMode): void {
  safeWriteStorage(STORAGE_KEYS.theme, theme);
}

export function applyThemeToDocument(theme: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', THEME_COLORS[theme]);
  }
}

const VALID_SORTS: SortOption[] = ['newest', 'oldest', 'source', 'category', 'random'];

export function loadPrefsFromStorage(): UserPrefs {
  const raw = safeReadStorage(STORAGE_KEYS.prefs);
  if (!raw) return { ...DEFAULT_PREFS };
  try {
    const parsed = JSON.parse(raw) as Partial<UserPrefs>;
    return {
      viewMode: parsed.viewMode === 'list' ? 'list' : 'grid',
      showNotesInPresentation:
        typeof parsed.showNotesInPresentation === 'boolean'
          ? parsed.showNotesInPresentation
          : DEFAULT_PREFS.showNotesInPresentation,
      sortOrder:
        parsed.sortOrder && VALID_SORTS.includes(parsed.sortOrder)
          ? parsed.sortOrder
          : DEFAULT_PREFS.sortOrder,
      skipDuplicatesOnImport:
        typeof parsed.skipDuplicatesOnImport === 'boolean'
          ? parsed.skipDuplicatesOnImport
          : DEFAULT_PREFS.skipDuplicatesOnImport,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefsToStorage(prefs: UserPrefs): void {
  safeWriteStorage(STORAGE_KEYS.prefs, JSON.stringify(prefs));
}

export function loadLastIndexFromStorage(): number {
  const raw = safeReadStorage(STORAGE_KEYS.lastIndex);
  if (!raw) return 0;
  const num = Number.parseInt(raw, 10);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export function saveLastIndexToStorage(index: number): void {
  safeWriteStorage(STORAGE_KEYS.lastIndex, String(Math.max(0, Math.floor(index))));
}

export function formatBackupFilename(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `life-lessons-deck-backup-${year}-${month}-${day}.json`;
}

export function serializeLessonsForExport(lessons: Lesson[]): string {
  const clean = lessons.map((lesson) => ({
    text: lesson.text,
    source: lesson.source,
    category: lesson.category,
    tags: lesson.tags,
    notes: lesson.notes,
    favorite: lesson.favorite,
  }));
  return JSON.stringify(clean, null, 2);
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
