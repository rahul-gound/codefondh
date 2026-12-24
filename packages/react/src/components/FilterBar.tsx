import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface FilterChipOption {
  value: string;
  label: string;
}

export interface FilterDefinition {
  id: string;
  label: string;
  options: FilterChipOption[];
  multi?: boolean;
  advanced?: boolean;
}

export type FilterValues = Record<string, string[]>;

export interface FilterBarProps extends React.HTMLAttributes<HTMLDivElement> {
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  searchPlaceholder?: string;
  searchPlacement?: 'left' | 'right';
  filters: FilterDefinition[];
  values?: FilterValues;
  defaultValues?: FilterValues;
  onValuesChange?: (values: FilterValues) => void;
  onSaveFilter?: (payload: { query: string; values: FilterValues }) => void;
  saveLabel?: string;
  density?: 'comfortable' | 'normal' | 'compact';
  chipShape?: ShapePreset;
  customRadius?: number;
  chipColor?: string;
  activeChipBg?: string;
  activeChipFg?: string;
  dropdownAlign?: 'left' | 'right';
  showActiveCount?: boolean;
  showClearAll?: boolean;
  collapsibleAdvanced?: boolean;
  gap?: number;
}

export const FilterBar = React.forwardRef<HTMLDivElement, FilterBarProps>(
  (
    {
      className,
      searchQuery,
      onSearchChange,
      searchPlaceholder = 'Search records…',
      searchPlacement = 'left',
      filters,
      values,
      defaultValues = {},
      onValuesChange,
      onSaveFilter,
      saveLabel = 'Save filter',
      density = 'normal',
      chipShape = 'pill',
      customRadius,
      chipColor,
      activeChipBg,
      activeChipFg,
      dropdownAlign = 'left',
      showActiveCount = true,
      showClearAll = true,
      collapsibleAdvanced = true,
      gap = 8,
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [innerQuery, setInnerQuery] = React.useState('');
    const [innerValues, setInnerValues] = React.useState<FilterValues>(defaultValues);
    const [openFilterId, setOpenFilterId] = React.useState<string | null>(null);
    const [advancedOpen, setAdvancedOpen] = React.useState(false);

    const query = searchQuery !== undefined ? searchQuery : innerQuery;
    const currentValues = values !== undefined ? values : innerValues;

    const primaryFilters = filters.filter((f) => !f.advanced);
    const advancedFilters = filters.filter((f) => f.advanced);

    const activeEntries = React.useMemo(() => {
      const list: { filterId: string; filterLabel: string; value: string; optionLabel: string }[] = [];
      for (const f of filters) {
        const selected = currentValues[f.id] ?? [];
        for (const val of selected) {
          const opt = f.options.find((o) => o.value === val);
          list.push({
            filterId: f.id,
            filterLabel: f.label,
            value: val,
            optionLabel: opt?.label ?? val,
          });
        }
      }
      return list;
    }, [currentValues, filters]);

    React.useEffect(() => {
      if (!openFilterId) return;
      const handleOutside = (e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
          setOpenFilterId(null);
        }
      };
      document.addEventListener('mousedown', handleOutside);
      return () => document.removeEventListener('mousedown', handleOutside);
    }, [openFilterId]);

    const updateValues = (next: FilterValues) => {
      if (values === undefined) setInnerValues(next);
      onValuesChange?.(next);
    };

    const toggleOption = (filter: FilterDefinition, optValue: string) => {
      const existing = currentValues[filter.id] ?? [];
      let nextList: string[];
      if (filter.multi === false) {
        nextList = existing.includes(optValue) ? [] : [optValue];
        setOpenFilterId(null);
      } else {
        nextList = existing.includes(optValue)
          ? existing.filter((v) => v !== optValue)
          : [...existing, optValue];
      }
      updateValues({ ...currentValues, [filter.id]: nextList });
    };

    const removeChip = (filterId: string, val: string) => {
      const existing = currentValues[filterId] ?? [];
      updateValues({
        ...currentValues,
        [filterId]: existing.filter((v) => v !== val),
      });
    };

    const clearAll = () => {
      updateValues({});
      if (searchQuery === undefined) setInnerQuery('');
      onSearchChange?.('');
    };

    const heightClass =
      density === 'compact' ? 'h-8 text-xs' : density === 'comfortable' ? 'h-10 text-sm' : 'h-9 text-xs';

    const chipRadius = resolveRadius(chipShape, customRadius);
    const safeChipBg = sanitizeColor(activeChipBg ?? chipColor) ?? 'var(--cf-accent-soft)';
    const safeChipFg = sanitizeColor(activeChipFg) ?? 'var(--cf-accent)';

    const renderFilterTrigger = (filter: FilterDefinition) => {
      const selected = currentValues[filter.id] ?? [];
      const isOpen = openFilterId === filter.id;

      return (
        <div key={filter.id} className="relative">
          <button
            type="button"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            onClick={() => setOpenFilterId(isOpen ? null : filter.id)}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap border px-3 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer',
              heightClass,
              selected.length > 0
                ? 'border-[var(--cf-accent)]/40 bg-[var(--cf-accent-soft)] text-[var(--cf-accent)]'
                : 'border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-fg)] hover:bg-[var(--cf-hover)]',
            )}
            style={{ borderRadius: chipRadius }}
          >
            <span>{filter.label}</span>
            {selected.length > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--cf-accent)] px-1 text-[10px] font-semibold text-white tabular-nums">
                {selected.length}
              </span>
            )}
            <ChevronDown className={cn('h-3.5 w-3.5 opacity-70 transition-transform', isOpen && 'rotate-180')} />
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.ul
                role="listbox"
                aria-label={filter.label}
                aria-multiselectable={filter.multi !== false || undefined}
                initial={reduced ? false : { opacity: 0, y: -4 }}
                animate={reduced ? undefined : { opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.14 }}
                className={cn(
                  'absolute top-full z-40 mt-1.5 min-w-[180px] rounded-xl border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] p-1.5 shadow-[var(--cf-shadow-medium)]',
                  dropdownAlign === 'right' ? 'right-0' : 'left-0',
                )}
              >
                {filter.options.map((opt) => {
                  const checked = selected.includes(opt.value);
                  return (
                    <li key={opt.value} role="option" aria-selected={checked}>
                      <button
                        type="button"
                        onClick={() => toggleOption(filter, opt.value)}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer',
                          checked
                            ? 'bg-[var(--cf-selected)] font-medium text-[var(--cf-accent)]'
                            : 'text-[var(--cf-fg)] hover:bg-[var(--cf-hover)]',
                        )}
                      >
                        <span className="truncate">{opt.label}</span>
                        {checked && <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      );
    };

    const searchBox = (
      <div
        className={cn(
          'flex min-w-[180px] flex-1 items-center gap-2 border border-[var(--cf-input)] bg-[var(--cf-surface)] px-3 focus-within:border-[var(--cf-ring)] focus-within:ring-2 focus-within:ring-[var(--cf-ring)]/20',
          heightClass,
        )}
        style={{ borderRadius: chipShape === 'pill' ? '9999px' : '10px', maxWidth: 320 }}
      >
        <Search className="h-3.5 w-3.5 shrink-0 text-[var(--cf-muted-fg)]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            if (searchQuery === undefined) setInnerQuery(e.target.value);
            onSearchChange?.(e.target.value);
          }}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full bg-transparent text-[var(--cf-fg)] placeholder:text-[var(--cf-muted-fg)] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              if (searchQuery === undefined) setInnerQuery('');
              onSearchChange?.('');
            }}
            className="text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );

    const filterGroup = (
      <div className="flex flex-wrap items-center" style={{ gap }}>
        {primaryFilters.map(renderFilterTrigger)}

        {collapsibleAdvanced && advancedFilters.length > 0 && (
          <button
            type="button"
            aria-expanded={advancedOpen}
            onClick={() => setAdvancedOpen((o) => !o)}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap border px-3 font-medium transition-colors cursor-pointer',
              heightClass,
              advancedOpen
                ? 'border-[var(--cf-border-strong)] bg-[var(--cf-surface-muted)] text-[var(--cf-fg)]'
                : 'border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)]',
            )}
            style={{ borderRadius: chipRadius }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            More filters
          </button>
        )}

        {!collapsibleAdvanced && advancedFilters.map(renderFilterTrigger)}

        {onSaveFilter && (
          <button
            type="button"
            onClick={() => onSaveFilter({ query, values: currentValues })}
            className={cn(
              'inline-flex items-center gap-1.5 whitespace-nowrap border border-[var(--cf-border)] bg-[var(--cf-surface)] px-3 font-medium text-[var(--cf-fg)] transition-colors hover:bg-[var(--cf-hover)] cursor-pointer',
              heightClass,
            )}
            style={{ borderRadius: chipRadius }}
          >
            <Bookmark className="h-3.5 w-3.5" />
            {saveLabel}
          </button>
        )}
      </div>
    );

    return (
      <div
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        role="region"
        aria-label="Filter toolbar"
        className={cn('flex w-full flex-col gap-2.5', className)}
        {...props}
      >
        <div className="flex flex-wrap items-center justify-between" style={{ gap }}>
          {searchPlacement === 'left' ? (
            <>
              {searchBox}
              {filterGroup}
            </>
          ) : (
            <>
              {filterGroup}
              {searchBox}
            </>
          )}
        </div>

        <AnimatePresence initial={false}>
          {collapsibleAdvanced && advancedOpen && advancedFilters.length > 0 && (
            <motion.div
              initial={reduced ? false : { opacity: 0, height: 0 }}
              animate={reduced ? undefined : { opacity: 1, height: 'auto' }}
              exit={reduced ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: 0.16 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface-muted)]/50 p-3">
                {advancedFilters.map(renderFilterTrigger)}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {(activeEntries.length > 0 || (query && showClearAll)) && (
          <div className="flex flex-wrap items-center gap-2">
            {showActiveCount && (
              <span className="text-xs font-medium text-[var(--cf-muted-fg)] tabular-nums">
                {activeEntries.length} active
              </span>
            )}
            <AnimatePresence initial={false}>
              {activeEntries.map((entry) => (
                <motion.span
                  key={`${entry.filterId}:${entry.value}`}
                  initial={reduced ? false : { opacity: 0, scale: 0.94 }}
                  animate={reduced ? undefined : { opacity: 1, scale: 1 }}
                  exit={reduced ? undefined : { opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.12 }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium"
                  style={{
                    borderRadius: chipRadius,
                    backgroundColor: safeChipBg,
                    color: safeChipFg,
                  }}
                >
                  <span className="opacity-75">{entry.filterLabel}:</span>
                  <span>{entry.optionLabel}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${entry.filterLabel} filter ${entry.optionLabel}`}
                    onClick={() => removeChip(entry.filterId, entry.value)}
                    className="rounded-full p-0.5 hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </motion.span>
              ))}
            </AnimatePresence>
            {showClearAll && (
              <button
                type="button"
                onClick={clearAll}
                className="text-xs font-medium text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)] underline-offset-2 hover:underline cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>
        )}
      </div>
    );
  },
);

FilterBar.displayName = 'FilterBar';
