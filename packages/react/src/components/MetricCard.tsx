import * as React from 'react';
import { motion } from 'motion/react';
import { AlertCircle, ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { ShapePreset, ShadowPreset } from '@codefondh/tokens';
import { cn, resolveRadius, resolveShadow, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export type MetricTrendDirection = 'up' | 'down' | 'neutral';

export interface MetricCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'slot'> {
  label: string;
  value: string | number;
  description?: string;
  comparison?: string;
  trend?: MetricTrendDirection;
  trendValue?: string;
  icon?: IconName | React.ReactNode;
  slot?: React.ReactNode;
  variant?: 'default' | 'compact' | 'expanded';
  orientation?: 'vertical' | 'horizontal';
  align?: 'left' | 'center';
  loading?: boolean;
  error?: string;
  interactive?: boolean;
  shape?: ShapePreset;
  customRadius?: number;
  shadow?: ShadowPreset;
  padding?: number;
  bordered?: boolean;
  background?: string;
  borderColor?: string;
  valueColor?: string;
  positiveColor?: string;
  negativeColor?: string;
  animation?: 'none' | 'fade';
}

export const MetricCard = React.forwardRef<HTMLDivElement, MetricCardProps>(
  (
    {
      className,
      label,
      value,
      description,
      comparison,
      trend,
      trendValue,
      icon,
      slot,
      variant = 'default',
      orientation = 'vertical',
      align = 'left',
      loading = false,
      error,
      interactive = false,
      shape = 'squircle',
      customRadius,
      shadow = 'subtle',
      padding,
      bordered = true,
      background,
      borderColor,
      valueColor,
      positiveColor,
      negativeColor,
      animation = 'fade',
      style,
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const IconComp = typeof icon === 'string' ? resolveIcon(icon) : null;
    const isCompact = variant === 'compact';
    const isExpanded = variant === 'expanded';
    const resolvedPadding = padding ?? (isCompact ? 14 : isExpanded ? 24 : 20);

    const safeBg = sanitizeColor(background);
    const safeBorder = sanitizeColor(borderColor);
    const safeValColor = sanitizeColor(valueColor);
    const safePos = sanitizeColor(positiveColor) ?? 'var(--cf-success)';
    const safeNeg = sanitizeColor(negativeColor) ?? 'var(--cf-destructive)';

    const trendColor =
      trend === 'up' ? safePos : trend === 'down' ? safeNeg : 'var(--cf-muted-fg)';

    const trendBg =
      trend === 'up'
        ? 'var(--cf-success-soft)'
        : trend === 'down'
          ? 'var(--cf-destructive-soft)'
          : 'var(--cf-surface-muted)';

    const TrendIcon =
      trend === 'up' ? ArrowUpRight : trend === 'down' ? ArrowDownRight : Minus;

    return (
      <motion.div
        ref={ref}
        whileHover={
          interactive && !reduced && !loading
            ? { y: -2, transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] } }
            : undefined
        }
        className={cn(
          'flex w-full bg-[var(--cf-card)] text-[var(--cf-card-fg)] transition-colors',
          bordered ? 'border border-[var(--cf-border)]' : 'border border-transparent',
          interactive && 'cursor-pointer hover:border-[var(--cf-border-strong)]',
          orientation === 'horizontal' ? 'flex-row items-center justify-between gap-4' : 'flex-col gap-3',
          align === 'center' && orientation === 'vertical' && 'items-center text-center',
          className,
        )}
        style={{
          borderRadius: resolveRadius(shape, customRadius),
          boxShadow: resolveShadow(shadow),
          padding: resolvedPadding,
          ...(safeBg ? { backgroundColor: safeBg } : {}),
          ...(safeBorder ? { borderColor: safeBorder } : {}),
          ...style,
        }}
        {...(props as any)}
      >
        {loading ? (
          <div role="status" aria-label={`Loading ${label}`} className="flex w-full flex-col gap-2.5">
            <div className="h-3.5 w-24 rounded bg-[var(--cf-surface-muted)]" />
            <div className="h-7 w-32 rounded bg-[var(--cf-surface-muted)]" />
            <div className="h-3 w-40 rounded bg-[var(--cf-surface-muted)]" />
          </div>
        ) : error ? (
          <div role="alert" className="flex items-start gap-2.5 text-xs text-[var(--cf-destructive)]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-[var(--cf-fg)]">{label}</span>
              <span>{error}</span>
            </div>
          </div>
        ) : (
          <>
            <div
              className={cn(
                'flex items-start gap-3',
                orientation === 'horizontal' ? 'min-w-0 flex-1 items-center' : 'w-full justify-between',
                align === 'center' && orientation === 'vertical' && 'justify-center',
              )}
            >
              {orientation === 'horizontal' && (IconComp || (icon && typeof icon !== 'string')) && (
                <div
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] text-[var(--cf-muted-fg)]"
                  aria-hidden="true"
                >
                  {IconComp ? <IconComp className="h-4.5 w-4.5" /> : icon}
                </div>
              )}

              <div className={cn('flex min-w-0 flex-col gap-1', align === 'center' && orientation === 'vertical' && 'items-center')}>
                <span className={cn('font-medium text-[var(--cf-muted-fg)]', isCompact ? 'text-xs' : 'text-[13px]')}>
                  {label}
                </span>

                <motion.div
                  key={String(value)}
                  initial={!reduced && animation === 'fade' ? { opacity: 0.55 } : false}
                  animate={!reduced && animation === 'fade' ? { opacity: 1 } : undefined}
                  transition={{ duration: 0.16 }}
                  className={cn(
                    'font-semibold tracking-tight tabular-nums text-[var(--cf-fg)]',
                    isCompact ? 'text-xl' : isExpanded ? 'text-3xl' : 'text-2xl',
                  )}
                  style={safeValColor ? { color: safeValColor } : undefined}
                >
                  {value}
                </motion.div>

                {description && (
                  <p className="text-xs leading-relaxed text-[var(--cf-muted-fg)]">{description}</p>
                )}
              </div>

              {orientation === 'vertical' && (IconComp || (icon && typeof icon !== 'string')) && align !== 'center' && (
                <div
                  className={cn(
                    'inline-flex shrink-0 items-center justify-center rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] text-[var(--cf-muted-fg)]',
                    isCompact ? 'h-8 w-8' : 'h-9 w-9',
                  )}
                  aria-hidden="true"
                >
                  {IconComp ? <IconComp className={isCompact ? 'h-3.5 w-3.5' : 'h-4 w-4'} /> : icon}
                </div>
              )}
            </div>

            {(trend || trendValue || comparison) && (
              <div
                className={cn(
                  'flex flex-wrap items-center gap-2 text-xs',
                  orientation === 'horizontal' && 'shrink-0 justify-end',
                  align === 'center' && orientation === 'vertical' && 'justify-center',
                )}
              >
                {(trend || trendValue) && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium tabular-nums"
                    style={{ color: trendColor, backgroundColor: trendBg }}
                  >
                    {trend && <TrendIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    {trendValue}
                  </span>
                )}
                {comparison && (
                  <span className="text-[var(--cf-muted-fg)]">{comparison}</span>
                )}
              </div>
            )}

            {slot && orientation === 'vertical' && <div className="w-full pt-1">{slot}</div>}
          </>
        )}
      </motion.div>
    );
  },
);

MetricCard.displayName = 'MetricCard';
