import * as React from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface ToastProps {
  title: string;
  description?: string;
  variant?: 'default' | 'success' | 'warning' | 'destructive';
  icon?: IconName;
  showProgress?: boolean;
  progressPercent?: number;
  duration?: number;
  width?: number;
  shape?: ShapePreset;
  customRadius?: number;
  background?: string;
  foreground?: string;
  entrance?: 'slide' | 'bounce' | 'fade';
  onDismiss?: () => void;
  className?: string;
}

const variantIcon: Record<NonNullable<ToastProps['variant']>, IconName> = {
  default: 'info',
  success: 'check-circle',
  warning: 'alert-triangle',
  destructive: 'alert-circle',
};

const variantAccent: Record<NonNullable<ToastProps['variant']>, string> = {
  default: 'var(--cf-accent)',
  success: 'var(--cf-success)',
  warning: 'var(--cf-warning)',
  destructive: 'var(--cf-destructive)',
};

export const Toast: React.FC<ToastProps> = ({
  title,
  description,
  variant = 'default',
  icon,
  showProgress = true,
  progressPercent = 68,
  width = 360,
  shape = 'rounded',
  customRadius,
  background,
  foreground,
  entrance = 'slide',
  onDismiss,
  className,
}) => {
  const reduced = useReducedMotion();
  const [paused, setPaused] = React.useState(false);
  const IconComp = resolveIcon(icon ?? variantIcon[variant]);
  const safeBg = sanitizeColor(background);
  const safeFg = sanitizeColor(foreground);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      initial={
        reduced
          ? false
          : entrance === 'fade'
            ? { opacity: 0 }
            : entrance === 'bounce'
              ? { opacity: 0, y: 20, scale: 0.94 }
              : { opacity: 0, y: 12 }
      }
      animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      transition={
        entrance === 'bounce'
          ? { type: 'spring', stiffness: 420, damping: 20 }
          : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
      }
      className={cn(
        'relative overflow-hidden border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] text-[var(--cf-popover-fg)]',
        className,
      )}
      style={{
        width: '100%',
        maxWidth: width,
        borderRadius: resolveRadius(shape, customRadius),
        boxShadow: 'var(--cf-shadow-elevated)',
        ...(safeBg ? { backgroundColor: safeBg } : {}),
        ...(safeFg ? { color: safeFg } : {}),
      }}
    >
      <div className="flex items-start gap-3 p-4">
        {IconComp && (
          <IconComp
            className="mt-0.5 h-4.5 w-4.5 shrink-0"
            style={{ color: variantAccent[variant] }}
            aria-hidden="true"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold leading-snug">{title}</div>
          {description && (
            <div className="mt-0.5 text-xs leading-relaxed text-[var(--cf-muted-fg)]">
              {description}
            </div>
          )}
          {paused && (
            <span className="mt-1 inline-block text-[10px] font-medium uppercase tracking-wider text-[var(--cf-muted-fg)]">
              Paused
            </span>
          )}
        </div>
        {onDismiss && (
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={onDismiss}
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--cf-muted-fg)] transition-colors hover:bg-[var(--cf-surface-muted)] hover:text-[var(--cf-fg)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {showProgress && (
        <div className="h-[3px] w-full bg-[var(--cf-surface-muted)]">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.max(0, Math.min(100, progressPercent))}%`,
              backgroundColor: variantAccent[variant],
            }}
          />
        </div>
      )}
    </motion.div>
  );
};

Toast.displayName = 'Toast';
