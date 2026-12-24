import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export type AlertBannerVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertBannerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: AlertBannerVariant;
  title?: React.ReactNode;
  description?: React.ReactNode;
  icon?: IconName | React.ReactNode;
  hideIcon?: boolean;
  action?: React.ReactNode;
  dismissible?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onDismiss?: () => void;
  layout?: 'inline' | 'full-width';
  actionPlacement?: 'right' | 'bottom';
  density?: 'comfortable' | 'normal' | 'compact';
  shape?: ShapePreset;
  customRadius?: number;
  background?: string;
  borderColor?: string;
  iconColor?: string;
  animation?: 'none' | 'fade' | 'slide';
}

const VARIANT_STYLES: Record<
  AlertBannerVariant,
  { bg: string; border: string; iconColor: string; DefaultIcon: React.ElementType; role: 'status' | 'alert' }
> = {
  info: {
    bg: 'var(--cf-info-soft)',
    border: 'color-mix(in srgb, var(--cf-info) 28%, transparent)',
    iconColor: 'var(--cf-info)',
    DefaultIcon: Info,
    role: 'status',
  },
  success: {
    bg: 'var(--cf-success-soft)',
    border: 'color-mix(in srgb, var(--cf-success) 28%, transparent)',
    iconColor: 'var(--cf-success)',
    DefaultIcon: CheckCircle2,
    role: 'status',
  },
  warning: {
    bg: 'var(--cf-warning-soft)',
    border: 'color-mix(in srgb, var(--cf-warning) 30%, transparent)',
    iconColor: 'var(--cf-warning)',
    DefaultIcon: AlertTriangle,
    role: 'alert',
  },
  error: {
    bg: 'var(--cf-destructive-soft)',
    border: 'color-mix(in srgb, var(--cf-destructive) 30%, transparent)',
    iconColor: 'var(--cf-destructive)',
    DefaultIcon: AlertCircle,
    role: 'alert',
  },
};

export const AlertBanner = React.forwardRef<HTMLDivElement, AlertBannerProps>(
  (
    {
      className,
      variant = 'info',
      title,
      description,
      icon,
      hideIcon = false,
      action,
      dismissible = false,
      open,
      defaultOpen = true,
      onDismiss,
      layout = 'inline',
      actionPlacement = 'right',
      density = 'normal',
      shape = 'rounded',
      customRadius,
      background,
      borderColor,
      iconColor,
      animation = 'fade',
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
    const isVisible = open !== undefined ? open : innerOpen;

    const meta = VARIANT_STYLES[variant];
    const CustomIcon = typeof icon === 'string' ? resolveIcon(icon) : null;
    const safeBg = sanitizeColor(background);
    const safeBorder = sanitizeColor(borderColor);
    const safeIconColor = sanitizeColor(iconColor);

    const handleDismiss = () => {
      if (open === undefined) setInnerOpen(false);
      onDismiss?.();
    };

    const paddingClass =
      density === 'compact'
        ? 'px-3 py-2 text-xs'
        : density === 'comfortable'
          ? 'px-5 py-4 text-sm'
          : 'px-4 py-3 text-sm';

    const shouldAnimate = !reduced && animation !== 'none';

    return (
      <AnimatePresence initial={false}>
        {isVisible && (
          <motion.div
            ref={ref}
            role={meta.role}
            aria-live={meta.role === 'alert' ? 'assertive' : 'polite'}
            initial={
              shouldAnimate
                ? animation === 'slide'
                  ? { opacity: 0, y: -6 }
                  : { opacity: 0 }
                : false
            }
            animate={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
            exit={
              shouldAnimate
                ? animation === 'slide'
                  ? { opacity: 0, y: -4, height: 0, marginTop: 0, marginBottom: 0, paddingTop: 0, paddingBottom: 0 }
                  : { opacity: 0 }
                : undefined
            }
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative flex gap-3 overflow-hidden border text-[var(--cf-fg)]',
              layout === 'full-width' ? 'w-full' : 'w-auto',
              actionPlacement === 'bottom' ? 'flex-col' : 'items-start',
              paddingClass,
              className,
            )}
            style={{
              backgroundColor: safeBg ?? meta.bg,
              borderColor: safeBorder ?? meta.border,
              borderRadius: resolveRadius(shape, customRadius),
              ...style,
            }}
            {...(props as any)}
          >
            <div className="flex w-full min-w-0 flex-1 items-start gap-3">
              {!hideIcon && (
                <span
                  className="mt-0.5 shrink-0"
                  style={{ color: safeIconColor ?? meta.iconColor }}
                  aria-hidden="true"
                >
                  {CustomIcon ? (
                    <CustomIcon className={density === 'compact' ? 'h-4 w-4' : 'h-4.5 w-4.5'} />
                  ) : icon && typeof icon !== 'string' ? (
                    icon
                  ) : (
                    <meta.DefaultIcon className={density === 'compact' ? 'h-4 w-4' : 'h-4.5 w-4.5'} />
                  )}
                </span>
              )}

              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {title && <div className="font-semibold leading-snug text-[var(--cf-fg)]">{title}</div>}
                {description && (
                  <div className="leading-relaxed text-[var(--cf-fg)]/80">{description}</div>
                )}
                {children}
                {action && actionPlacement === 'bottom' && <div className="mt-2.5 flex flex-wrap gap-2">{action}</div>}
              </div>

              {action && actionPlacement === 'right' && (
                <div className="hidden shrink-0 items-center sm:flex">{action}</div>
              )}

              {dismissible && (
                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Dismiss notification"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--cf-fg)]/65 transition-colors hover:bg-[var(--cf-active)] hover:text-[var(--cf-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {action && actionPlacement === 'right' && (
              <div className="flex flex-wrap items-center gap-2 pl-7 sm:hidden">{action}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);

AlertBanner.displayName = 'AlertBanner';
