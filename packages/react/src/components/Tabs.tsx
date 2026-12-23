import * as React from 'react';
import { motion } from 'motion/react';
import { cn, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface TabItem {
  value: string;
  label: string;
  content?: React.ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: 'underline' | 'pill' | 'boxed' | 'segmented';
  size?: 'sm' | 'md' | 'lg';
  indicatorColor?: string;
  spacing?: number;
  className?: string;
  showPanels?: boolean;
}

const sizeClasses = {
  sm: 'px-2.5 py-1.5 text-xs',
  md: 'px-3.5 py-2 text-sm',
  lg: 'px-4 py-2.5 text-[15px]',
};

export const Tabs: React.FC<TabsProps> = ({
  items,
  value,
  defaultValue,
  onValueChange,
  variant = 'segmented',
  size = 'md',
  indicatorColor,
  spacing = 4,
  className,
  showPanels = true,
}) => {
  const layoutGroupId = React.useId();
  const reduced = useReducedMotion();
  const [innerValue, setInnerValue] = React.useState(defaultValue ?? items[0]?.value ?? '');
  const active = value !== undefined ? value : innerValue;
  const activeItem = items.find((i) => i.value === active) ?? items[0];
  const safeIndicator = sanitizeColor(indicatorColor);

  const select = (next: string) => {
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const enabledItems = items.map((item, i) => ({ item, i })).filter((x) => !x.item.disabled);
    const pos = enabledItems.findIndex((x) => x.i === idx);
    if (pos === -1) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = enabledItems[(pos + 1) % enabledItems.length];
      select(next.item.value);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = enabledItems[(pos - 1 + enabledItems.length) % enabledItems.length];
      select(prev.item.value);
    }
  };

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        role="tablist"
        aria-orientation="horizontal"
        className={cn(
          'inline-flex w-fit max-w-full flex-wrap items-center',
          variant === 'underline' && 'border-b border-[var(--cf-border)]',
          variant === 'segmented' &&
            'rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] p-1',
          variant === 'boxed' && 'rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-1',
          variant === 'pill' && 'bg-transparent',
        )}
        style={{ gap: spacing }}
      >
        {items.map((item, idx) => {
          const isSelected = item.value === active;
          return (
            <button
              key={item.value}
              id={`${layoutGroupId}-tab-${item.value}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${layoutGroupId}-panel-${item.value}`}
              tabIndex={isSelected ? 0 : -1}
              disabled={item.disabled}
              onClick={() => select(item.value)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              className={cn(
                'relative inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] disabled:opacity-45 disabled:cursor-not-allowed',
                sizeClasses[size],
                variant === 'pill' && 'rounded-full',
                (variant === 'segmented' || variant === 'boxed') && 'rounded-lg',
                isSelected
                  ? variant === 'pill'
                    ? 'text-[var(--cf-primary-fg)]'
                    : 'text-[var(--cf-fg)]'
                  : 'text-[var(--cf-muted-fg)] hover:text-[var(--cf-fg)]',
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId={`cf-tab-indicator-${layoutGroupId}`}
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 460, damping: 34 }
                  }
                  aria-hidden="true"
                  className={cn(
                    variant === 'underline' && 'absolute bottom-[-1px] left-0 right-0 h-[2px] rounded-full',
                    variant === 'pill' && 'absolute inset-0 rounded-full',
                    variant === 'segmented' &&
                      'absolute inset-0 rounded-lg bg-[var(--cf-surface)] shadow-sm border border-[var(--cf-border)]',
                    variant === 'boxed' && 'absolute inset-0 rounded-lg bg-[var(--cf-surface-muted)]',
                  )}
                  style={
                    variant === 'underline'
                      ? { backgroundColor: safeIndicator ?? 'var(--cf-accent)' }
                      : variant === 'pill'
                        ? { backgroundColor: safeIndicator ?? 'var(--cf-primary)' }
                        : safeIndicator
                          ? { backgroundColor: safeIndicator }
                          : undefined
                  }
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      {showPanels && activeItem?.content !== undefined && (
        <div
          role="tabpanel"
          id={`${layoutGroupId}-panel-${activeItem.value}`}
          aria-labelledby={`${layoutGroupId}-tab-${activeItem.value}`}
          className="text-sm text-[var(--cf-fg)]"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
};

Tabs.displayName = 'Tabs';
