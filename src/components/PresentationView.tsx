import React, { useRef } from 'react';
import { Lesson } from '../types';
import {
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconHelp,
  IconNote,
  IconShuffle,
  IconStar,
} from './Icons';

interface PresentationViewProps {
  lesson: Lesson;
  currentIndex: number;
  totalSlides: number;
  showNotes: boolean;
  isShuffled: boolean;
  filterContextLabel?: string;
  onPrev: () => void;
  onNext: () => void;
  onToggleNotes: () => void;
  onToggleFavorite: () => void;
  onToggleShuffle: () => void;
  onOpenShortcuts: () => void;
  onExit: () => void;
}

function getQuoteScaleClass(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words <= 14) return 'slide-quote-short';
  if (words <= 26) return 'slide-quote-medium';
  return 'slide-quote-long';
}

export const PresentationView: React.FC<PresentationViewProps> = ({
  lesson,
  currentIndex,
  totalSlides,
  showNotes,
  isShuffled,
  filterContextLabel,
  onPrev,
  onNext,
  onToggleNotes,
  onToggleFavorite,
  onToggleShuffle,
  onOpenShortcuts,
  onExit,
}) => {
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const progressPercent = totalSlides > 0 ? ((currentIndex + 1) / totalSlides) * 100 : 0;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || e.changedTouches.length !== 1) return;

    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const elapsed = Date.now() - start.time;

    // Require clear horizontal intent and vertical-scroll lock so taps/scrolls never flip slides
    if (elapsed > 700) return;
    if (Math.abs(dx) < 52) return;
    if (Math.abs(dx) < Math.abs(dy) * 1.4) return;

    if (dx < 0) {
      onNext();
    } else {
      onPrev();
    }
  };

  const quoteScaleClass = getQuoteScaleClass(lesson.text);

  return (
    <div
      className="fixed inset-0 z-40 flex flex-col justify-between overflow-hidden"
      style={{
        backgroundColor: 'var(--bg)',
        color: 'var(--ink)',
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="region"
      aria-label="Slide presentation mode"
    >
      {/* Top quiet chrome */}
      <div className="safe-top safe-x flex items-center justify-between gap-4 py-4 px-5 sm:px-8 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="text-xs sm:text-[13px] tabular-nums tracking-[0.04em] whitespace-nowrap"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {currentIndex + 1} / {totalSlides}
          </span>
          {filterContextLabel && (
            <>
              <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>
                ·
              </span>
              <span
                className="text-xs truncate"
                style={{ color: 'var(--ink-muted)' }}
              >
                {filterContextLabel}
              </span>
            </>
          )}
          {isShuffled && (
            <>
              <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>
                ·
              </span>
              <span className="text-xs whitespace-nowrap" style={{ color: 'var(--accent)' }}>
                Shuffled
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenShortcuts}
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts"
            className="hidden sm:inline-flex items-center justify-center rounded-md p-2 cursor-pointer transition-colors min-w-[38px] min-h-[38px]"
            style={{ color: 'var(--ink-muted)' }}
          >
            <IconHelp size={16} />
          </button>
          <button
            type="button"
            onClick={onExit}
            title="Exit presentation (Esc)"
            aria-label="Exit presentation"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs cursor-pointer transition-colors min-h-[38px]"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <IconClose size={16} />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </div>

      {/* Pure open canvas centered quote */}
      <div className="relative flex-1 flex items-center justify-center overflow-y-auto px-6 sm:px-14 lg:px-24 py-6">
        {/* Subtle desktop side navigation arrows */}
        <button
          type="button"
          onClick={onPrev}
          aria-label="Previous slide"
          title="Previous slide (←)"
          disabled={totalSlides <= 1}
          className="hidden md:inline-flex absolute left-6 lg:left-10 top-1/2 -translate-y-1/2 items-center justify-center rounded-full p-3 opacity-35 hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer disabled:pointer-events-none disabled:opacity-10"
          style={{ color: 'var(--ink-secondary)' }}
        >
          <IconChevronLeft size={26} />
        </button>

        <article
          key={lesson.id}
          className="animate-slide w-full max-w-[46rem] text-center flex flex-col items-center"
        >
          {/* Quiet category & favorite indicator */}
          <div
            className="mb-7 sm:mb-9 flex items-center justify-center gap-2 text-xs tracking-[0.12em] uppercase"
            style={{ color: 'var(--accent)' }}
          >
            <span>{lesson.category}</span>
            {lesson.favorite && (
              <>
                <span aria-hidden="true" style={{ color: 'var(--ink-muted)' }}>
                  ·
                </span>
                <span className="inline-flex items-center gap-1 normal-case tracking-normal text-xs">
                  <IconStar size={12} filled />
                  <span>Favorite</span>
                </span>
              </>
            )}
          </div>

          {/* Primary serif lesson text */}
          <blockquote
            className={`slide-quote ${quoteScaleClass} m-0`}
            style={{ color: 'var(--ink)' }}
          >
            {lesson.text}
          </blockquote>

          {/* Quiet source attribution */}
          <p
            className="mt-8 sm:mt-10 text-sm sm:text-[15px] tracking-[0.01em]"
            style={{ color: 'var(--ink-secondary)' }}
          >
            — {lesson.source}
          </p>

          {/* Subtle unboxed tags */}
          {lesson.tags.length > 0 && (
            <div
              className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs"
              style={{ color: 'var(--ink-muted)' }}
            >
              {lesson.tags.map((tag, idx) => (
                <React.Fragment key={tag}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>#{tag}</span>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Collapsible / toggleable notes section */}
          {showNotes && lesson.notes && (
            <div
              className="mt-9 sm:mt-11 pt-5 border-t max-w-[36rem] w-full"
              style={{ borderColor: 'var(--border)' }}
            >
              <p
                className="text-xs sm:text-[13px] leading-relaxed"
                style={{ color: 'var(--ink-muted)' }}
              >
                {lesson.notes}
              </p>
            </div>
          )}
        </article>

        <button
          type="button"
          onClick={onNext}
          aria-label="Next slide"
          title="Next slide (→ or Space)"
          disabled={totalSlides <= 1}
          className="hidden md:inline-flex absolute right-6 lg:right-10 top-1/2 -translate-y-1/2 items-center justify-center rounded-full p-3 opacity-35 hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer disabled:pointer-events-none disabled:opacity-10"
          style={{ color: 'var(--ink-secondary)' }}
        >
          <IconChevronRight size={26} />
        </button>
      </div>

      {/* Bottom control bar + hairline progress */}
      <div className="shrink-0 safe-bottom">
        <div className="safe-x px-4 sm:px-8 pb-3 pt-2 flex items-center justify-center">
          <div
            className="inline-flex items-center gap-1 sm:gap-1.5 rounded-lg border px-1.5 py-1"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
            }}
          >
            <button
              type="button"
              onClick={onPrev}
              disabled={totalSlides <= 1}
              aria-label="Previous slide"
              className="inline-flex items-center justify-center gap-1 rounded-md px-2.5 sm:px-3 py-2 text-xs cursor-pointer transition-colors min-h-[40px] min-w-[40px] disabled:opacity-35"
              style={{ color: 'var(--ink-secondary)' }}
            >
              <IconChevronLeft size={16} />
              <span className="hidden sm:inline">Prev</span>
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={totalSlides <= 1}
              aria-label="Next slide"
              className="inline-flex items-center justify-center gap-1 rounded-md px-2.5 sm:px-3 py-2 text-xs cursor-pointer transition-colors min-h-[40px] min-w-[40px] disabled:opacity-35"
              style={{ color: 'var(--ink-secondary)' }}
            >
              <span className="hidden sm:inline">Next</span>
              <IconChevronRight size={16} />
            </button>

            <span
              className="h-5 w-px mx-0.5"
              style={{ backgroundColor: 'var(--border)' }}
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={onToggleNotes}
              aria-pressed={showNotes}
              title="Toggle notes (N)"
              className="inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 sm:px-3 py-2 text-xs cursor-pointer transition-colors min-h-[40px] min-w-[40px]"
              style={{
                color: showNotes ? 'var(--accent)' : 'var(--ink-muted)',
                backgroundColor: showNotes ? 'var(--accent-soft)' : 'transparent',
              }}
            >
              <IconNote size={15} />
              <span className="hidden sm:inline">Notes</span>
            </button>

            <button
              type="button"
              onClick={onToggleFavorite}
              aria-pressed={lesson.favorite}
              title="Toggle favorite (F)"
              aria-label="Toggle favorite"
              className="inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 sm:px-3 py-2 text-xs cursor-pointer transition-colors min-h-[40px] min-w-[40px]"
              style={{
                color: lesson.favorite ? 'var(--accent)' : 'var(--ink-muted)',
                backgroundColor: lesson.favorite ? 'var(--accent-soft)' : 'transparent',
              }}
            >
              <IconStar size={15} filled={lesson.favorite} />
              <span className="hidden sm:inline">Favorite</span>
            </button>

            <button
              type="button"
              onClick={onToggleShuffle}
              aria-pressed={isShuffled}
              title="Toggle shuffle (S)"
              aria-label="Toggle shuffle"
              className="inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 sm:px-3 py-2 text-xs cursor-pointer transition-colors min-h-[40px] min-w-[40px]"
              style={{
                color: isShuffled ? 'var(--accent)' : 'var(--ink-muted)',
                backgroundColor: isShuffled ? 'var(--accent-soft)' : 'transparent',
              }}
            >
              <IconShuffle size={15} />
              <span className="hidden sm:inline">Shuffle</span>
            </button>

            <button
              type="button"
              onClick={onExit}
              title="Exit presentation (Esc)"
              aria-label="Exit presentation"
              className="sm:hidden inline-flex items-center justify-center rounded-md px-2.5 py-2 text-xs cursor-pointer transition-colors min-h-[40px] min-w-[40px]"
              style={{ color: 'var(--ink-secondary)' }}
            >
              <IconClose size={16} />
            </button>
          </div>
        </div>

        {/* Hairline bottom progress bar */}
        <div
          className="w-full h-[2px]"
          style={{ backgroundColor: 'var(--border)' }}
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={Math.max(1, totalSlides)}
          aria-label="Presentation progress"
        >
          <div
            className="h-full transition-[width] duration-200 ease-out"
            style={{
              width: `${progressPercent}%`,
              backgroundColor: 'var(--accent)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
