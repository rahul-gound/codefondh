import * as React from 'react';
import { motion } from 'motion/react';
import { Inbox, Search } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, resolveSurfaceClass, sanitizeColor, type SurfaceStyle } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: 'first-use' | 'search-empty' | 'compact' | 'spacious';
  icon?: IconName | React.ReactNode;
  iconSize?: number;
  title: React.ReactNode;
  description?: React.ReactNode;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  align?: 'center' | 'left';
  actionPlacement?: 'row' | 'stack';
  contentWidth?: number;
  surface?: SurfaceStyle;
  shape?: ShapePreset;
  customRadius?: number;
  bordered?: boolean;
  background?: string;
  animation?: 'none' | 'fade' | 'scale';
}

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      className,
      variant = 'first-use',
      icon,
      iconSize = 24,
      title,
      description,
      primaryAction,
      secondaryAction,
      align = 'center',
      actionPlacement = 'row',
      contentWidth = 420,
      surface = 'solid',
      shape = 'squircle',
      customRadius,
      bordered = true,
      background,
      animation = 'fade',
      style,
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const isCompact = variant === 'compact';
    const isSpacious = variant === 'spacious';
    const IconComp = typeof icon === 'string' ? resolveIcon(icon) : null;
    const DefaultIcon = variant === 'search-empty' ? Search : Inbox;
    const safeBg = sanitizeColor(background);

    const iconBoxSize = Math.max(36, Math.min(96, iconSize * 2));
    const shouldAnimate = !reduced && animation !== 'none';

    return (
      <motion.div
        ref={ref}
        role="region"
        aria-label={typeof title === 'string' ? title : 'Empty state'}
        initial={
          shouldAnimate
            ? animation === 'scale'
              ? { opacity: 0, scale: 0.98 }
              : { opacity: 0 }
            : false
        }
        animate={shouldAnimate ? { opacity: 1, scale: 1 } : undefined}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'flex w-full flex-col justify-center',
          resolveSurfaceClass(surface),
          !bordered && 'border-transparent',
          align === 'center' ? 'items-center text-center' : 'items-start text-left',
          isCompact ? 'px-5 py-6 gap-3' : isSpacious ? 'px-8 py-14 gap-5' : 'px-6 py-10 gap-4',
          className,
        )}
        style={{
          borderRadius: resolveRadius(shape, customRadius),
          ...(safeBg ? { backgroundColor: safeBg } : {}),
          ...style,
        }}
        {...(props as any)}
      >
        <div
          className="inline-flex shrink-0 items-center justify-center rounded-2xl border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] text-[var(--cf-muted-fg)]"
          style={{ width: iconBoxSize, height: iconBoxSize }}
          aria-hidden="true"
        >
          {IconComp ? (
            <IconComp style={{ width: iconSize, height: iconSize }} />
          ) : icon && typeof icon !== 'string' ? (
            icon
          ) : (
            <DefaultIcon style={{ width: iconSize, height: iconSize }} />
          )}
        </div>

        <div
          className={cn('flex flex-col gap-1.5', align === 'center' ? 'items-center' : 'items-start')}
          style={{ maxWidth: contentWidth }}
        >
          <h3
            className={cn(
              'font-semibold tracking-tight text-[var(--cf-fg)]',
              isCompact ? 'text-sm' : isSpacious ? 'text-lg' : 'text-base',
            )}
          >
            {title}
          </h3>
          {description && (
            <p className={cn('leading-relaxed text-[var(--cf-muted-fg)]', isCompact ? 'text-xs' : 'text-sm')}>
              {description}
            </p>
          )}
        </div>

        {(primaryAction || secondaryAction) && (
          <div
            className={cn(
              'flex gap-2.5 pt-1',
              actionPlacement === 'stack' ? 'flex-col w-full sm:w-auto' : 'flex-wrap items-center',
              align === 'center' ? 'justify-center' : 'justify-start',
            )}
          >
            {primaryAction}
            {secondaryAction}
          </div>
        )}
      </motion.div>
    );
  },
);

EmptyState.displayName = 'EmptyState';
