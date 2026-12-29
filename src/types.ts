export type ThemeMode = 'dark' | 'oled' | 'paper';

export type ViewMode = 'grid' | 'list';

export type SortOption = 'newest' | 'oldest' | 'source' | 'category' | 'random';

export interface Lesson {
  id: string;
  text: string;
  source: string;
  category: string;
  tags: string[];
  notes: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserPrefs {
  viewMode: ViewMode;
  showNotesInPresentation: boolean;
  sortOrder: SortOption;
  skipDuplicatesOnImport: boolean;
}

export interface FilterState {
  search: string;
  category: string;
  source: string;
  tag: string;
  favoritesOnly: boolean;
  sortOrder: SortOption;
}

export interface LessonInput {
  text: string;
  source: string;
  category: string;
  tags: string[];
  notes: string;
  favorite: boolean;
}

export interface ImportSkippedItem {
  index: number;
  reason: string;
  preview: string;
}

export interface ImportParseResult {
  ok: boolean;
  error?: string;
  valid: Lesson[];
  skipped: ImportSkippedItem[];
  duplicateCount: number;
  duplicateIds: Set<number>;
  sourceFormat: 'array' | 'object' | 'wrapped' | null;
  cleanedNotice?: string;
}

export const STORAGE_KEYS = {
  lessons: 'life_lessons_deck_v1:lessons',
  theme: 'life_lessons_deck_v1:theme',
  prefs: 'life_lessons_deck_v1:prefs',
  lastIndex: 'life_lessons_deck_v1:last_index',
} as const;

export const THEME_COLORS: Record<ThemeMode, string> = {
  dark: '#121214',
  oled: '#000000',
  paper: '#f6f1e7',
};

export const THEME_LABELS: Record<ThemeMode, string> = {
  dark: 'Dark',
  oled: 'OLED',
  paper: 'Paper',
};

export const DEFAULT_PREFS: UserPrefs = {
  viewMode: 'grid',
  showNotesInPresentation: true,
  sortOrder: 'newest',
  skipDuplicatesOnImport: true,
};
