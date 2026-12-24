import * as React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';

export interface PaginationProps extends React.HTMLAttributes<HTMLElement> {
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  totalItems: number;
  pageSize?: number;
  defaultPageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  siblingCount?: number;
  variant?: 'expanded' | 'compact';
  showFirstLast?: boolean;
  showTotal?: boolean;
  showPageSizeSelector?: boolean;
  disabled?: boolean;
  shape?: ShapePreset;
  customRadius?: number;
  buttonSize?: number;
  gap?: number;
  activeColor?: string;
  activeForeground?: string;
}

function getPageRange(current: number, totalPages: number, siblingCount: number): (number | 'ellipsis-left' | 'ellipsis-right')[] {
  const totalNumbers = siblingCount * 2 + 5;
  if (totalPages <= totalNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const leftSibling = Math.max(current - siblingCount, 1);
  const rightSibling = Math.min(current + siblingCount, totalPages);
  const showLeftEllipsis = leftSibling > 2;
  const showRightEllipsis = rightSibling < totalPages - 1;

  if (!showLeftEllipsis && showRightEllipsis) {
    const leftCount = 3 + siblingCount * 2;
    const range = Array.from({ length: leftCount }, (_, i) => i + 1);
    return [...range, 'ellipsis-right', totalPages];
  }
  if (showLeftEllipsis && !showRightEllipsis) {
    const rightCount = 3 + siblingCount * 2;
    const start = totalPages - rightCount + 1;
    const range = Array.from({ length: rightCount }, (_, i) => start + i);
    return [1, 'ellipsis-left', ...range];
  }
  const middle = Array.from({ length: rightSibling - leftSibling + 1 }, (_, i) => leftSibling + i);
  return [1, 'ellipsis-left', ...middle, 'ellipsis-right', totalPages];
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      className,
      page,
      defaultPage = 1,
      onPageChange,
      totalItems,
      pageSize,
      defaultPageSize = 10,
      onPageSizeChange,
      pageSizeOptions = [10, 20, 50, 100],
      siblingCount = 1,
      variant = 'expanded',
      showFirstLast = true,
      showTotal = true,
      showPageSizeSelector = true,
      disabled = false,
      shape = 'rounded',
      customRadius,
      buttonSize = 34,
      gap = 4,
      activeColor,
      activeForeground,
      ...props
    },
    ref,
  ) => {
    const [innerPageSize, setInnerPageSize] = React.useState(defaultPageSize);
    const currentPageSize = Math.max(1, pageSize ?? innerPageSize);
    const totalPages = Math.max(1, Math.ceil(Math.max(0, totalItems) / currentPageSize));

    const [innerPage, setInnerPage] = React.useState(defaultPage);
    const currentPage = Math.min(Math.max(1, page ?? innerPage), totalPages);

    const safeActiveBg = sanitizeColor(activeColor) ?? 'var(--cf-primary)';
    const safeActiveFg = sanitizeColor(activeForeground) ?? 'var(--cf-primary-fg)';
    const radiusStyle = resolveRadius(shape, customRadius);

    const goTo = (next: number) => {
      if (disabled) return;
      const clamped = Math.min(Math.max(1, next), totalPages);
      if (clamped === currentPage) return;
      if (page === undefined) setInnerPage(clamped);
      onPageChange?.(clamped);
    };

    const handlePageSizeChange = (nextSize: number) => {
      if (pageSize === undefined) setInnerPageSize(nextSize);
      onPageSizeChange?.(nextSize);
      if (page === undefined) setInnerPage(1);
      onPageChange?.(1);
    };

    const startItem = totalItems === 0 ? 0 : (currentPage - 1) * currentPageSize + 1;
    const endItem = Math.min(totalItems, currentPage * currentPageSize);
    const items = getPageRange(currentPage, totalPages, siblingCount);

    const btnBase =
      'inline-flex shrink-0 items-center justify-center border border-[var(--cf-border)] bg-[var(--cf-surface)] text-xs font-medium tabular-nums text-[var(--cf-fg)] transition-colors hover:bg-[var(--cf-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] disabled:pointer-events-none disabled:opacity-40 cursor-pointer';

    return (
      <nav
        ref={ref}
        aria-label="Pagination navigation"
        className={cn(
          'flex w-full flex-wrap items-center justify-between gap-3 text-xs text-[var(--cf-muted-fg)]',
          className,
        )}
        {...props}
      >
        <div className="flex flex-wrap items-center gap-3">
          {showTotal && (
            <span className="tabular-nums">
              Showing <strong className="font-medium text-[var(--cf-fg)]">{startItem}–{endItem}</strong> of{' '}
              <strong className="font-medium text-[var(--cf-fg)]">{totalItems}</strong>
            </span>
          )}
          {showPageSizeSelector && variant === 'expanded' && (
            <label className="inline-flex items-center gap-1.5">
              <span className="hidden sm:inline">Rows</span>
              <select
                aria-label="Items per page"
                value={currentPageSize}
                disabled={disabled}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="h-8 border border-[var(--cf-border)] bg-[var(--cf-surface)] px-2 text-xs font-medium text-[var(--cf-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] disabled:opacity-40 cursor-pointer"
                style={{ borderRadius: radiusStyle }}
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="flex items-center" style={{ gap }}>
          {showFirstLast && variant === 'expanded' && (
            <button
              type="button"
              aria-label="First page"
              disabled={disabled || currentPage <= 1}
              onClick={() => goTo(1)}
              className={cn(btnBase, 'hidden sm:inline-flex')}
              style={{ width: buttonSize, height: buttonSize, borderRadius: radiusStyle }}
            >
              <ChevronsLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            aria-label="Previous page"
            disabled={disabled || currentPage <= 1}
            onClick={() => goTo(currentPage - 1)}
            className={btnBase}
            style={{ width: buttonSize, height: buttonSize, borderRadius: radiusStyle }}
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {variant === 'compact' ? (
            <span className="px-2.5 text-xs font-medium tabular-nums text-[var(--cf-fg)]" aria-live="polite">
              {currentPage} / {totalPages}
            </span>
          ) : (
            <div className="flex items-center" style={{ gap }}>
              {items.map((entry) => {
                if (typeof entry === 'string') {
                  return (
                    <span
                      key={entry}
                      aria-hidden="true"
                      className="inline-flex select-none items-center justify-center text-[var(--cf-muted-fg)]"
                      style={{ width: Math.max(20, buttonSize - 10), height: buttonSize }}
                    >
                      …
                    </span>
                  );
                }
                const active = entry === currentPage;
                return (
                  <button
                    key={entry}
                    type="button"
                    aria-label={`Page ${entry}`}
                    aria-current={active ? 'page' : undefined}
                    disabled={disabled}
                    onClick={() => goTo(entry)}
                    className={cn(
                      btnBase,
                      active && 'border-transparent hover:opacity-92',
                    )}
                    style={{
                      minWidth: buttonSize,
                      height: buttonSize,
                      paddingLeft: 8,
                      paddingRight: 8,
                      borderRadius: radiusStyle,
                      ...(active
                        ? { backgroundColor: safeActiveBg, color: safeActiveFg }
                        : {}),
                    }}
                  >
                    {entry}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            aria-label="Next page"
            disabled={disabled || currentPage >= totalPages}
            onClick={() => goTo(currentPage + 1)}
            className={btnBase}
            style={{ width: buttonSize, height: buttonSize, borderRadius: radiusStyle }}
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {showFirstLast && variant === 'expanded' && (
            <button
              type="button"
              aria-label="Last page"
              disabled={disabled || currentPage >= totalPages}
              onClick={() => goTo(totalPages)}
              className={cn(btnBase, 'hidden sm:inline-flex')}
              style={{ width: buttonSize, height: buttonSize, borderRadius: radiusStyle }}
            >
              <ChevronsRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </nav>
    );
  },
);

Pagination.displayName = 'Pagination';
