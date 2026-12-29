import React from 'react';
import { FilterState, SortOption, ViewMode } from '../types';
import { IconGrid, IconHelp, IconList, IconRotateCcw, IconShuffle, IconStar } from './Icons';

interface FilterBarProps {
  filters: FilterState;
  categories: string[];
  sources: string[];
  tags: string[];
  activeFilterCount: number;
  viewMode: ViewMode;
  hasStarterLessons: boolean;
  onFilterChange: (patch: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onViewModeChange: (mode: ViewMode) => void;
  onReshuffleRandom: () => void;
  onOpenShortcuts: () => void;
  onToggleStarterLessons: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  categories,
  sources,
  tags,
  activeFilterCount,
  viewMode,
  hasStarterLessons,
  onFilterChange,
  onResetFilters,
  onViewModeChange,
  onReshuffleRandom,
  onOpenShortcuts,
  onToggleStarterLessons,
}) => {
  const selectStyle: React.CSSProperties = {
    backgroundColor: 'var(--surface)',
    borderColor: 'var(--border)',
    color: 'var(--ink)',
  };

  return (
    <section
      aria-label="Filters and view options"
      className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10 pt-5 pb-3"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left filter selects */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) => onFilterChange({ category: e.target.value })}
            className="rounded-md border px-2.5 py-1.5 text-xs sm:text-[13px] min-h-[38px] max-w-[170px] truncate cursor-pointer"
            style={selectStyle}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by source"
            value={filters.source}
            onChange={(e) => onFilterChange({ source: e.target.value })}
            className="rounded-md border px-2.5 py-1.5 text-xs sm:text-[13px] min-h-[38px] max-w-[210px] truncate cursor-pointer"
            style={selectStyle}
          >
            <option value="">All Sources</option>
            {sources.map((src) => (
              <option key={src} value={src}>
                {src}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by tag"
            value={filters.tag}
            onChange={(e) => onFilterChange({ tag: e.target.value })}
            className="rounded-md border px-2.5 py-1.5 text-xs sm:text-[13px] min-h-[38px] max-w-[170px] truncate cursor-pointer"
            style={selectStyle}
          >
            <option value="">All Tags</option>
            {tags.map((tag) => (
              <option key={tag} value={tag}>
                #{tag}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onFilterChange({ favoritesOnly: !filters.favoritesOnly })}
            aria-pressed={filters.favoritesOnly}
            className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs sm:text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[38px]"
            style={{
              backgroundColor: filters.favoritesOnly ? 'var(--accent-soft)' : 'var(--surface)',
              borderColor: filters.favoritesOnly ? 'var(--accent)' : 'var(--border)',
              color: filters.favoritesOnly ? 'var(--accent)' : 'var(--ink-secondary)',
            }}
          >
            <IconStar size={14} filled={filters.favoritesOnly} />
            <span>Favorites</span>
          </button>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer min-h-[38px] hover:opacity-90"
              style={{ color: 'var(--accent)' }}
            >
              <IconRotateCcw size={13} />
              <span className="tabular-nums">Reset ({activeFilterCount})</span>
            </button>
          )}
        </div>

        {/* Right sort + view mode + utilities */}
        <div className="flex flex-wrap items-center gap-2 justify-between lg:justify-end">
          <div className="flex items-center gap-1.5">
            <label htmlFor="sort-select" className="text-xs whitespace-nowrap" style={{ color: 'var(--ink-muted)' }}>
              Sort
            </label>
            <select
              id="sort-select"
              value={filters.sortOrder}
              onChange={(e) => onFilterChange({ sortOrder: e.target.value as SortOption })}
              className="rounded-md border px-2.5 py-1.5 text-xs sm:text-[13px] min-h-[38px] cursor-pointer"
              style={selectStyle}
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="source">Source</option>
              <option value="category">Category</option>
              <option value="random">Random</option>
            </select>

            {filters.sortOrder === 'random' && (
              <button
                type="button"
                onClick={onReshuffleRandom}
                title="Shuffle order again"
                aria-label="Shuffle order again"
                className="inline-flex items-center justify-center rounded-md border p-2 cursor-pointer transition-colors min-h-[38px] min-w-[38px]"
                style={selectStyle}
              >
                <IconShuffle size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* View toggle */}
            <div
              role="group"
              aria-label="View mode"
              className="inline-flex items-center rounded-md border p-0.5"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--surface)',
              }}
            >
              <button
                type="button"
                onClick={() => onViewModeChange('grid')}
                title="Editorial Card Grid"
                aria-label="Editorial Card Grid"
                aria-pressed={viewMode === 'grid'}
                className="inline-flex items-center justify-center rounded-[5px] px-2.5 py-1.5 cursor-pointer transition-colors min-h-[32px]"
                style={{
                  backgroundColor: viewMode === 'grid' ? 'var(--bg)' : 'transparent',
                  color: viewMode === 'grid' ? 'var(--ink)' : 'var(--ink-muted)',
                  border: viewMode === 'grid' ? '1px solid var(--border-strong)' : '1px solid transparent',
                }}
              >
                <IconGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('list')}
                title="Compact List"
                aria-label="Compact List"
                aria-pressed={viewMode === 'list'}
                className="inline-flex items-center justify-center rounded-[5px] px-2.5 py-1.5 cursor-pointer transition-colors min-h-[32px]"
                style={{
                  backgroundColor: viewMode === 'list' ? 'var(--bg)' : 'transparent',
                  color: viewMode === 'list' ? 'var(--ink)' : 'var(--ink-muted)',
                  border: viewMode === 'list' ? '1px solid var(--border-strong)' : '1px solid transparent',
                }}
              >
                <IconList size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenShortcuts}
              title="Keyboard shortcuts (?)"
              aria-label="Keyboard shortcuts"
              className="inline-flex items-center justify-center rounded-md border p-2 cursor-pointer transition-colors min-h-[38px] min-w-[38px]"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--surface)',
                color: 'var(--ink-secondary)',
              }}
            >
              <IconHelp size={15} />
            </button>

            <button
              type="button"
              onClick={onToggleStarterLessons}
              className="text-xs whitespace-nowrap underline-offset-4 hover:underline cursor-pointer px-1.5 py-1"
              style={{ color: 'var(--ink-muted)' }}
            >
              {hasStarterLessons ? 'Clear starter lessons' : 'Load starter lessons'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
