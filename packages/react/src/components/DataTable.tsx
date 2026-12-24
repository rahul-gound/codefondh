import * as React from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronRight,
  Columns3,
  Inbox,
} from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';

export interface DataTableColumn<T> {
  id: string;
  header: string;
  accessor?: keyof T | ((row: T) => React.ReactNode);
  sortValue?: (row: T) => string | number;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: number;
  minWidth?: number;
  hideable?: boolean;
  defaultHidden?: boolean;
  cell?: (row: T) => React.ReactNode;
}

export interface DataTableSort {
  columnId: string;
  direction: 'asc' | 'desc';
}

export interface DataTableProps<T extends { id: string }> {
  columns: DataTableColumn<T>[];
  data: T[];
  density?: 'comfortable' | 'normal' | 'compact';
  selectable?: boolean;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  sort?: DataTableSort | null;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  showColumnToggle?: boolean;
  resizable?: boolean;
  stickyHeader?: boolean;
  maxHeight?: number;
  bordered?: boolean;
  shape?: ShapePreset;
  customRadius?: number;
  headerSurface?: string;
  selectedRowBg?: string;
  hoverRowBg?: string;
  cellPaddingX?: number;
  loading?: boolean;
  error?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  renderExpandedRow?: (row: T) => React.ReactNode;
  pagination?: React.ReactNode;
  bulkActions?: React.ReactNode;
  caption?: string;
  className?: string;
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  density = 'normal',
  selectable = true,
  selectedIds,
  defaultSelectedIds = [],
  onSelectionChange,
  sort,
  defaultSort = null,
  onSortChange,
  showColumnToggle = true,
  resizable = false,
  stickyHeader = true,
  maxHeight = 460,
  bordered = true,
  shape = 'rounded',
  customRadius,
  headerSurface,
  selectedRowBg,
  hoverRowBg,
  cellPaddingX,
  loading = false,
  error,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your filters or add a new record.',
  renderExpandedRow,
  pagination,
  bulkActions,
  caption = 'Data table',
  className,
}: DataTableProps<T>) {
  const [innerSelected, setInnerSelected] = React.useState<string[]>(defaultSelectedIds);
  const [innerSort, setInnerSort] = React.useState<DataTableSort | null>(defaultSort);
  const [hiddenCols, setHiddenCols] = React.useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const c of columns) if (c.defaultHidden) init[c.id] = true;
    return init;
  });
  const [colMenuOpen, setColMenuOpen] = React.useState(false);
  const [colWidths, setColWidths] = React.useState<Record<string, number>>({});
  const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>({});
  const [hoveredRowId, setHoveredRowId] = React.useState<string | null>(null);
  const selectAllRef = React.useRef<HTMLInputElement>(null);
  const colMenuRef = React.useRef<HTMLDivElement>(null);

  const activeSelected = selectedIds !== undefined ? selectedIds : innerSelected;
  const activeSort = sort !== undefined ? sort : innerSort;

  const visibleColumns = React.useMemo(
    () => columns.filter((col) => !hiddenCols[col.id]),
    [columns, hiddenCols],
  );

  const sortedData = React.useMemo(() => {
    if (!activeSort) return data;
    const col = columns.find((c) => c.id === activeSort.columnId);
    if (!col) return data;
    const getter = col.sortValue
      ? col.sortValue
      : (row: T) => {
          if (typeof col.accessor === 'string') return String((row as any)[col.accessor] ?? '');
          return '';
        };
    return [...data].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (typeof av === 'number' && typeof bv === 'number') {
        return activeSort.direction === 'asc' ? av - bv : bv - av;
      }
      return activeSort.direction === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [activeSort, columns, data]);

  const allSelected = data.length > 0 && data.every((row) => activeSelected.includes(row.id));
  const someSelected = data.some((row) => activeSelected.includes(row.id)) && !allSelected;

  React.useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  React.useEffect(() => {
    if (!colMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (colMenuRef.current && !colMenuRef.current.contains(e.target as Node)) {
        setColMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [colMenuOpen]);

  const updateSelected = (next: string[]) => {
    if (selectedIds === undefined) setInnerSelected(next);
    onSelectionChange?.(next);
  };

  const toggleAll = () => {
    if (allSelected) {
      updateSelected(activeSelected.filter((id) => !data.some((r) => r.id === id)));
    } else {
      const merged = new Set([...activeSelected, ...data.map((r) => r.id)]);
      updateSelected(Array.from(merged));
    }
  };

  const toggleRow = (id: string) => {
    updateSelected(
      activeSelected.includes(id)
        ? activeSelected.filter((item) => item !== id)
        : [...activeSelected, id],
    );
  };

  const handleSort = (colId: string) => {
    let next: DataTableSort | null;
    if (!activeSort || activeSort.columnId !== colId) {
      next = { columnId: colId, direction: 'asc' };
    } else if (activeSort.direction === 'asc') {
      next = { columnId: colId, direction: 'desc' };
    } else {
      next = null;
    }
    if (sort === undefined) setInnerSort(next);
    onSortChange?.(next);
  };

  const startResize = (e: React.MouseEvent, colId: string, initialWidth: number) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const onMove = (ev: MouseEvent) => {
      const delta = ev.clientX - startX;
      setColWidths((prev) => ({ ...prev, [colId]: Math.max(80, initialWidth + delta) }));
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  };

  const rowPy = density === 'compact' ? 'py-2' : density === 'comfortable' ? 'py-4' : 'py-3';
  const defaultPx = density === 'compact' ? 12 : density === 'comfortable' ? 20 : 16;
  const px = cellPaddingX ?? defaultPx;
  const safeHeaderBg = sanitizeColor(headerSurface) ?? 'var(--cf-surface-muted)';
  const safeSelectedBg = sanitizeColor(selectedRowBg) ?? 'var(--cf-selected)';
  const safeHoverBg = sanitizeColor(hoverRowBg) ?? 'var(--cf-hover)';

  const renderCell = (col: DataTableColumn<T>, row: T) => {
    if (col.cell) return col.cell(row);
    if (typeof col.accessor === 'function') return col.accessor(row);
    if (typeof col.accessor === 'string') return String((row as any)[col.accessor] ?? '');
    return null;
  };

  const colSpanTotal = visibleColumns.length + (selectable ? 1 : 0) + (renderExpandedRow ? 1 : 0);

  return (
    <div
      className={cn(
        'flex w-full flex-col overflow-hidden bg-[var(--cf-surface)] text-[var(--cf-fg)]',
        bordered && 'border border-[var(--cf-border)]',
        className,
      )}
      style={{ borderRadius: resolveRadius(shape, customRadius) }}
    >
      {/* Top Toolbar */}
      {(showColumnToggle || (selectable && activeSelected.length > 0)) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cf-border)] px-4 py-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {selectable && activeSelected.length > 0 ? (
              <>
                <span className="font-medium text-[var(--cf-fg)] tabular-nums">
                  {activeSelected.length} selected
                </span>
                {bulkActions}
                <button
                  type="button"
                  onClick={() => updateSelected([])}
                  className="text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)] underline-offset-2 hover:underline cursor-pointer"
                >
                  Clear selection
                </button>
              </>
            ) : (
              <span className="text-[var(--cf-muted-fg)] tabular-nums">{data.length} rows</span>
            )}
          </div>

          {showColumnToggle && (
            <div ref={colMenuRef} className="relative">
              <button
                type="button"
                aria-expanded={colMenuOpen}
                onClick={() => setColMenuOpen((o) => !o)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] px-2.5 text-xs font-medium text-[var(--cf-fg)] hover:bg-[var(--cf-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer"
              >
                <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
                Columns
              </button>
              {colMenuOpen && (
                <div className="absolute right-0 top-full z-40 mt-1.5 min-w-[170px] rounded-xl border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] p-2 shadow-[var(--cf-shadow-medium)]">
                  {columns
                    .filter((c) => c.hideable !== false)
                    .map((col) => {
                      const visible = !hiddenCols[col.id];
                      return (
                        <label
                          key={col.id}
                          className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-[var(--cf-fg)] hover:bg-[var(--cf-hover)]"
                        >
                          <input
                            type="checkbox"
                            checked={visible}
                            onChange={() =>
                              setHiddenCols((prev) => ({ ...prev, [col.id]: visible }))
                            }
                            className="h-3.5 w-3.5 accent-[var(--cf-accent)]"
                          />
                          <span>{col.header}</span>
                        </label>
                      );
                    })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Scrollable Table Wrapper */}
      <div className="w-full overflow-auto" style={{ maxHeight }}>
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead
            className={cn(stickyHeader && 'sticky top-0 z-20')}
            style={{ backgroundColor: safeHeaderBg }}
          >
            <tr className="border-b border-[var(--cf-border)] text-[11.5px] font-semibold uppercase tracking-wider text-[var(--cf-muted-fg)]">
              {renderExpandedRow && <th scope="col" className="w-9 px-2 py-2.5" aria-label="Expand row" />}
              {selectable && (
                <th scope="col" className="w-10 py-2.5" style={{ paddingLeft: px, paddingRight: 4 }}>
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded accent-[var(--cf-accent)] cursor-pointer"
                  />
                </th>
              )}
              {visibleColumns.map((col) => {
                const isSorted = activeSort?.columnId === col.id;
                const width = colWidths[col.id] ?? col.width;
                const alignClass =
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                      ? 'text-center'
                      : 'text-left';

                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={
                      isSorted
                        ? activeSort.direction === 'asc'
                          ? 'ascending'
                          : 'descending'
                        : undefined
                    }
                    className={cn('relative select-none whitespace-nowrap py-2.5', alignClass)}
                    style={{
                      paddingLeft: px,
                      paddingRight: px,
                      width,
                      minWidth: col.minWidth ?? 96,
                    }}
                  >
                    {col.sortable !== false ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.id)}
                        className={cn(
                          'inline-flex items-center gap-1 hover:text-[var(--cf-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] rounded cursor-pointer',
                          col.align === 'right' && 'flex-row-reverse',
                        )}
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          activeSort.direction === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-[var(--cf-accent)]" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-[var(--cf-accent)]" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-45" />
                        )}
                      </button>
                    ) : (
                      <span>{col.header}</span>
                    )}

                    {resizable && (
                      <div
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={`Resize ${col.header} column`}
                        onMouseDown={(e) => startResize(e, col.id, width ?? 160)}
                        className="absolute right-0 top-1 bottom-1 w-1.5 cursor-col-resize rounded hover:bg-[var(--cf-accent)]/60"
                      />
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={`skeleton-${i}`} className="border-b border-[var(--cf-border)] last:border-b-0">
                  <td colSpan={colSpanTotal} className="px-4 py-3.5">
                    <div className="h-4 w-full rounded bg-[var(--cf-surface-muted)]" />
                  </td>
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={colSpanTotal} className="px-6 py-10 text-center">
                  <div role="alert" className="inline-flex flex-col items-center gap-2 text-sm text-[var(--cf-destructive)]">
                    <AlertCircle className="h-5 w-5" />
                    <span>{error}</span>
                  </div>
                </td>
              </tr>
            ) : sortedData.length === 0 ? (
              <tr>
                <td colSpan={colSpanTotal} className="px-6 py-12 text-center">
                  <div className="inline-flex flex-col items-center gap-1.5 text-[var(--cf-muted-fg)]">
                    <Inbox className="h-6 w-6 opacity-60" aria-hidden="true" />
                    <div className="text-sm font-medium text-[var(--cf-fg)]">{emptyTitle}</div>
                    <div className="text-xs">{emptyDescription}</div>
                  </div>
                </td>
              </tr>
            ) : (
              sortedData.map((row) => {
                const selected = activeSelected.includes(row.id);
                const hovered = hoveredRowId === row.id;
                const expanded = Boolean(expandedIds[row.id]);
                return (
                  <React.Fragment key={row.id}>
                    <tr
                      onMouseEnter={() => setHoveredRowId(row.id)}
                      onMouseLeave={() => setHoveredRowId(null)}
                      data-selected={selected || undefined}
                      className="border-b border-[var(--cf-border)] transition-colors duration-100 last:border-b-0"
                      style={{
                        backgroundColor: selected ? safeSelectedBg : hovered ? safeHoverBg : undefined,
                      }}
                    >
                      {renderExpandedRow && (
                        <td className={cn('px-2 text-center', rowPy)}>
                          <button
                            type="button"
                            aria-expanded={expanded}
                            aria-label={expanded ? 'Collapse row details' : 'Expand row details'}
                            onClick={() =>
                              setExpandedIds((prev) => ({ ...prev, [row.id]: !expanded }))
                            }
                            className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-[var(--cf-active)] cursor-pointer"
                          >
                            <ChevronRight
                              className={cn(
                                'h-3.5 w-3.5 text-[var(--cf-muted-fg)] transition-transform',
                                expanded && 'rotate-90',
                              )}
                            />
                          </button>
                        </td>
                      )}
                      {selectable && (
                        <td className={rowPy} style={{ paddingLeft: px, paddingRight: 4 }}>
                          <input
                            type="checkbox"
                            aria-label={`Select row ${row.id}`}
                            checked={selected}
                            onChange={() => toggleRow(row.id)}
                            className="h-4 w-4 rounded accent-[var(--cf-accent)] cursor-pointer"
                          />
                        </td>
                      )}
                      {visibleColumns.map((col) => {
                        const alignClass =
                          col.align === 'right'
                            ? 'text-right tabular-nums'
                            : col.align === 'center'
                              ? 'text-center'
                              : 'text-left';
                        return (
                          <td
                            key={col.id}
                            className={cn(
                              'whitespace-nowrap text-[13px] text-[var(--cf-fg)]',
                              rowPy,
                              alignClass,
                            )}
                            style={{ paddingLeft: px, paddingRight: px }}
                          >
                            {renderCell(col, row)}
                          </td>
                        );
                      })}
                    </tr>
                    {renderExpandedRow && expanded && (
                      <tr className="border-b border-[var(--cf-border)] bg-[var(--cf-surface-muted)]/40 last:border-b-0">
                        <td colSpan={colSpanTotal} className="px-6 py-4 text-xs">
                          {renderExpandedRow(row)}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="border-t border-[var(--cf-border)] px-4 py-3">{pagination}</div>
      )}
    </div>
  );
}

DataTable.displayName = 'DataTable';
