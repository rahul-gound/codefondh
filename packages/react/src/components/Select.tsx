import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[]) => void;
  multiple?: boolean;
  searchable?: boolean;
  disabled?: boolean;
  placement?: 'bottom' | 'top';
  shape?: ShapePreset;
  customRadius?: number;
  itemSpacing?: number;
  width?: string;
  maxMenuHeight?: number;
  className?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  placeholder = 'Select option…',
  options,
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  searchable = false,
  disabled = false,
  placement = 'bottom',
  shape = 'rounded',
  customRadius,
  itemSpacing = 4,
  width,
  maxMenuHeight = 240,
  className,
}) => {
  const autoId = React.useId();
  const listboxId = `${autoId}-listbox`;
  const reduced = useReducedMotion();
  const containerRef = React.useRef<HTMLDivElement>(null);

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
    if (!searchable || !query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter(
      (opt) => opt.label.toLowerCase().includes(q) || opt.description?.toLowerCase().includes(q),
    );
  }, [options, query, searchable]);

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
    }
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
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (!open) {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === 'Enter' && filtered[activeIndex] && !filtered[activeIndex].disabled) {
        e.preventDefault();
        commit(filtered[activeIndex].value);
      }
    }
  };

  const selectedLabels = options.filter((o) => selectedValues.includes(o.value));

  return (
    <div
      ref={containerRef}
      className={cn('relative flex flex-col gap-1.5', width ? '' : 'w-full', className)}
      style={{ width: width || undefined }}
    >
      {label && (
        <label htmlFor={autoId} className="text-[13px] font-medium text-[var(--cf-fg)]">
          {label}
        </label>
      )}

      <button
        id={autoId}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
        className="flex min-h-10 w-full items-center justify-between gap-2 border border-[var(--cf-input)] bg-[var(--cf-surface)] px-3 py-1.5 text-left text-sm text-[var(--cf-fg)] transition-colors hover:border-[var(--cf-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
        style={{ borderRadius: resolveRadius(shape, customRadius) }}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1.5 truncate">
          {selectedLabels.length === 0 ? (
            <span className="text-[var(--cf-muted-fg)]/80">{placeholder}</span>
          ) : multiple ? (
            selectedLabels.map((item) => (
              <span
                key={item.value}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--cf-secondary)] px-2 py-0.5 text-xs font-medium text-[var(--cf-secondary-fg)]"
              >
                {item.label}
                <X
                  className="h-3 w-3 opacity-70 hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    commit(item.value);
                  }}
                />
              </span>
            ))
          ) : (
            <span className="truncate">{selectedLabels[0].label}</span>
          )}
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-[var(--cf-muted-fg)] transition-transform duration-200',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduced ? false : { opacity: 0, y: placement === 'top' ? 6 : -6, scale: 0.98 }}
            animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: placement === 'top' ? 4 : -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'absolute left-0 right-0 z-50 border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] p-1.5 text-[var(--cf-popover-fg)]',
              placement === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
            )}
            style={{
              borderRadius: resolveRadius(shape, customRadius),
              boxShadow: 'var(--cf-shadow-medium)',
            }}
          >
            {searchable && (
              <div className="mb-1.5 flex items-center gap-2 border-b border-[var(--cf-border)] px-2 pb-1.5">
                <Search className="h-3.5 w-3.5 text-[var(--cf-muted-fg)]" aria-hidden="true" />
                <input
                  type="text"
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder="Search options…"
                  className="w-full bg-transparent text-xs text-[var(--cf-fg)] placeholder:text-[var(--cf-muted-fg)] focus:outline-none"
                />
              </div>
            )}

            <ul
              id={listboxId}
              role="listbox"
              aria-multiselectable={multiple || undefined}
              className="flex flex-col overflow-y-auto"
              style={{ maxHeight: maxMenuHeight, gap: itemSpacing }}
            >
              {filtered.length === 0 ? (
                <li className="px-2.5 py-2 text-xs text-[var(--cf-muted-fg)]">No matching options</li>
              ) : (
                filtered.map((opt, idx) => {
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
                        'flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm transition-colors',
                        active && 'bg-[var(--cf-surface-muted)]',
                        selected && 'text-[var(--cf-accent)] font-medium',
                        opt.disabled && 'opacity-45 cursor-not-allowed',
                      )}
                    >
                      <div className="min-w-0">
                        <div className="truncate">{opt.label}</div>
                        {opt.description && (
                          <div className="truncate text-xs font-normal text-[var(--cf-muted-fg)]">
                            {opt.description}
                          </div>
                        )}
                      </div>
                      {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    </li>
                  );
                })
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

Select.displayName = 'Select';
