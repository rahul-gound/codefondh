import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { Clock, Search } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  group?: string;
  icon?: IconName;
  shortcut?: string;
  keywords?: string[];
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  items: CommandItem[];
  recentIds?: string[];
  onSelectItem?: (item: CommandItem) => void;
  placeholder?: string;
  emptyText?: string;
  shortcutHint?: string;
  width?: number;
  itemHeight?: number;
  groupSpacing?: number;
  activeColor?: string;
  surface?: string;
  borderColor?: string;
  shape?: ShapePreset;
  customRadius?: number;
  inlinePreview?: boolean;
  className?: string;
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-[var(--cf-accent-soft)] px-0.5 text-[var(--cf-accent)] font-semibold">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  items,
  recentIds = [],
  onSelectItem,
  placeholder = 'Search commands…',
  emptyText = 'No matching commands found.',
  shortcutHint = '⌘K',
  width = 560,
  itemHeight = 40,
  groupSpacing = 12,
  activeColor,
  surface,
  borderColor,
  shape = 'squircle',
  customRadius,
  inlinePreview = false,
  className,
}) => {
  const reduced = useReducedMotion();
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const listId = React.useId();

  const isOpen = open !== undefined ? open : innerOpen;
  const setOpen = (next: boolean) => {
    if (open === undefined) setInnerOpen(next);
    onOpenChange?.(next);
    if (!next) {
      setQuery('');
      setActiveIndex(0);
    }
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.group?.toLowerCase().includes(q) ||
        item.keywords?.some((k) => k.toLowerCase().includes(q)),
    );
  }, [items, query]);

  const sections = React.useMemo(() => {
    const result: { label: string; isRecent?: boolean; entries: CommandItem[] }[] = [];
    if (!query.trim() && recentIds.length > 0) {
      const recents = recentIds
        .map((id) => items.find((i) => i.id === id))
        .filter(Boolean) as CommandItem[];
      if (recents.length > 0) {
        result.push({ label: 'Recent', isRecent: true, entries: recents });
      }
    }
    const groups = new Map<string, CommandItem[]>();
    for (const item of filtered) {
      const g = item.group ?? 'Commands';
      const list = groups.get(g) ?? [];
      list.push(item);
      groups.set(g, list);
    }
    for (const [label, entries] of groups.entries()) {
      result.push({ label, entries });
    }
    return result;
  }, [filtered, items, query, recentIds]);

  const flatItems = React.useMemo(
    () => sections.flatMap((s) => s.entries),
    [sections],
  );

  const activate = (item: CommandItem) => {
    if (item.disabled) return;
    item.onSelect?.();
    onSelectItem?.(item);
    if (!inlinePreview) setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (flatItems.length === 0 ? 0 : (i + 1) % flatItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) =>
        flatItems.length === 0 ? 0 : (i - 1 + flatItems.length) % flatItems.length,
      );
    } else if (e.key === 'Enter' && flatItems[activeIndex]) {
      e.preventDefault();
      activate(flatItems[activeIndex]);
    }
  };

  const safeSurface = sanitizeColor(surface) ?? 'var(--cf-popover)';
  const safeBorder = sanitizeColor(borderColor) ?? 'var(--cf-border-strong)';
  const safeActive = sanitizeColor(activeColor) ?? 'var(--cf-selected)';
  const radius = resolveRadius(shape, customRadius);

  let cursor = -1;

  const panelContent = (
    <div
      className={cn(
        'flex w-full flex-col overflow-hidden border text-[var(--cf-fg)] shadow-[var(--cf-shadow-elevated)]',
        className,
      )}
      style={{
        maxWidth: width,
        borderRadius: radius,
        backgroundColor: safeSurface,
        borderColor: safeBorder,
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="flex items-center gap-2.5 border-b border-[var(--cf-border)] px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-[var(--cf-muted-fg)]" aria-hidden="true" />
        <input
          type="text"
          autoFocus={!inlinePreview}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          placeholder={placeholder}
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-label={placeholder}
          className="w-full bg-transparent text-sm text-[var(--cf-fg)] placeholder:text-[var(--cf-muted-fg)] focus:outline-none"
        />
        {shortcutHint && (
          <kbd className="hidden shrink-0 rounded-md border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--cf-muted-fg)] sm:inline-block">
            {shortcutHint}
          </kbd>
        )}
      </div>

      <div
        id={listId}
        role="listbox"
        aria-label="Available commands"
        className="flex max-h-[340px] flex-col overflow-y-auto p-2"
        style={{ gap: groupSpacing }}
      >
        {flatItems.length === 0 ? (
          <div className="py-10 text-center text-xs text-[var(--cf-muted-fg)]">{emptyText}</div>
        ) : (
          sections.map((section) => (
            <div key={section.label} className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--cf-muted-fg)]">
                {section.isRecent && <Clock className="h-3 w-3" aria-hidden="true" />}
                <span>{section.label}</span>
              </div>
              {section.entries.map((item) => {
                cursor += 1;
                const idx = cursor;
                const active = idx === activeIndex;
                const IconComp = resolveIcon(item.icon);
                return (
                  <button
                    key={`${section.label}:${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    disabled={item.disabled}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => activate(item)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-lg px-2.5 text-left text-xs transition-colors disabled:opacity-45 cursor-pointer',
                      active ? 'text-[var(--cf-accent)]' : 'text-[var(--cf-fg)] hover:bg-[var(--cf-hover)]',
                    )}
                    style={{
                      minHeight: itemHeight,
                      ...(active ? { backgroundColor: safeActive } : {}),
                    }}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {IconComp && (
                        <IconComp className="h-4 w-4 shrink-0 opacity-75" aria-hidden="true" />
                      )}
                      <div className="min-w-0">
                        <div className="truncate font-medium text-[13px]">
                          {highlightMatch(item.label, query)}
                        </div>
                        {item.description && (
                          <div className="truncate text-[11px] text-[var(--cf-muted-fg)]">
                            {highlightMatch(item.description, query)}
                          </div>
                        )}
                      </div>
                    </div>
                    {item.shortcut && (
                      <kbd className="shrink-0 rounded border border-[var(--cf-border)] bg-[var(--cf-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--cf-muted-fg)]">
                        {item.shortcut}
                      </kbd>
                    )}
                  </button>
                );
              })}
            </div>
          ))
        )}
      </div>

      <div className="flex items-center justify-between border-t border-[var(--cf-border)] px-3.5 py-2 text-[10.5px] text-[var(--cf-muted-fg)]">
        <div className="flex items-center gap-3">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
        </div>
        {!inlinePreview && <span>Esc to close</span>}
      </div>
    </div>
  );

  if (inlinePreview) {
    return panelContent;
  }

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[18%] z-50 w-[calc(100vw-2rem)] -translate-x-1/2 outline-none"
          style={{ maxWidth: width }}
        >
          <DialogPrimitive.Title className="sr-only">Command Palette</DialogPrimitive.Title>
          <motion.div
            initial={reduced ? false : { opacity: 0, scale: 0.97, y: -6 }}
            animate={reduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            {panelContent}
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

CommandPalette.displayName = 'CommandPalette';
