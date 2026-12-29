import React, { useState } from 'react';
import { Lesson, LessonInput } from '../types';
import { normalizeTags, toTitleCaseCategory } from '../utils/storage';
import { IconClose, IconStar } from './Icons';

interface LessonFormModalProps {
  lesson?: Lesson | null;
  existingCategories: string[];
  existingSources: string[];
  onSave: (input: LessonInput, existingId?: string) => void;
  onClose: () => void;
}

export const LessonFormModal: React.FC<LessonFormModalProps> = ({
  lesson,
  existingCategories,
  existingSources,
  onSave,
  onClose,
}) => {
  const isEditing = Boolean(lesson);
  const [text, setText] = useState(lesson?.text ?? '');
  const [source, setSource] = useState(lesson?.source ?? '');
  const [category, setCategory] = useState(lesson?.category ?? '');
  const [tagsInput, setTagsInput] = useState(lesson ? lesson.tags.join(', ') : '');
  const [notes, setNotes] = useState(lesson?.notes ?? '');
  const [favorite, setFavorite] = useState(lesson?.favorite ?? false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedText = text.trim();
    if (!cleanedText) {
      setError('Lesson text is required.');
      return;
    }

    onSave(
      {
        text: cleanedText,
        source: source.trim() || 'Unknown Source',
        category: category.trim() ? toTitleCaseCategory(category) : 'General',
        tags: normalizeTags(tagsInput),
        notes: notes.trim(),
        favorite,
      },
      lesson?.id
    );
    onClose();
  };

  const fieldStyle: React.CSSProperties = {
    backgroundColor: 'var(--surface)',
    borderColor: 'var(--border)',
    color: 'var(--ink)',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-overlay"
      style={{ backgroundColor: 'var(--overlay)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-form-title"
    >
      <form
        onSubmit={handleSubmit}
        className="animate-modal w-full max-w-xl max-h-[90vh] flex flex-col rounded-xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--border-strong)',
          color: 'var(--ink)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <h2 id="lesson-form-title" className="font-editorial text-xl font-normal">
            {isEditing ? 'Edit Lesson' : 'Add Lesson'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-2 cursor-pointer transition-colors min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
            style={{ color: 'var(--ink-muted)' }}
          >
            <IconClose size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
          <div>
            <label
              htmlFor="lesson-text"
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Lesson <span style={{ color: 'var(--accent)' }}>*</span>
            </label>
            <textarea
              id="lesson-text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Write 1–2 concise sentences to display on the slide…"
              rows={3}
              autoFocus
              className="font-editorial w-full rounded-md border px-3 py-2.5 text-[15px] leading-relaxed resize-y"
              style={fieldStyle}
            />
            {error && (
              <p className="mt-1.5 text-xs" style={{ color: 'var(--danger)' }}>
                {error}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="lesson-source"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Source
              </label>
              <input
                id="lesson-source"
                type="text"
                list="source-suggestions"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Book Title - Author"
                className="w-full rounded-md border px-3 py-2 text-sm min-h-[40px]"
                style={fieldStyle}
              />
              <datalist id="source-suggestions">
                {existingSources.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <div>
              <label
                htmlFor="lesson-category"
                className="block text-xs font-medium mb-1.5"
                style={{ color: 'var(--ink-secondary)' }}
              >
                Category
              </label>
              <input
                id="lesson-category"
                type="text"
                list="category-suggestions"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Habits, Systems, Focus…"
                className="w-full rounded-md border px-3 py-2 text-sm min-h-[40px]"
                style={fieldStyle}
              />
              <datalist id="category-suggestions">
                {existingCategories.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label
              htmlFor="lesson-tags"
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Tags
            </label>
            <input
              id="lesson-tags"
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="habits, consistency, growth"
              className="w-full rounded-md border px-3 py-2 text-sm min-h-[40px]"
              style={fieldStyle}
            />
            <p className="mt-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Comma-separated. Saved lowercase, hyphenated, and deduplicated.
            </p>
          </div>

          <div>
            <label
              htmlFor="lesson-notes"
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--ink-secondary)' }}
            >
              Notes
            </label>
            <textarea
              id="lesson-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional context, chapter, page number, or timestamp (e.g., [04:12])"
              rows={2}
              className="w-full rounded-md border px-3 py-2 text-sm leading-relaxed resize-y"
              style={fieldStyle}
            />
          </div>

          <button
            type="button"
            onClick={() => setFavorite((prev) => !prev)}
            aria-pressed={favorite}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs cursor-pointer transition-colors"
            style={{
              backgroundColor: favorite ? 'var(--accent-soft)' : 'var(--surface)',
              borderColor: favorite ? 'var(--accent)' : 'var(--border)',
              color: favorite ? 'var(--accent)' : 'var(--ink-secondary)',
            }}
          >
            <IconStar size={14} filled={favorite} />
            <span>{favorite ? 'Marked as favorite' : 'Mark as favorite'}</span>
          </button>
        </div>

        <div
          className="flex items-center justify-end gap-2 px-5 sm:px-6 py-4 border-t shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border px-3.5 py-2 text-xs sm:text-[13px] cursor-pointer transition-colors"
            style={{
              borderColor: 'var(--border)',
              color: 'var(--ink-secondary)',
              backgroundColor: 'transparent',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-md px-4 py-2 text-xs sm:text-[13px] font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            {isEditing ? 'Save Changes' : 'Add Lesson'}
          </button>
        </div>
      </form>
    </div>
  );
};
