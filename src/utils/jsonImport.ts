import { ImportParseResult, ImportSkippedItem, Lesson } from '../types';
import { generateId, normalizeTags, normalizeTextKey, toTitleCaseCategory } from './storage';

/**
 * Strips trailing commas before `]` or `}` while ignoring commas inside JSON strings.
 */
function stripTrailingCommas(input: string): string {
  let out = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];

    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }

    if (ch === ',') {
      let j = i + 1;
      while (j < input.length && /\s/.test(input[j])) {
        j += 1;
      }
      if (j < input.length && (input[j] === ']' || input[j] === '}')) {
        // Drop this trailing comma
        continue;
      }
    }

    out += ch;
  }

  return out;
}

/**
 * Extracts the outer JSON array or object from text that may include markdown fences or prose.
 */
function extractOuterJsonBlock(raw: string): { candidate: string; notes: string[] } {
  const notes: string[] = [];
  let text = raw.replace(/^\uFEFF/, '').trim();

  // Strip fenced markdown code blocks if present
  const fenceMatch = text.match(/```(?:json|jsonc|js|javascript|txt)?\s*\n?([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    text = fenceMatch[1].trim();
    notes.push('removed code fences');
  }

  const firstArray = text.indexOf('[');
  const firstObject = text.indexOf('{');

  let start = -1;
  let openChar: '[' | '{' = '[';
  let closeChar: ']' | '}' = ']';

  if (firstArray !== -1 && (firstObject === -1 || firstArray < firstObject)) {
    start = firstArray;
    openChar = '[';
    closeChar = ']';
  } else if (firstObject !== -1) {
    start = firstObject;
    openChar = '{';
    closeChar = '}';
  }

  if (start === -1) {
    return { candidate: text, notes };
  }

  const end = text.lastIndexOf(closeChar);
  if (end <= start) {
    return { candidate: text.slice(start), notes };
  }

  const before = text.slice(0, start).trim();
  const after = text.slice(end + 1).trim();
  if (before || after) {
    notes.push('trimmed surrounding text');
  }

  const extracted = text.slice(start, end + 1);
  // Sanity check that we grabbed a matching bracket pair
  if (extracted[0] === openChar && extracted[extracted.length - 1] === closeChar) {
    return { candidate: extracted, notes };
  }

  return { candidate: text, notes };
}

function tryParseJson(candidate: string): { value: unknown; strippedCommas: boolean; error?: string } {
  try {
    return { value: JSON.parse(candidate), strippedCommas: false };
  } catch (firstErr) {
    const cleaned = stripTrailingCommas(candidate);
    if (cleaned !== candidate) {
      try {
        return { value: JSON.parse(cleaned), strippedCommas: true };
      } catch (secondErr) {
        return {
          value: undefined,
          strippedCommas: false,
          error: secondErr instanceof Error ? secondErr.message : 'Invalid JSON syntax',
        };
      }
    }
    return {
      value: undefined,
      strippedCommas: false,
      error: firstErr instanceof Error ? firstErr.message : 'Invalid JSON syntax',
    };
  }
}

function pickFirstString(record: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return '';
}

function pickFirstStringCaseInsensitive(record: Record<string, unknown>, aliases: string[]): string {
  const direct = pickFirstString(record, aliases);
  if (direct) return direct;
  const lowerMap = new Map<string, unknown>();
  for (const [k, v] of Object.entries(record)) {
    lowerMap.set(k.toLowerCase().trim(), v);
  }
  for (const alias of aliases) {
    const value = lowerMap.get(alias.toLowerCase());
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return '';
}

function pickFavorite(record: Record<string, unknown>): boolean {
  const keys = ['favorite', 'starred', 'isFavorite', 'is_favorite', 'fav'];
  for (const key of keys) {
    if (key in record) {
      const value = record[key];
      if (typeof value === 'boolean') return value;
      if (typeof value === 'number') return value === 1;
      if (typeof value === 'string') {
        const lower = value.trim().toLowerCase();
        if (lower === 'true' || lower === 'yes' || lower === '1') return true;
        if (lower === 'false' || lower === 'no' || lower === '0') return false;
      }
    }
  }
  return false;
}

function pickTags(record: Record<string, unknown>): unknown {
  if ('tags' in record) return record.tags;
  if ('tag' in record) return record.tag;
  if ('keywords' in record) return record.keywords;
  return [];
}

function makePreviewText(item: unknown): string {
  if (typeof item === 'string') {
    return item.slice(0, 64);
  }
  if (item && typeof item === 'object') {
    try {
      return JSON.stringify(item).slice(0, 72);
    } catch {
      return '[Unreadable entry]';
    }
  }
  return String(item);
}

export function parseLessonsJson(rawInput: string, existingLessons: Lesson[]): ImportParseResult {
  const emptyDuplicates = new Set<number>();

  if (!rawInput.trim()) {
    return {
      ok: false,
      error: 'Paste JSON text or upload a .json file to preview lessons.',
      valid: [],
      skipped: [],
      duplicateCount: 0,
      duplicateIds: emptyDuplicates,
      sourceFormat: null,
    };
  }

  const { candidate, notes } = extractOuterJsonBlock(rawInput);
  const parsed = tryParseJson(candidate);

  if (parsed.error !== undefined) {
    return {
      ok: false,
      error: `Could not parse JSON: ${parsed.error}. Check quotes, braces, and commas.`,
      valid: [],
      skipped: [],
      duplicateCount: 0,
      duplicateIds: emptyDuplicates,
      sourceFormat: null,
    };
  }

  if (parsed.strippedCommas) {
    notes.push('removed trailing commas');
  }

  let items: unknown[] = [];
  let sourceFormat: 'array' | 'object' | 'wrapped' = 'array';

  const root = parsed.value;
  if (Array.isArray(root)) {
    items = root;
    sourceFormat = 'array';
  } else if (root && typeof root === 'object') {
    const obj = root as Record<string, unknown>;
    if (Array.isArray(obj.lessons)) {
      items = obj.lessons;
      sourceFormat = 'wrapped';
    } else {
      items = [obj];
      sourceFormat = 'object';
    }
  } else {
    return {
      ok: false,
      error: 'Expected a JSON array [...], a single lesson object {...}, or { "lessons": [...] }.',
      valid: [],
      skipped: [],
      duplicateCount: 0,
      duplicateIds: emptyDuplicates,
      sourceFormat: null,
    };
  }

  if (items.length === 0) {
    return {
      ok: false,
      error: 'The JSON list is empty. Add at least one lesson object with a "text" field.',
      valid: [],
      skipped: [],
      duplicateCount: 0,
      duplicateIds: emptyDuplicates,
      sourceFormat,
    };
  }

  const existingKeys = new Set(existingLessons.map((lesson) => normalizeTextKey(lesson.text)));
  const seenInBatch = new Set<string>();
  const valid: Lesson[] = [];
  const skipped: ImportSkippedItem[] = [];
  const duplicateIndices = new Set<number>();
  const now = new Date().toISOString();

  items.forEach((item, index) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      skipped.push({
        index: index + 1,
        reason: 'Entry is not a JSON object.',
        preview: makePreviewText(item),
      });
      return;
    }

    const record = item as Record<string, unknown>;
    const text = pickFirstStringCaseInsensitive(record, [
      'text',
      'lesson',
      'quote',
      'content',
      'body',
    ]);

    if (!text) {
      skipped.push({
        index: index + 1,
        reason: 'Missing required "text" field (also accepts lesson, quote, content, or body).',
        preview: makePreviewText(item),
      });
      return;
    }

    const sourceRaw = pickFirstStringCaseInsensitive(record, [
      'source',
      'author',
      'book',
      'reference',
    ]);
    const categoryRaw = pickFirstStringCaseInsensitive(record, ['category', 'topic', 'group']);
    const notesRaw = pickFirstStringCaseInsensitive(record, [
      'notes',
      'note',
      'context',
      'explanation',
    ]);

    const normalizedKey = normalizeTextKey(text);
    const isDuplicate = existingKeys.has(normalizedKey) || seenInBatch.has(normalizedKey);
    seenInBatch.add(normalizedKey);

    const createdAt =
      typeof record.createdAt === 'string' && !Number.isNaN(Date.parse(record.createdAt))
        ? record.createdAt
        : new Date(Date.parse(now) + valid.length * 10).toISOString();
    const updatedAt =
      typeof record.updatedAt === 'string' && !Number.isNaN(Date.parse(record.updatedAt))
        ? record.updatedAt
        : createdAt;

    const lesson: Lesson = {
      id: typeof record.id === 'string' && record.id.trim() ? record.id.trim() : generateId(),
      text,
      source: sourceRaw || 'Unknown Source',
      category: categoryRaw ? toTitleCaseCategory(categoryRaw) : 'General',
      tags: normalizeTags(pickTags(record)),
      notes: notesRaw,
      favorite: pickFavorite(record),
      createdAt,
      updatedAt,
    };

    if (isDuplicate) {
      duplicateIndices.add(valid.length);
    }

    valid.push(lesson);
  });

  if (valid.length === 0) {
    return {
      ok: false,
      error: 'No valid lessons were found. Each object needs a non-empty "text" field.',
      valid: [],
      skipped,
      duplicateCount: 0,
      duplicateIds: emptyDuplicates,
      sourceFormat,
      cleanedNotice: notes.length ? `Auto-cleaned: ${notes.join(', ')}.` : undefined,
    };
  }

  return {
    ok: true,
    valid,
    skipped,
    duplicateCount: duplicateIndices.size,
    duplicateIds: duplicateIndices,
    sourceFormat,
    cleanedNotice: notes.length ? `Auto-cleaned: ${notes.join(', ')}.` : undefined,
  };
}
