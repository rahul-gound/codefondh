import * as React from 'react';
import * as DropdownPrimitive from '@radix-ui/react-dropdown-menu';
import { ChevronRight } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';

export interface DropdownMenuItemDef {
  id: string;
  label: string;
  icon?: IconName;
  shortcut?: string;
  destructive?: boolean;
  disabled?: boolean;
  separatorBefore?: boolean;
  onSelect?: () => void;
  children?: DropdownMenuItemDef[];
}

export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: DropdownMenuItemDef[];
  align?: 'start' | 'center' | 'end';
  width?: number;
  itemGap?: number;
  shape?: ShapePreset;
  customRadius?: number;
}

const renderItems = (items: DropdownMenuItemDef[]) =>
  items.map((item) => {
    const IconComp = item.icon ? resolveIcon(item.icon) : null;

    if (item.children && item.children.length > 0) {
      return (
        <React.Fragment key={item.id}>
          {item.separatorBefore && (
            <DropdownPrimitive.Separator className="my-1 h-px bg-[var(--cf-border)]" />
          )}
          <DropdownPrimitive.Sub>
            <DropdownPrimitive.SubTrigger className="flex cursor-pointer select-none items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm text-[var(--cf-fg)] outline-none transition-colors focus:bg-[var(--cf-surface-muted)]">
              <span className="flex items-center gap-2">
                {IconComp && <IconComp className="h-4 w-4 text-[var(--cf-muted-fg)]" aria-hidden="true" />}
                {item.label}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--cf-muted-fg)]" aria-hidden="true" />
            </DropdownPrimitive.SubTrigger>
            <DropdownPrimitive.Portal>
              <DropdownPrimitive.SubContent
                sideOffset={6}
                className="z-50 min-w-[180px] rounded-xl border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] p-1.5 text-[var(--cf-popover-fg)]"
                style={{ boxShadow: 'var(--cf-shadow-elevated)' }}
              >
                {renderItems(item.children)}
              </DropdownPrimitive.SubContent>
            </DropdownPrimitive.Portal>
          </DropdownPrimitive.Sub>
        </React.Fragment>
      );
    }

    return (
      <React.Fragment key={item.id}>
        {item.separatorBefore && (
          <DropdownPrimitive.Separator className="my-1 h-px bg-[var(--cf-border)]" />
        )}
        <DropdownPrimitive.Item
          disabled={item.disabled}
          onSelect={item.onSelect}
          className={cn(
            'flex cursor-pointer select-none items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm outline-none transition-colors focus:bg-[var(--cf-surface-muted)] data-[disabled]:pointer-events-none data-[disabled]:opacity-45',
            item.destructive && 'text-[var(--cf-destructive)] focus:bg-[var(--cf-destructive)]/10',
          )}
        >
          <span className="flex items-center gap-2">
            {IconComp && (
              <IconComp
                className={cn('h-4 w-4', item.destructive ? 'text-[var(--cf-destructive)]' : 'text-[var(--cf-muted-fg)]')}
                aria-hidden="true"
              />
            )}
            {item.label}
          </span>
          {item.shortcut && (
            <span className="font-mono text-[11px] text-[var(--cf-muted-fg)]">{item.shortcut}</span>
          )}
        </DropdownPrimitive.Item>
      </React.Fragment>
    );
  });

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  items,
  align = 'start',
  width = 220,
  itemGap = 2,
  shape = 'rounded',
  customRadius,
}) => {
  return (
    <DropdownPrimitive.Root>
      <DropdownPrimitive.Trigger asChild>{trigger}</DropdownPrimitive.Trigger>
      <DropdownPrimitive.Portal>
        <DropdownPrimitive.Content
          align={align}
          sideOffset={8}
          className="z-50 flex flex-col border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] p-1.5 text-[var(--cf-popover-fg)]"
          style={{
            width,
            gap: itemGap,
            borderRadius: resolveRadius(shape, customRadius),
            boxShadow: 'var(--cf-shadow-elevated)',
          }}
        >
          {renderItems(items)}
        </DropdownPrimitive.Content>
      </DropdownPrimitive.Portal>
    </DropdownPrimitive.Root>
  );
};

DropdownMenu.displayName = 'DropdownMenu';
