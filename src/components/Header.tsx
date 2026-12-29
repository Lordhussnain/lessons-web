import React from 'react';
import { THEME_LABELS, ThemeMode } from '../types';
import {
  IconClose,
  IconContrast,
  IconDownload,
  IconMoon,
  IconPaste,
  IconPlay,
  IconPlus,
  IconSearch,
  IconSun,
} from './Icons';

interface HeaderProps {
  totalCount: number;
  filteredCount: number;
  search: string;
  onSearchChange: (value: string) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  onAddLesson: () => void;
  onOpenPasteJson: () => void;
  onOpenExport: () => void;
  onPresent: () => void;
  canPresent: boolean;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  installAction?: {
    label: string;
    onClick: () => void;
  } | null;
}

const THEME_OPTIONS: Array<{ mode: ThemeMode; icon: React.ReactNode }> = [
  { mode: 'dark', icon: <IconMoon size={13} /> },
  { mode: 'oled', icon: <IconContrast size={13} /> },
  { mode: 'paper', icon: <IconSun size={13} /> },
];

export const Header: React.FC<HeaderProps> = ({
  totalCount,
  filteredCount,
  search,
  onSearchChange,
  theme,
  onThemeChange,
  onAddLesson,
  onOpenPasteJson,
  onOpenExport,
  onPresent,
  canPresent,
  searchInputRef,
  installAction,
}) => {
  const countLabel =
    filteredCount === totalCount
      ? `${totalCount} ${totalCount === 1 ? 'lesson' : 'lessons'}`
      : `${filteredCount} of ${totalCount}`;

  return (
    <header
      className="border-b safe-top"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'var(--bg)',
      }}
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 py-4 flex flex-col gap-3.5">
        {/* Primary top row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Brand title + quiet tabular count */}
          <div className="flex items-baseline gap-3 min-w-0">
            <h1
              className="font-editorial text-[1.45rem] sm:text-[1.6rem] font-normal tracking-[-0.015em] whitespace-nowrap shrink-0"
              style={{ color: 'var(--ink)' }}
            >
              Life Lessons Deck
            </h1>
            <span
              className="text-xs tabular-nums whitespace-nowrap shrink-0"
              style={{ color: 'var(--ink-muted)' }}
            >
              {countLabel}
            </span>
          </div>

          {/* Right action group */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Theme segmented switcher */}
            <div
              role="group"
              aria-label="Theme"
              className="inline-flex items-center rounded-md p-0.5 border"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--surface)',
              }}
            >
              {THEME_OPTIONS.map(({ mode, icon }) => {
                const active = theme === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onThemeChange(mode)}
                    title={`${THEME_LABELS[mode]} theme`}
                    aria-pressed={active}
                    className="inline-flex items-center gap-1.5 rounded-[5px] px-2 sm:px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[32px]"
                    style={{
                      backgroundColor: active ? 'var(--bg)' : 'transparent',
                      color: active ? 'var(--ink)' : 'var(--ink-muted)',
                      border: active ? '1px solid var(--border-strong)' : '1px solid transparent',
                    }}
                  >
                    {icon}
                    <span className="hidden sm:inline">{THEME_LABELS[mode]}</span>
                  </button>
                );
              })}
            </div>

            {installAction && (
              <button
                type="button"
                onClick={installAction.onClick}
                className="hidden md:inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[36px]"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--ink-secondary)',
                  backgroundColor: 'transparent',
                }}
              >
                {installAction.label}
              </button>
            )}

            <button
              type="button"
              onClick={onPresent}
              disabled={!canPresent}
              className="inline-flex items-center gap-2 rounded-md px-3.5 sm:px-4 py-2 text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed min-h-[38px]"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-ink)',
              }}
            >
              <IconPlay size={14} />
              <span>Present</span>
            </button>
          </div>
        </div>

        {/* Secondary workspace row: live search + primary authoring actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          {/* Live Search */}
          <div className="relative flex-1 max-w-xl">
            <span
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--ink-muted)' }}
            >
              <IconSearch size={15} />
            </span>
            <input
              ref={searchInputRef}
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search lessons, sources, categories, tags, or notes…"
              aria-label="Search lessons"
              className="w-full rounded-md border pl-9 pr-9 py-2 text-sm transition-colors min-h-[40px]"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 cursor-pointer transition-colors"
                style={{ color: 'var(--ink-muted)' }}
              >
                <IconClose size={14} />
              </button>
            )}
          </div>

          {/* Authoring / Import / Export controls */}
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 md:pb-0">
            <button
              type="button"
              onClick={onAddLesson}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs sm:text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px] hover:opacity-90"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <IconPlus size={15} />
              <span>Add Lesson</span>
            </button>

            <button
              type="button"
              onClick={onOpenPasteJson}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs sm:text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px] hover:opacity-90"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <IconPaste size={15} />
              <span>Paste JSON</span>
            </button>

            <button
              type="button"
              onClick={onOpenExport}
              className="inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs sm:text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[40px] hover:opacity-90"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink-secondary)',
              }}
            >
              <IconDownload size={15} />
              <span>Import / Export</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
