import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface DateRangeValue {
  start: string | null; // YYYY-MM-DD in explicit timezone
  end: string | null;   // YYYY-MM-DD in explicit timezone
}

export interface DateRangePreset {
  id: string;
  label: string;
  getRange: (timeZone: string) => DateRangeValue;
}

export interface DateRangePickerProps {
  label?: string;
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onValueChange?: (range: DateRangeValue) => void;
  compareValue?: DateRangeValue;
  onCompareChange?: (range: DateRangeValue | null) => void;
  showComparison?: boolean;
  presets?: DateRangePreset[];
  presetLayout?: 'sidebar' | 'top';
  minDate?: string; // YYYY-MM-DD
  maxDate?: string; // YYYY-MM-DD
  disabledDates?: string[];
  weekStartsOn?: 0 | 1; // 0 = Sunday, 1 = Monday
  locale?: string;
  timeZone?: string; // Explicit IANA timezone, defaults to 'UTC' so behavior is never silently local
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  shape?: ShapePreset;
  customRadius?: number;
  selectedColor?: string;
  rangeHighlight?: string;
  calendarSurface?: string;
  className?: string;
}

function getTodayInTimeZone(timeZone: string): string {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return fmt.format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function parseIsoDate(iso: string): { year: number; month: number; day: number } {
  const [y, m, d] = iso.split('-').map(Number);
  return { year: y || 2026, month: (m || 1) - 1, day: d || 1 };
}

function formatIsoDate(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function addDaysIso(iso: string, delta: number): string {
  const { year, month, day } = parseIsoDate(iso);
  const dt = new Date(Date.UTC(year, month, day + delta));
  return formatIsoDate(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
}

function formatDisplayDate(iso: string, locale: string, timeZone: string): string {
  const { year, month, day } = parseIsoDate(iso);
  const dt = new Date(Date.UTC(year, month, day, 12, 0, 0));
  try {
    return new Intl.DateTimeFormat(locale, {
      timeZone,
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(dt);
  } catch {
    return iso;
  }
}

export const DEFAULT_DATE_RANGE_PRESETS: DateRangePreset[] = [
  {
    id: 'today',
    label: 'Today',
    getRange: (tz) => {
      const today = getTodayInTimeZone(tz);
      return { start: today, end: today };
    },
  },
  {
    id: 'last-7',
    label: 'Last 7 days',
    getRange: (tz) => {
      const end = getTodayInTimeZone(tz);
      return { start: addDaysIso(end, -6), end };
    },
  },
  {
    id: 'last-30',
    label: 'Last 30 days',
    getRange: (tz) => {
      const end = getTodayInTimeZone(tz);
      return { start: addDaysIso(end, -29), end };
    },
  },
  {
    id: 'last-90',
    label: 'Last 90 days',
    getRange: (tz) => {
      const end = getTodayInTimeZone(tz);
      return { start: addDaysIso(end, -89), end };
    },
  },
];

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  label,
  value,
  defaultValue = { start: null, end: null },
  onValueChange,
  compareValue,
  onCompareChange,
  showComparison = false,
  presets = DEFAULT_DATE_RANGE_PRESETS,
  presetLayout = 'sidebar',
  minDate,
  maxDate,
  disabledDates = [],
  weekStartsOn = 1,
  locale = 'en-US',
  timeZone = 'UTC',
  placeholder = 'Select date range',
  clearable = true,
  disabled = false,
  shape = 'rounded',
  customRadius,
  selectedColor,
  rangeHighlight,
  calendarSurface,
  className,
}) => {
  const autoId = React.useId();
  const reduced = useReducedMotion();
  const containerRef = React.useRef<HTMLDivElement>(null);

  const [open, setOpen] = React.useState(false);
  const [innerValue, setInnerValue] = React.useState<DateRangeValue>(defaultValue);
  const [hoverIso, setHoverIso] = React.useState<string | null>(null);
  const [compareEnabled, setCompareEnabled] = React.useState(Boolean(compareValue?.start));

  const currentRange = value !== undefined ? value : innerValue;
  const initialCursor = parseIsoDate(currentRange.start ?? getTodayInTimeZone(timeZone));
  const [viewYear, setViewYear] = React.useState(initialCursor.year);
  const [viewMonth, setViewMonth] = React.useState(initialCursor.month);

  const disabledSet = React.useMemo(() => new Set(disabledDates), [disabledDates]);

  React.useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const commitRange = (next: DateRangeValue) => {
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
  };

  const isDateDisabled = (iso: string) => {
    if (disabledSet.has(iso)) return true;
    if (minDate && iso < minDate) return true;
    if (maxDate && iso > maxDate) return true;
    return false;
  };

  const handleDayClick = (iso: string) => {
    if (isDateDisabled(iso)) return;
    if (!currentRange.start || (currentRange.start && currentRange.end)) {
      commitRange({ start: iso, end: null });
    } else if (iso < currentRange.start) {
      commitRange({ start: iso, end: currentRange.start });
      setOpen(false);
    } else {
      commitRange({ start: currentRange.start, end: iso });
      setOpen(false);
    }
  };

  const moveMonth = (delta: number) => {
    const dt = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(dt.getUTCFullYear());
    setViewMonth(dt.getUTCMonth());
  };

  const weekdays = React.useMemo(() => {
    const names: string[] = [];
    const baseSunday = Date.UTC(2026, 0, 4, 12, 0, 0); // Sunday
    for (let i = 0; i < 7; i++) {
      const offset = (weekStartsOn + i) % 7;
      const dt = new Date(baseSunday + offset * 86400000);
      names.push(
        new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'narrow' }).format(dt),
      );
    }
    return names;
  }, [locale, weekStartsOn]);

  const calendarDays = React.useMemo(() => {
    const first = new Date(Date.UTC(viewYear, viewMonth, 1));
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const firstDow = first.getUTCDay();
    const leading = (firstDow - weekStartsOn + 7) % 7;
    const cells: (string | null)[] = Array.from({ length: leading }, () => null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(formatIsoDate(viewYear, viewMonth, d));
    }
    return cells;
  }, [viewMonth, viewYear, weekStartsOn]);

  const monthHeading = React.useMemo(() => {
    const dt = new Date(Date.UTC(viewYear, viewMonth, 15, 12, 0, 0));
    try {
      return new Intl.DateTimeFormat(locale, {
        timeZone: 'UTC',
        month: 'long',
        year: 'numeric',
      }).format(dt);
    } catch {
      return `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    }
  }, [locale, viewMonth, viewYear]);

  const safeSelected = sanitizeColor(selectedColor) ?? 'var(--cf-accent)';
  const safeHighlight = sanitizeColor(rangeHighlight) ?? 'var(--cf-accent-soft)';
  const safeSurface = sanitizeColor(calendarSurface) ?? 'var(--cf-popover)';
  const radius = resolveRadius(shape, customRadius);

  const displayLabel =
    currentRange.start && currentRange.end
      ? `${formatDisplayDate(currentRange.start, locale, timeZone)} – ${formatDisplayDate(currentRange.end, locale, timeZone)}`
      : currentRange.start
        ? `${formatDisplayDate(currentRange.start, locale, timeZone)} – …`
        : placeholder;

  const previewEnd = currentRange.end ?? (currentRange.start && hoverIso ? hoverIso : null);
  const rangeStart =
    currentRange.start && previewEnd && previewEnd < currentRange.start
      ? previewEnd
      : currentRange.start;
  const rangeEnd =
    currentRange.start && previewEnd && previewEnd < currentRange.start
      ? currentRange.start
      : previewEnd;

  return (
    <div ref={containerRef} className={cn('relative flex w-full max-w-sm flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={autoId} className="text-[13px] font-medium text-[var(--cf-fg)]">
          {label}
        </label>
      )}

      <div className="flex items-center gap-1.5">
        <button
          id={autoId}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((o) => !o)}
          className="flex h-10 w-full items-center justify-between gap-2 border border-[var(--cf-input)] bg-[var(--cf-surface)] px-3 text-left text-sm text-[var(--cf-fg)] transition-colors hover:border-[var(--cf-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
          style={{ borderRadius: radius }}
        >
          <span className="inline-flex min-w-0 items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-[var(--cf-muted-fg)]" aria-hidden="true" />
            <span className={cn('truncate', !currentRange.start && 'text-[var(--cf-muted-fg)]')}>
              {displayLabel}
            </span>
          </span>
          <span className="shrink-0 rounded bg-[var(--cf-surface-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--cf-muted-fg)]">
            {timeZone}
          </span>
        </button>

        {clearable && (currentRange.start || currentRange.end) && !disabled && (
          <button
            type="button"
            aria-label="Clear date range"
            onClick={() => commitRange({ start: null, end: null })}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] text-[var(--cf-muted-fg)] hover:bg-[var(--cf-hover)] hover:text-[var(--cf-fg)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={`Choose date range (${timeZone})`}
            initial={reduced ? false : { opacity: 0, y: -4, scale: 0.98 }}
            animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'absolute left-0 top-full z-50 mt-2 w-[min(92vw,420px)] overflow-hidden border border-[var(--cf-border-strong)] shadow-[var(--cf-shadow-elevated)]',
              presetLayout === 'sidebar' && presets.length > 0 ? 'flex flex-col sm:flex-row' : 'flex flex-col',
            )}
            style={{ backgroundColor: safeSurface, borderRadius: radius }}
          >
            {presets.length > 0 && (
              <div
                className={cn(
                  'flex gap-1 border-[var(--cf-border)] p-2.5',
                  presetLayout === 'sidebar'
                    ? 'flex-row flex-wrap border-b sm:w-36 sm:flex-col sm:border-b-0 sm:border-r'
                    : 'flex-row flex-wrap border-b',
                )}
              >
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      const next = preset.getRange(timeZone);
                      commitRange(next);
                      if (next.start) {
                        const c = parseIsoDate(next.start);
                        setViewYear(c.year);
                        setViewMonth(c.month);
                      }
                      setOpen(false);
                    }}
                    className="rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[var(--cf-fg)] transition-colors hover:bg-[var(--cf-hover)] cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-1 flex-col gap-3 p-3.5">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => moveMonth(-1)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--cf-border)] text-[var(--cf-fg)] hover:bg-[var(--cf-hover)] cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <div className="text-xs font-semibold text-[var(--cf-fg)]">{monthHeading}</div>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => moveMonth(1)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--cf-border)] text-[var(--cf-fg)] hover:bg-[var(--cf-hover)] cursor-pointer"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div role="grid" aria-label={monthHeading} className="grid grid-cols-7 gap-y-1 text-center">
                {weekdays.map((wd, idx) => (
                  <div
                    key={`${wd}-${idx}`}
                    aria-hidden="true"
                    className="pb-1 text-[10.5px] font-medium text-[var(--cf-muted-fg)]"
                  >
                    {wd}
                  </div>
                ))}

                {calendarDays.map((iso, idx) => {
                  if (!iso) return <div key={`empty-${idx}`} />;
                  const dayNum = Number(iso.slice(8, 10));
                  const isDisabled = isDateDisabled(iso);
                  const isStart = currentRange.start === iso;
                  const isEnd = currentRange.end === iso;
                  const inRange = Boolean(rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd);
                  return (
                    <button
                      key={iso}
                      type="button"
                      disabled={isDisabled}
                      aria-label={formatDisplayDate(iso, locale, timeZone)}
                      aria-pressed={isStart || isEnd}
                      onMouseEnter={() => setHoverIso(iso)}
                      onMouseLeave={() => setHoverIso(null)}
                      onClick={() => handleDayClick(iso)}
                      className={cn(
                        'flex h-8 w-full items-center justify-center text-xs tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer',
                        isDisabled && 'opacity-30 cursor-not-allowed',
                        (isStart || isEnd) && 'font-semibold text-white rounded-lg',
                        !isStart && !isEnd && !inRange && 'rounded-lg text-[var(--cf-fg)] hover:bg-[var(--cf-hover)]',
                      )}
                      style={{
                        backgroundColor:
                          isStart || isEnd
                            ? safeSelected
                            : inRange
                              ? safeHighlight
                              : undefined,
                        color: isStart || isEnd ? '#FFFFFF' : inRange ? 'var(--cf-accent)' : undefined,
                      }}
                    >
                      {dayNum}
                    </button>
                  );
                })}
              </div>

              {showComparison && (
                <label className="flex items-center justify-between border-t border-[var(--cf-border)] pt-2.5 text-xs text-[var(--cf-muted-fg)] cursor-pointer">
                  <span>Compare to previous period</span>
                  <input
                    type="checkbox"
                    checked={compareEnabled}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setCompareEnabled(next);
                      if (next && currentRange.start && currentRange.end) {
                        onCompareChange?.({
                          start: addDaysIso(currentRange.start, -7),
                          end: addDaysIso(currentRange.start, -1),
                        });
                      } else {
                        onCompareChange?.(null);
                      }
                    }}
                    className="h-3.5 w-3.5 accent-[var(--cf-accent)]"
                  />
                </label>
              )}

              <div className="flex items-center justify-between border-t border-[var(--cf-border)] pt-2 text-[10.5px] text-[var(--cf-muted-fg)]">
                <span>Timezone: {timeZone}</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="font-medium text-[var(--cf-accent)] hover:underline cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

DateRangePicker.displayName = 'DateRangePicker';
