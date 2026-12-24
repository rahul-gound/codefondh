import * as React from 'react';
import { ChevronDown, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon?: IconName;
  badge?: string | number;
  href?: string;
  disabled?: boolean;
  children?: SidebarNavItem[];
}

export interface SidebarNavGroup {
  id: string;
  label?: string;
  items: SidebarNavItem[];
}

export interface SidebarNavigationProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onSelect'> {
  groups: SidebarNavGroup[];
  activeId?: string;
  onSelect?: (item: SidebarNavItem) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  collapsible?: boolean;
  width?: number;
  collapsedWidth?: number;
  itemHeight?: number;
  itemShape?: ShapePreset;
  customRadius?: number;
  iconSize?: number;
  groupSpacing?: number;
  activeBg?: string;
  activeIndicator?: boolean;
  surface?: string;
  borderColor?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  ariaLabel?: string;
}

export const SidebarNavigation = React.forwardRef<HTMLElement, SidebarNavigationProps>(
  (
    {
      className,
      groups,
      activeId,
      onSelect,
      collapsed,
      defaultCollapsed = false,
      onCollapsedChange,
      collapsible = true,
      width = 248,
      collapsedWidth = 64,
      itemHeight = 36,
      itemShape = 'rounded',
      customRadius,
      iconSize = 16,
      groupSpacing = 20,
      activeBg,
      activeIndicator = true,
      surface,
      borderColor,
      header,
      footer,
      ariaLabel = 'Sidebar navigation',
      style,
      ...props
    },
    ref,
  ) => {
    const [innerCollapsed, setInnerCollapsed] = React.useState(defaultCollapsed);
    const [openSubmenus, setOpenSubmenus] = React.useState<Record<string, boolean>>({});
    const isCollapsed = collapsed !== undefined ? collapsed : innerCollapsed;

    const toggleCollapse = () => {
      const next = !isCollapsed;
      if (collapsed === undefined) setInnerCollapsed(next);
      onCollapsedChange?.(next);
    };

    const safeSurface = sanitizeColor(surface) ?? 'var(--cf-surface)';
    const safeBorder = sanitizeColor(borderColor) ?? 'var(--cf-border)';
    const safeActiveBg = sanitizeColor(activeBg) ?? 'var(--cf-accent-soft)';
    const itemRadius = resolveRadius(itemShape, customRadius);

    const renderItem = (item: SidebarNavItem, depth = 0) => {
      const IconComp = resolveIcon(item.icon);
      const isActive = item.id === activeId;
      const hasChildren = Boolean(item.children?.length);
      const submenuOpen = Boolean(openSubmenus[item.id]);

      const commonClass = cn(
        'group relative flex w-full items-center gap-2.5 px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer',
        item.disabled && 'opacity-45 pointer-events-none',
        isCollapsed ? 'justify-center px-0' : '',
        isActive
          ? 'text-[var(--cf-accent)]'
          : 'text-[var(--cf-muted-fg)] hover:bg-[var(--cf-hover)] hover:text-[var(--cf-fg)]',
      );

      const content = (
        <>
          {activeIndicator && isActive && !isCollapsed && (
            <span
              aria-hidden="true"
              className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-full bg-[var(--cf-accent)]"
            />
          )}
          {IconComp && (
            <IconComp
              className="shrink-0"
              style={{ width: iconSize, height: iconSize }}
              aria-hidden="true"
            />
          )}
          {!isCollapsed && (
            <>
              <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
              {item.badge !== undefined && (
                <span className="shrink-0 rounded-full bg-[var(--cf-surface-muted)] px-1.5 py-0.5 text-[10.5px] font-medium tabular-nums text-[var(--cf-fg)]">
                  {item.badge}
                </span>
              )}
              {hasChildren && (
                <ChevronDown
                  className={cn(
                    'h-3.5 w-3.5 shrink-0 opacity-65 transition-transform',
                    submenuOpen && 'rotate-180',
                  )}
                />
              )}
            </>
          )}
        </>
      );

      return (
        <li key={item.id} className="flex flex-col gap-0.5">
          {item.href && !hasChildren ? (
            <a
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              title={isCollapsed ? item.label : undefined}
              onClick={(e) => {
                if (onSelect) {
                  e.preventDefault();
                  onSelect(item);
                }
              }}
              className={commonClass}
              style={{
                height: itemHeight,
                borderRadius: itemRadius,
                paddingLeft: isCollapsed ? 0 : 10 + depth * 14,
                ...(isActive ? { backgroundColor: safeActiveBg } : {}),
              }}
            >
              {content}
            </a>
          ) : (
            <button
              type="button"
              aria-current={isActive ? 'page' : undefined}
              aria-expanded={hasChildren ? submenuOpen : undefined}
              title={isCollapsed ? item.label : undefined}
              disabled={item.disabled}
              onClick={() => {
                if (hasChildren && !isCollapsed) {
                  setOpenSubmenus((prev) => ({ ...prev, [item.id]: !submenuOpen }));
                } else {
                  onSelect?.(item);
                }
              }}
              className={commonClass}
              style={{
                height: itemHeight,
                borderRadius: itemRadius,
                paddingLeft: isCollapsed ? 0 : 10 + depth * 14,
                ...(isActive ? { backgroundColor: safeActiveBg } : {}),
              }}
            >
              {content}
            </button>
          )}

          {hasChildren && !isCollapsed && submenuOpen && (
            <ul className="flex flex-col gap-0.5 pt-0.5">
              {item.children!.map((child) => renderItem(child, depth + 1))}
            </ul>
          )}
        </li>
      );
    };

    return (
      <nav
        ref={ref}
        aria-label={ariaLabel}
        data-collapsed={isCollapsed || undefined}
        className={cn(
          'flex h-full shrink-0 flex-col border-r transition-[width] duration-200',
          className,
        )}
        style={{
          width: isCollapsed ? collapsedWidth : width,
          backgroundColor: safeSurface,
          borderColor: safeBorder,
          ...style,
        }}
        {...props}
      >
        {(header || collapsible) && (
          <div
            className={cn(
              'flex shrink-0 items-center border-b px-3 py-3',
              isCollapsed ? 'justify-center' : 'justify-between gap-2',
            )}
            style={{ borderColor: safeBorder }}
          >
            {!isCollapsed && <div className="min-w-0 flex-1">{header}</div>}
            {collapsible && (
              <button
                type="button"
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                onClick={toggleCollapse}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--cf-muted-fg)] transition-colors hover:bg-[var(--cf-hover)] hover:text-[var(--cf-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer"
              >
                {isCollapsed ? (
                  <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        )}

        <div className="flex flex-1 flex-col overflow-y-auto px-2.5 py-3" style={{ gap: groupSpacing }}>
          {groups.map((group) => (
            <div key={group.id} className="flex flex-col gap-1">
              {group.label && !isCollapsed && (
                <div className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--cf-muted-fg)]">
                  {group.label}
                </div>
              )}
              <ul className="flex flex-col gap-0.5">{group.items.map((item) => renderItem(item))}</ul>
            </div>
          ))}
        </div>

        {footer && (
          <div
            className={cn('shrink-0 border-t p-3', isCollapsed && 'flex justify-center')}
            style={{ borderColor: safeBorder }}
          >
            {footer}
          </div>
        )}
      </nav>
    );
  },
);

SidebarNavigation.displayName = 'SidebarNavigation';
