import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const badgeVariants = cva(
  'relative inline-flex items-center gap-1.5 overflow-hidden whitespace-nowrap font-medium transition-colors',
  {
    variants: {
      variant: {
        filled: 'bg-[var(--cf-primary)] text-[var(--cf-primary-fg)] border border-transparent',
        soft: 'bg-[var(--cf-accent-soft)] text-[var(--cf-accent)] border border-transparent',
        outlined: 'bg-transparent text-[var(--cf-fg)] border border-[var(--cf-border-strong)]',
        pill: 'bg-[var(--cf-secondary)] text-[var(--cf-secondary-fg)] border border-[var(--cf-border)]',
        dot: 'bg-[var(--cf-surface)] text-[var(--cf-fg)] border border-[var(--cf-border)]',
        gradient:
          'text-white border border-white/15 bg-gradient-to-r from-[#2563EB] to-[#0EA5E9]',
      },
      size: {
        sm: 'px-2 py-0.5 text-[11px]',
        md: 'px-2.5 py-1 text-xs',
        lg: 'px-3 py-1 text-[13px]',
      },
    },
    defaultVariants: {
      variant: 'soft',
      size: 'md',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  shape?: ShapePreset;
  customRadius?: number;
  icon?: IconName | React.ReactNode;
  dotColor?: string;
  background?: string;
  foreground?: string;
  pulse?: boolean;
  shimmer?: boolean;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = 'soft',
      size = 'md',
      shape = 'pill',
      customRadius,
      icon,
      dotColor,
      background,
      foreground,
      pulse = false,
      shimmer = false,
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const IconComponent = typeof icon === 'string' ? resolveIcon(icon) : null;
    const safeBg = sanitizeColor(background);
    const safeFg = sanitizeColor(foreground);
    const safeDot = sanitizeColor(dotColor) ?? 'var(--cf-success)';

    return (
      <span
        ref={ref}
        className={cn(badgeVariants({ variant, size }), className)}
        style={{
          borderRadius: resolveRadius(shape, customRadius),
          ...(safeBg ? { backgroundColor: safeBg, backgroundImage: 'none' } : {}),
          ...(safeFg ? { color: safeFg } : {}),
          ...style,
        }}
        {...props}
      >
        {shimmer && !reduced && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.34) 50%, transparent 70%)',
              animation: 'cf-shimmer 2.2s ease-in-out infinite',
            }}
          />
        )}
        {variant === 'dot' && (
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            {pulse && !reduced && (
              <span
                className="absolute inline-flex h-full w-full rounded-full opacity-70"
                style={{ backgroundColor: safeDot, animation: 'cf-pulse-soft 1.8s ease-in-out infinite' }}
              />
            )}
            <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: safeDot }} />
          </span>
        )}
        {IconComponent ? (
          <IconComponent className="h-3 w-3 shrink-0" aria-hidden="true" />
        ) : (
          icon || null
        )}
        <span className="relative z-10">{children}</span>
      </span>
    );
  },
);

Badge.displayName = 'Badge';
