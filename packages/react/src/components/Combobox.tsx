import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Loader2, Plus, Search, X } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface ComboboxOption {
  value: string;
  label: string;
  group?: string;
  description?: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  label?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  options: ComboboxOption[];
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  onSearchChange?: (query: string) => void;
  onCreateOption?: (label: string) => void;
  multiple?: boolean;
  loading?: boolean;
  clearable?: boolean;
  allowCreate?: boolean;
  disabled?: boolean;
  emptyText?: string;
  shape?: ShapePreset;
  customRadius?: number;
  triggerHeight?: number;
  optionSpacing?: number;
  selectedBg?: string;
  className?: string;
}

export const Combobox: React.FC<ComboboxProps> = ({
  label,
  placeholder = 'Select or search…',
  searchPlaceholder = 'Type to search…',
  options,
  value,
  defaultValue,
  onValueChange,
  onSearchChange,
  onCreateOption,
  multiple = false,
  loading = false,
  clearable = true,
  allowCreate = false,
  disabled = false,
  emptyText = 'No options found',
  shape = 'rounded',
  customRadius,
  triggerHeight = 40,
  optionSpacing = 2,
  selectedBg,
  className,
}) => {
  const autoId = React.useId();
  const listboxId = `${autoId}-listbox`;
  const reduced = useReducedMotion();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [innerValue, setInnerValue] = React.useState<string | string[]>(
    defaultValue ?? (multiple ? [] : ''),
  );

  const currentValue = value !== undefined ? value : innerValue;
  const selectedValues = React.useMemo(
    () => (Array.isArray(currentValue) ? currentValue : currentValue ? [currentValue] : []),
    [currentValue],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.group?.toLowerCase().includes(q) ||
        opt.description?.toLowerCase().includes(q),
    );
  }, [options, query]);

  const groupedEntries = React.useMemo(() => {
    const groups = new Map<string, ComboboxOption[]>();
    for (const opt of filtered) {
      const g = opt.group ?? '';
      const list = groups.get(g) ?? [];
      list.push(opt);
      groups.set(g, list);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  const canCreate =
    allowCreate &&
    query.trim().length > 0 &&
    !options.some((o) => o.label.toLowerCase() === query.trim().toLowerCase());

  React.useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const commit = (val: string) => {
    if (multiple) {
      const next = selectedValues.includes(val)
        ? selectedValues.filter((item) => item !== val)
        : [...selectedValues, val];
      if (value === undefined) setInnerValue(next);
      onValueChange?.(next);
    } else {
      if (value === undefined) setInnerValue(val);
      onValueChange?.(val);
      setOpen(false);
      setQuery('');
    }
  };

  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    const empty = multiple ? [] : '';
    if (value === undefined) setInnerValue(empty);
    onValueChange?.(empty);
  };

  const handleCreate = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    onCreateOption?.(trimmed);
    if (!onCreateOption) {
      commit(trimmed.toLowerCase().replace(/\s+/g, '-'));
    }
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        setActiveIndex(0);
      } else {
        setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (open) setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      if (filtered[activeIndex] && !filtered[activeIndex].disabled) {
        commit(filtered[activeIndex].value);
      } else if (canCreate) {
        handleCreate();
      }
    }
  };

  const selectedOptions = options.filter((o) => selectedValues.includes(o.value));
  const safeSelectedBg = sanitizeColor(selectedBg) ?? 'var(--cf-selected)';
  const radius = resolveRadius(shape, customRadius);

  let flatCursor = -1;

  return (
    <div ref={containerRef} className={cn('relative flex w-full flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={autoId} className="text-[13px] font-medium text-[var(--cf-fg)]">
          {label}
        </label>
      )}

      <div
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-disabled={disabled || undefined}
        onClick={() => {
          if (disabled) return;
          setOpen(true);
          window.setTimeout(() => inputRef.current?.focus(), 0);
        }}
        className={cn(
          'flex w-full items-center justify-between gap-2 border border-[var(--cf-input)] bg-[var(--cf-surface)] px-3 py-1.5 text-sm text-[var(--cf-fg)] transition-colors hover:border-[var(--cf-border-strong)] focus-within:border-[var(--cf-ring)] focus-within:ring-2 focus-within:ring-[var(--cf-ring)]/20 cursor-pointer',
          disabled && 'opacity-55 cursor-not-allowed pointer-events-none',
        )}
        style={{ minHeight: triggerHeight, borderRadius: radius }}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1.5 min-w-0">
          {multiple &&
            selectedOptions.map((item) => (
              <span
                key={item.value}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--cf-secondary)] px-2 py-0.5 text-xs font-medium text-[var(--cf-secondary-fg)]"
              >
                {item.label}
                <button
                  type="button"
                  aria-label={`Remove ${item.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    commit(item.value);
                  }}
                  className="opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}

          {!multiple && selectedOptions.length > 0 && !open ? (
            <span className="truncate">{selectedOptions[0].label}</span>
          ) : (
            <input
              ref={inputRef}
              id={autoId}
              type="text"
              disabled={disabled}
              value={query}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                onSearchChange?.(e.target.value);
                setActiveIndex(0);
                if (!open) setOpen(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder={
                multiple && selectedOptions.length > 0
                  ? searchPlaceholder
                  : placeholder
              }
              aria-autocomplete="list"
              aria-controls={listboxId}
              className="min-w-[80px] flex-1 bg-transparent text-sm text-[var(--cf-fg)] placeholder:text-[var(--cf-muted-fg)]/80 focus:outline-none"
            />
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--cf-muted-fg)]" aria-hidden="true" />}
          {clearable && selectedValues.length > 0 && !disabled && (
            <button
              type="button"
              aria-label="Clear selection"
              onClick={clearSelection}
              className="rounded p-0.5 text-[var(--cf-muted-fg)] hover:bg-[var(--cf-hover)] hover:text-[var(--cf-fg)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <ChevronDown
            className={cn('h-4 w-4 text-[var(--cf-muted-fg)] transition-transform', open && 'rotate-180')}
            aria-hidden="true"
          />
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: -4, scale: 0.99 }}
            animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -4, scale: 0.99 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] p-1.5 shadow-[var(--cf-shadow-medium)]"
            style={{ borderRadius: radius }}
          >
            <div className="mb-1 flex items-center gap-1.5 px-2 py-1 text-[11px] text-[var(--cf-muted-fg)]">
              <Search className="h-3 w-3" aria-hidden="true" />
              <span>{loading ? 'Loading options…' : `${filtered.length} options`}</span>
            </div>

            <ul
              id={listboxId}
              role="listbox"
              aria-multiselectable={multiple || undefined}
              className="flex max-h-60 flex-col overflow-y-auto"
              style={{ gap: optionSpacing }}
            >
              {loading && filtered.length === 0 ? (
                <li className="px-2.5 py-4 text-center text-xs text-[var(--cf-muted-fg)]">
                  Loading…
                </li>
              ) : filtered.length === 0 && !canCreate ? (
                <li className="px-2.5 py-4 text-center text-xs text-[var(--cf-muted-fg)]">
                  {emptyText}
                </li>
              ) : (
                groupedEntries.map(([groupName, items]) => (
                  <React.Fragment key={groupName || '__default__'}>
                    {groupName && (
                      <li
                        role="presentation"
                        className="px-2.5 pt-2 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--cf-muted-fg)]"
                      >
                        {groupName}
                      </li>
                    )}
                    {items.map((opt) => {
                      flatCursor += 1;
                      const idx = flatCursor;
                      const selected = selectedValues.includes(opt.value);
                      const active = idx === activeIndex;
                      return (
                        <li
                          key={opt.value}
                          role="option"
                          aria-selected={selected}
                          aria-disabled={opt.disabled || undefined}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => !opt.disabled && commit(opt.value)}
                          className={cn(
                            'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors',
                            active && !selected && 'bg-[var(--cf-hover)]',
                            opt.disabled && 'opacity-45 cursor-not-allowed',
                          )}
                          style={
                            selected
                              ? { backgroundColor: safeSelectedBg, color: 'var(--cf-accent)' }
                              : undefined
                          }
                        >
                          <div className="min-w-0">
                            <div className={cn('truncate text-[13px]', selected && 'font-medium')}>
                              {opt.label}
                            </div>
                            {opt.description && (
                              <div className="truncate text-[11px] text-[var(--cf-muted-fg)]">
                                {opt.description}
                              </div>
                            )}
                          </div>
                          {selected && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                        </li>
                      );
                    })}
                  </React.Fragment>
                ))
              )}

              {canCreate && (
                <li role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={handleCreate}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--cf-accent)] hover:bg-[var(--cf-accent-soft)] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Create &ldquo;{query.trim()}&rdquo;</span>
                  </button>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

Combobox.displayName = 'Combobox';
