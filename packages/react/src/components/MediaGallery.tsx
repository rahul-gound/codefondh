import * as React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Grid3x3,
  Image as ImageIcon,
  List,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor, sanitizeUrl } from '../utilities/cn';

export interface MediaGalleryItem {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  meta?: string;
}

export interface MediaGalleryProps {
  items: MediaGalleryItem[];
  onItemsChange?: (items: MediaGalleryItem[]) => void;
  layout?: 'grid' | 'list';
  columns?: 2 | 3 | 4;
  aspectRatio?: 'square' | '4/3' | '16/9';
  gap?: number;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  primaryId?: string;
  onPrimaryChange?: (id: string) => void;
  onRemove?: (id: string) => void;
  allowReorder?: boolean;
  loading?: boolean;
  emptyText?: string;
  shape?: ShapePreset;
  customRadius?: number;
  selectedBorderColor?: string;
  uploadSlot?: React.ReactNode;
  className?: string;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  items,
  onItemsChange,
  layout = 'grid',
  columns = 3,
  aspectRatio = 'square',
  gap = 12,
  selectedIds,
  defaultSelectedIds = [],
  onSelectionChange,
  primaryId,
  onPrimaryChange,
  onRemove,
  allowReorder = true,
  loading = false,
  emptyText = 'No media assets added yet.',
  shape = 'rounded',
  customRadius,
  selectedBorderColor,
  uploadSlot,
  className,
}) => {
  const [innerLayout, setInnerLayout] = React.useState<'grid' | 'list'>(layout);
  const [innerSelected, setInnerSelected] = React.useState<string[]>(defaultSelectedIds);
  const [innerPrimary, setInnerPrimary] = React.useState<string | undefined>(primaryId ?? items[0]?.id);
  const [previewItem, setPreviewItem] = React.useState<MediaGalleryItem | null>(null);

  React.useEffect(() => {
    setInnerLayout(layout);
  }, [layout]);

  const activeSelected = selectedIds !== undefined ? selectedIds : innerSelected;
  const activePrimary = primaryId !== undefined ? primaryId : innerPrimary;
  const radius = resolveRadius(shape, customRadius);
  const safeBorder = sanitizeColor(selectedBorderColor) ?? 'var(--cf-accent)';

  const aspectClass =
    aspectRatio === '16/9' ? 'aspect-video' : aspectRatio === '4/3' ? 'aspect-[4/3]' : 'aspect-square';

  const gridColsClass =
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : columns === 4
        ? 'grid-cols-2 sm:grid-cols-4'
        : 'grid-cols-2 sm:grid-cols-3';

  const toggleSelect = (id: string) => {
    const next = activeSelected.includes(id)
      ? activeSelected.filter((x) => x !== id)
      : [...activeSelected, id];
    if (selectedIds === undefined) setInnerSelected(next);
    onSelectionChange?.(next);
  };

  const setPrimary = (id: string) => {
    if (primaryId === undefined) setInnerPrimary(id);
    onPrimaryChange?.(id);
  };

  const moveItem = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onItemsChange?.(next);
  };

  return (
    <div className={cn('flex w-full flex-col gap-3', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[var(--cf-muted-fg)] tabular-nums">
          {items.length} {items.length === 1 ? 'asset' : 'assets'}
          {activeSelected.length > 0 && ` · ${activeSelected.length} selected`}
        </span>
        <div className="inline-flex items-center rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] p-0.5">
          <button
            type="button"
            aria-label="Grid view"
            aria-pressed={innerLayout === 'grid'}
            onClick={() => setInnerLayout('grid')}
            className={cn(
              'inline-flex h-6.5 w-6.5 items-center justify-center rounded-md cursor-pointer',
              innerLayout === 'grid'
                ? 'bg-[var(--cf-surface-muted)] text-[var(--cf-fg)]'
                : 'text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)]',
            )}
          >
            <Grid3x3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="List view"
            aria-pressed={innerLayout === 'list'}
            onClick={() => setInnerLayout('list')}
            className={cn(
              'inline-flex h-6.5 w-6.5 items-center justify-center rounded-md cursor-pointer',
              innerLayout === 'list'
                ? 'bg-[var(--cf-surface-muted)] text-[var(--cf-fg)]'
                : 'text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)]',
            )}
          >
            <List className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {uploadSlot}

      {loading ? (
        <div role="status" aria-label="Loading media gallery" className={cn('grid', gridColsClass)} style={{ gap }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className={cn('bg-[var(--cf-surface-muted)]', aspectClass)} style={{ borderRadius: radius }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--cf-border)] py-10 text-xs text-[var(--cf-muted-fg)]">
          <ImageIcon className="h-6 w-6 opacity-50" aria-hidden="true" />
          <span>{emptyText}</span>
        </div>
      ) : innerLayout === 'list' ? (
        <ul className="flex flex-col" style={{ gap: Math.max(6, gap - 4) }}>
          {items.map((item, idx) => {
            const safeSrc = sanitizeUrl(item.src);
            const selected = activeSelected.includes(item.id);
            const isPrimary = activePrimary === item.id;
            return (
              <li
                key={item.id}
                className="flex items-center gap-3 border bg-[var(--cf-surface)] p-2.5 text-xs"
                style={{
                  borderRadius: radius,
                  borderColor: selected ? safeBorder : 'var(--cf-border)',
                }}
              >
                <button
                  type="button"
                  aria-label={`Select ${item.alt}`}
                  aria-pressed={selected}
                  onClick={() => toggleSelect(item.id)}
                  className={cn(
                    'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border cursor-pointer',
                    selected
                      ? 'border-[var(--cf-accent)] bg-[var(--cf-accent)] text-white'
                      : 'border-[var(--cf-border-strong)] bg-[var(--cf-bg)]',
                  )}
                >
                  {selected && <Check className="h-3 w-3" />}
                </button>
                {safeSrc ? (
                  <img
                    src={safeSrc}
                    alt={item.alt}
                    className="h-12 w-12 shrink-0 object-cover border border-[var(--cf-border)]"
                    style={{ borderRadius: radius }}
                  />
                ) : (
                  <div className="h-12 w-12 shrink-0 rounded bg-[var(--cf-surface-muted)]" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium text-[var(--cf-fg)]">{item.caption ?? item.alt}</span>
                    {isPrimary && (
                      <span className="rounded-full bg-[var(--cf-accent-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--cf-accent)]">
                        Primary
                      </span>
                    )}
                  </div>
                  {item.meta && <div className="text-[11px] text-[var(--cf-muted-fg)]">{item.meta}</div>}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Set ${item.alt} as primary`}
                    onClick={() => setPrimary(item.id)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--cf-hover)] text-[var(--cf-muted-fg)] cursor-pointer"
                  >
                    <Star className={cn('h-3.5 w-3.5', isPrimary && 'fill-amber-400 text-amber-500')} />
                  </button>
                  {allowReorder && (
                    <>
                      <button
                        type="button"
                        aria-label={`Move ${item.alt} earlier`}
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, -1)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--cf-hover)] text-[var(--cf-muted-fg)] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${item.alt} later`}
                        disabled={idx === items.length - 1}
                        onClick={() => moveItem(idx, 1)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--cf-hover)] text-[var(--cf-muted-fg)] disabled:opacity-35 cursor-pointer"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    aria-label={`Preview ${item.alt}`}
                    onClick={() => setPreviewItem(item)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--cf-hover)] text-[var(--cf-muted-fg)] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  {onRemove && (
                    <button
                      type="button"
                      aria-label={`Remove ${item.alt}`}
                      onClick={() => onRemove(item.id)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-[var(--cf-destructive-soft)] text-[var(--cf-muted-fg)] hover:text-[var(--cf-destructive)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={cn('grid', gridColsClass)} style={{ gap }}>
          {items.map((item, idx) => {
            const safeSrc = sanitizeUrl(item.src);
            const selected = activeSelected.includes(item.id);
            const isPrimary = activePrimary === item.id;
            return (
              <div
                key={item.id}
                className="group relative flex flex-col overflow-hidden border-2 bg-[var(--cf-surface)] transition-colors"
                style={{
                  borderRadius: radius,
                  borderColor: selected ? safeBorder : 'var(--cf-border)',
                }}
              >
                <div className={cn('relative w-full overflow-hidden bg-[var(--cf-surface-muted)]', aspectClass)}>
                  {safeSrc ? (
                    <img src={safeSrc} alt={item.alt} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[var(--cf-muted-fg)]">
                      <ImageIcon className="h-6 w-6 opacity-40" />
                    </div>
                  )}

                  <div className="absolute left-2 top-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Select ${item.alt}`}
                      aria-pressed={selected}
                      onClick={() => toggleSelect(item.id)}
                      className={cn(
                        'inline-flex h-5 w-5 items-center justify-center rounded border backdrop-blur-sm cursor-pointer',
                        selected
                          ? 'border-[var(--cf-accent)] bg-[var(--cf-accent)] text-white'
                          : 'border-white/60 bg-black/35 text-transparent',
                      )}
                    >
                      <Check className="h-3 w-3" />
                    </button>
                    {isPrimary && (
                      <span className="rounded-full bg-[var(--cf-accent)] px-2 py-0.5 text-[10px] font-semibold text-white">
                        Main
                      </span>
                    )}
                  </div>

                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Set ${item.alt} as primary`}
                        onClick={() => setPrimary(item.id)}
                        className="inline-flex h-6 w-6 items-center justify-center rounded bg-black/45 text-white hover:bg-black/65 cursor-pointer"
                      >
                        <Star className={cn('h-3 w-3', isPrimary && 'fill-amber-400 text-amber-400')} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Preview ${item.alt}`}
                        onClick={() => setPreviewItem(item)}
                        className="inline-flex h-6 w-6 items-center justify-center rounded bg-black/45 text-white hover:bg-black/65 cursor-pointer"
                      >
                        <Eye className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      {allowReorder && (
                        <>
                          <button
                            type="button"
                            aria-label={`Move ${item.alt} left`}
                            disabled={idx === 0}
                            onClick={() => moveItem(idx, -1)}
                            className="inline-flex h-6 w-6 items-center justify-center rounded bg-black/45 text-white disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowLeft className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${item.alt} right`}
                            disabled={idx === items.length - 1}
                            onClick={() => moveItem(idx, 1)}
                            className="inline-flex h-6 w-6 items-center justify-center rounded bg-black/45 text-white disabled:opacity-35 cursor-pointer"
                          >
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </>
                      )}
                      {onRemove && (
                        <button
                          type="button"
                          aria-label={`Remove ${item.alt}`}
                          onClick={() => onRemove(item.id)}
                          className="inline-flex h-6 w-6 items-center justify-center rounded bg-black/45 text-white hover:bg-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {(item.caption || item.meta) && (
                  <div className="flex flex-col gap-0.5 px-2.5 py-2 text-xs">
                    {item.caption && <span className="truncate font-medium text-[var(--cf-fg)]">{item.caption}</span>}
                    {item.meta && <span className="truncate text-[10.5px] text-[var(--cf-muted-fg)]">{item.meta}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="relative max-h-[85vh] max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[var(--cf-surface)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setPreviewItem(null)}
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={sanitizeUrl(previewItem.src)}
              alt={previewItem.alt}
              className="max-h-[75vh] w-full object-contain"
            />
            {(previewItem.caption || previewItem.meta) && (
              <div className="flex items-center justify-between gap-4 border-t border-[var(--cf-border)] px-4 py-3 text-xs">
                <span className="font-medium text-[var(--cf-fg)]">{previewItem.caption ?? previewItem.alt}</span>
                {previewItem.meta && <span className="text-[var(--cf-muted-fg)]">{previewItem.meta}</span>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

MediaGallery.displayName = 'MediaGallery';
