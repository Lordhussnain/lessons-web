import React from 'react';
import { Lesson, ViewMode } from '../types';
import {
  IconEdit,
  IconPaste,
  IconPlus,
  IconRotateCcw,
  IconSlideOpen,
  IconStar,
  IconTrash,
} from './Icons';

interface LibraryViewProps {
  lessons: Lesson[];
  totalCount: number;
  viewMode: ViewMode;
  activeFilterCount: number;
  onToggleFavorite: (id: string) => void;
  onEdit: (lesson: Lesson) => void;
  onDelete: (lesson: Lesson) => void;
  onOpenSlideHere: (lessonId: string) => void;
  onFilterByCategory: (category: string) => void;
  onFilterByTag: (tag: string) => void;
  onResetFilters: () => void;
  onAddLesson: () => void;
  onOpenPasteJson: () => void;
  onLoadStarterLessons: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  lessons,
  totalCount,
  viewMode,
  activeFilterCount,
  onToggleFavorite,
  onEdit,
  onDelete,
  onOpenSlideHere,
  onFilterByCategory,
  onFilterByTag,
  onResetFilters,
  onAddLesson,
  onOpenPasteJson,
  onLoadStarterLessons,
}) => {
  if (totalCount === 0) {
    return (
      <main className="mx-auto max-w-[680px] px-6 py-24 text-center">
        <p className="text-xs uppercase tracking-[0.14em] mb-4" style={{ color: 'var(--accent)' }}>
          Empty Library
        </p>
        <h2
          className="font-editorial text-2xl sm:text-3xl font-normal text-balance mb-3"
          style={{ color: 'var(--ink)' }}
        >
          Your deck is ready for its first lesson.
        </h2>
        <p className="text-sm leading-relaxed mb-8" style={{ color: 'var(--ink-muted)' }}>
          Paste a JSON batch from your notes, add a single insight, or load the 6 curated starter
          lessons to explore the reading layout.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenPasteJson}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            <IconPaste size={15} />
            <span>Paste JSON</span>
          </button>
          <button
            type="button"
            onClick={onAddLesson}
            className="inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-sm cursor-pointer transition-colors"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--ink)',
              backgroundColor: 'var(--surface)',
            }}
          >
            <IconPlus size={15} />
            <span>Add Lesson</span>
          </button>
          <button
            type="button"
            onClick={onLoadStarterLessons}
            className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-sm cursor-pointer transition-colors underline-offset-4 hover:underline"
            style={{ color: 'var(--ink-secondary)' }}
          >
            Load starter lessons
          </button>
        </div>
      </main>
    );
  }

  if (lessons.length === 0) {
    return (
      <main className="mx-auto max-w-[600px] px-6 py-20 text-center">
        <h2
          className="font-editorial text-xl sm:text-2xl font-normal mb-2"
          style={{ color: 'var(--ink)' }}
        >
          No lessons match your current filters.
        </h2>
        <p className="text-sm mb-6" style={{ color: 'var(--ink-muted)' }}>
          Try broadening your search or clearing the active filters ({activeFilterCount}).
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm cursor-pointer transition-colors"
          style={{
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
            backgroundColor: 'var(--accent-soft)',
          }}
        >
          <IconRotateCcw size={14} />
          <span>Reset filters</span>
        </button>
      </main>
    );
  }

  if (viewMode === 'list') {
    return (
      <main className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 pt-2 pb-20">
        <div
          className="border-t"
          style={{ borderColor: 'var(--border)' }}
        >
          {lessons.map((lesson) => (
            <article
              key={lesson.id}
              className="group border-b py-4 sm:py-5 flex flex-col md:flex-row md:items-start justify-between gap-3 md:gap-6 transition-colors"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpenSlideHere(lesson.id)}
                  className="text-left w-full cursor-pointer group/text"
                >
                  <p
                    className="font-editorial text-[1.06rem] sm:text-[1.14rem] leading-[1.48] group-hover/text:opacity-85 transition-opacity"
                    style={{ color: 'var(--ink)' }}
                  >
                    {lesson.text}
                  </p>
                </button>
                <div
                  className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <span style={{ color: 'var(--ink-secondary)' }}>{lesson.source}</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onFilterByCategory(lesson.category)}
                    className="cursor-pointer hover:underline underline-offset-2"
                    style={{ color: 'var(--accent)' }}
                  >
                    {lesson.category}
                  </button>
                  {lesson.tags.length > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex flex-wrap gap-x-2 gap-y-0.5">
                        {lesson.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => onFilterByTag(tag)}
                            className="cursor-pointer hover:underline underline-offset-2"
                            style={{ color: 'var(--ink-muted)' }}
                          >
                            #{tag}
                          </button>
                        ))}
                      </span>
                    </>
                  )}
                </div>
                {lesson.notes && (
                  <p
                    className="mt-1.5 text-xs leading-relaxed line-clamp-2 max-w-[74ch]"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    {lesson.notes}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0 pt-0.5">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(lesson.id)}
                  aria-label={lesson.favorite ? 'Remove favorite' : 'Mark as favorite'}
                  aria-pressed={lesson.favorite}
                  className="rounded-md p-2 cursor-pointer transition-colors min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
                  style={{
                    color: lesson.favorite ? 'var(--accent)' : 'var(--ink-muted)',
                  }}
                >
                  <IconStar size={15} filled={lesson.favorite} />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSlideHere(lesson.id)}
                  title="Open slide here"
                  aria-label="Open slide here"
                  className="rounded-md p-2 cursor-pointer transition-colors min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <IconSlideOpen size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(lesson)}
                  title="Edit lesson"
                  aria-label="Edit lesson"
                  className="rounded-md p-2 cursor-pointer transition-colors min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <IconEdit size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(lesson)}
                  title="Delete lesson"
                  aria-label="Delete lesson"
                  className="rounded-md p-2 cursor-pointer transition-colors min-w-[36px] min-h-[36px] inline-flex items-center justify-center"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <IconTrash size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 pt-3 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {lessons.map((lesson) => (
          <article
            key={lesson.id}
            className="flex flex-col justify-between rounded-lg border p-6 sm:p-7 transition-colors"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <div>
              {/* Quiet metadata kicker */}
              <div className="flex items-center justify-between gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => onFilterByCategory(lesson.category)}
                  className="text-xs tracking-[0.06em] uppercase cursor-pointer hover:underline underline-offset-4 whitespace-nowrap truncate"
                  style={{ color: 'var(--accent)' }}
                >
                  {lesson.category}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(lesson.id)}
                  aria-label={lesson.favorite ? 'Remove favorite' : 'Mark as favorite'}
                  aria-pressed={lesson.favorite}
                  className="rounded p-1.5 -m-1.5 cursor-pointer transition-colors min-w-[34px] min-h-[34px] inline-flex items-center justify-center"
                  style={{
                    color: lesson.favorite ? 'var(--accent)' : 'var(--ink-muted)',
                  }}
                >
                  <IconStar size={15} filled={lesson.favorite} />
                </button>
              </div>

              {/* Primary lesson statement */}
              <button
                type="button"
                onClick={() => onOpenSlideHere(lesson.id)}
                className="text-left w-full cursor-pointer group/quote"
              >
                <p
                  className="font-editorial text-[1.18rem] sm:text-[1.24rem] leading-[1.46] text-balance group-hover/quote:opacity-85 transition-opacity"
                  style={{ color: 'var(--ink)' }}
                >
                  {lesson.text}
                </p>
              </button>

              {/* Quiet attribution */}
              <p
                className="mt-4 text-[13px] leading-snug"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {lesson.source}
              </p>

              {/* Optional context note */}
              {lesson.notes && (
                <p
                  className="mt-3 text-xs leading-relaxed line-clamp-3"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {lesson.notes}
                </p>
              )}

              {/* Unboxed inline tags */}
              {lesson.tags.length > 0 && (
                <div
                  className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {lesson.tags.map((tag, idx) => (
                    <React.Fragment key={tag}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <button
                        type="button"
                        onClick={() => onFilterByTag(tag)}
                        className="cursor-pointer hover:underline underline-offset-2"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        #{tag}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom hairline card actions */}
            <div
              className="mt-6 pt-3.5 border-t flex items-center justify-between gap-2"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                type="button"
                onClick={() => onOpenSlideHere(lesson.id)}
                className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap cursor-pointer transition-opacity hover:opacity-100 opacity-85 min-h-[32px]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                <IconSlideOpen size={13} />
                <span>Open slide</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit(lesson)}
                  title="Edit lesson"
                  aria-label="Edit lesson"
                  className="rounded p-1.5 cursor-pointer transition-colors min-w-[32px] min-h-[32px] inline-flex items-center justify-center hover:opacity-100 opacity-75"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <IconEdit size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(lesson)}
                  title="Delete lesson"
                  aria-label="Delete lesson"
                  className="rounded p-1.5 cursor-pointer transition-colors min-w-[32px] min-h-[32px] inline-flex items-center justify-center hover:opacity-100 opacity-70"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  <IconTrash size={14} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
};
