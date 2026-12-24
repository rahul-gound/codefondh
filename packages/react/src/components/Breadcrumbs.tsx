import * as React from 'react';
import { ChevronRight, MoreHorizontal, Slash } from 'lucide-react';
import { cn, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';

export interface BreadcrumbItem {
  id: string;
  label: string;
  href?: string;
  icon?: IconName;
  onClick?: () => void;
}

export interface BreadcrumbsProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  separator?: 'chevron' | 'slash' | 'dot' | 'arrow';
  maxItems?: number;
  iconSize?: number;
  spacing?: number;
  activeColor?: string;
  hoverColor?: string;
  onNavigate?: (item: BreadcrumbItem) => void;
}

export const Breadcrumbs = React.forwardRef<HTMLElement, BreadcrumbsProps>(
  (
    {
      className,
      items,
      separator = 'chevron',
      maxItems = 5,
      iconSize = 14,
      spacing = 8,
      activeColor,
      hoverColor,
      onNavigate,
      ...props
    },
    ref,
  ) => {
    const [menuOpen, setMenuOpen] = React.useState(false);
    const menuRef = React.useRef<HTMLLIElement>(null);

    React.useEffect(() => {
      if (!menuOpen) return;
      const onOutside = (e: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
          setMenuOpen(false);
        }
      };
      document.addEventListener('mousedown', onOutside);
      return () => document.removeEventListener('mousedown', onOutside);
    }, [menuOpen]);

    const shouldCollapse = maxItems >= 2 && items.length > maxItems;
    const leading = shouldCollapse ? [items[0]] : items;
    const hidden = shouldCollapse ? items.slice(1, items.length - Math.max(1, maxItems - 2)) : [];
    const trailing = shouldCollapse ? items.slice(items.length - Math.max(1, maxItems - 2)) : [];

    const safeActive = sanitizeColor(activeColor) ?? 'var(--cf-fg)';
    const safeHover = sanitizeColor(hoverColor);

    const renderSeparator = () => {
      switch (separator) {
        case 'slash':
          return <Slash className="h-3.5 w-3.5 -rotate-12 text-[var(--cf-muted-fg)]/60" aria-hidden="true" />;
        case 'dot':
          return <span className="h-1 w-1 rounded-full bg-[var(--cf-muted-fg)]/60" aria-hidden="true" />;
        case 'arrow':
          return <span className="text-xs text-[var(--cf-muted-fg)]/60" aria-hidden="true">→</span>;
        case 'chevron':
        default:
          return <ChevronRight className="h-3.5 w-3.5 text-[var(--cf-muted-fg)]/65" aria-hidden="true" />;
      }
    };

    const renderItem = (item: BreadcrumbItem, isCurrent: boolean) => {
      const IconComp = resolveIcon(item.icon);
      const inner = (
        <>
          {IconComp && (
            <IconComp className="shrink-0" style={{ width: iconSize, height: iconSize }} aria-hidden="true" />
          )}
          <span className="truncate max-w-[160px]">{item.label}</span>
        </>
      );

      if (isCurrent) {
        return (
          <span
            aria-current="page"
            className="inline-flex items-center gap-1.5 font-medium"
            style={{ color: safeActive }}
          >
            {inner}
          </span>
        );
      }

      if (item.href) {
        return (
          <a
            href={item.href}
            onClick={(e) => {
              if (item.onClick || onNavigate) {
                e.preventDefault();
                item.onClick?.();
                onNavigate?.(item);
              }
            }}
            className="inline-flex items-center gap-1.5 text-[var(--cf-muted-fg)] transition-colors hover:text-[var(--cf-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] rounded"
            style={safeHover ? ({ '--cf-bc-hover': safeHover } as React.CSSProperties) : undefined}
          >
            {inner}
          </a>
        );
      }

      return (
        <button
          type="button"
          onClick={() => {
            item.onClick?.();
            onNavigate?.(item);
          }}
          className="inline-flex items-center gap-1.5 text-[var(--cf-muted-fg)] transition-colors hover:text-[var(--cf-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] rounded cursor-pointer"
        >
          {inner}
        </button>
      );
    };

    return (
      <nav ref={ref} aria-label="Breadcrumb" className={cn('flex items-center', className)} {...props}>
        <ol className="flex flex-wrap items-center text-[13px]" style={{ gap: spacing }}>
          {leading.map((item, idx) => {
            const isLast = !shouldCollapse && idx === leading.length - 1;
            return (
              <li key={item.id} className="inline-flex items-center" style={{ gap: spacing }}>
                {renderItem(item, isLast)}
                {!isLast && renderSeparator()}
              </li>
            );
          })}

          {shouldCollapse && hidden.length > 0 && (
            <li ref={menuRef} className="relative inline-flex items-center" style={{ gap: spacing }}>
              <button
                type="button"
                aria-label="Show hidden breadcrumbs"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((o) => !o)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--cf-muted-fg)] hover:bg-[var(--cf-hover)] hover:text-[var(--cf-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer"
              >
                <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
              </button>
              {menuOpen && (
                <ul className="absolute left-0 top-full z-40 mt-1.5 min-w-[160px] rounded-xl border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] p-1 shadow-[var(--cf-shadow-medium)]">
                  {hidden.map((h) => (
                    <li key={h.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          h.onClick?.();
                          onNavigate?.(h);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-[var(--cf-fg)] hover:bg-[var(--cf-hover)] cursor-pointer"
                      >
                        {h.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {renderSeparator()}
            </li>
          )}

          {trailing.map((item, idx) => {
            const isLast = idx === trailing.length - 1;
            return (
              <li key={item.id} className="inline-flex items-center" style={{ gap: spacing }}>
                {renderItem(item, isLast)}
                {!isLast && renderSeparator()}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  },
);

Breadcrumbs.displayName = 'Breadcrumbs';
