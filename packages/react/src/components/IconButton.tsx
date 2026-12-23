import * as React from 'react';
import { motion } from 'motion/react';
import type { ShapePreset, ShadowPreset } from '@codefondh/tokens';
import { cn, resolveRadius, resolveShadow, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  'aria-label': string;
  icon?: IconName | React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: Extract<ShapePreset, 'circle' | 'square' | 'squircle' | 'rounded' | 'custom'>;
  customRadius?: number;
  shadow?: ShadowPreset;
  background?: string;
  foreground?: string;
  borderColor?: string;
  tooltip?: string;
  interaction?: 'none' | 'scale' | 'rotate' | 'bounce' | 'spin' | 'press';
}

const sizeMap = {
  xs: 'h-7 w-7',
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
  xl: 'h-12 w-12',
};

const iconSizeMap = {
  xs: 'h-3.5 w-3.5',
  sm: 'h-4 w-4',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
  xl: 'h-5 w-5',
};

const variantMap = {
  primary: 'bg-[var(--cf-primary)] text-[var(--cf-primary-fg)] border border-transparent hover:opacity-92',
  secondary: 'bg-[var(--cf-secondary)] text-[var(--cf-secondary-fg)] border border-[var(--cf-border)] hover:brightness-97',
  outline: 'bg-transparent text-[var(--cf-fg)] border border-[var(--cf-border-strong)] hover:bg-[var(--cf-surface-muted)]',
  ghost: 'bg-transparent text-[var(--cf-fg)] border border-transparent hover:bg-[var(--cf-surface-muted)]',
  destructive: 'bg-[var(--cf-destructive)] text-[var(--cf-destructive-fg)] border border-transparent hover:opacity-92',
};

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      icon = 'sparkles',
      variant = 'secondary',
      size = 'md',
      shape = 'circle',
      customRadius,
      shadow = 'subtle',
      background,
      foreground,
      borderColor,
      tooltip,
      interaction = 'scale',
      disabled,
      style,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const IconComponent = typeof icon === 'string' ? resolveIcon(icon) : null;
    const safeBg = sanitizeColor(background);
    const safeFg = sanitizeColor(foreground);
    const safeBorder = sanitizeColor(borderColor);

    const hoverAnim =
      reduced || disabled || interaction === 'none'
        ? undefined
        : interaction === 'rotate'
          ? { rotate: 16, scale: 1.05 }
          : interaction === 'spin'
            ? { rotate: 180 }
            : interaction === 'bounce'
              ? { y: -3, scale: 1.06 }
              : interaction === 'scale'
                ? { scale: 1.06 }
                : undefined;

    const tapAnim =
      reduced || disabled || interaction === 'none'
        ? undefined
        : { scale: 0.92, transition: { type: 'spring' as const, stiffness: 520, damping: 28 } };

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={disabled}
        title={tooltip ?? props['aria-label']}
        whileHover={hoverAnim}
        whileTap={tapAnim}
        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
        className={cn(
          'inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--cf-bg)] disabled:opacity-50 disabled:pointer-events-none',
          sizeMap[size],
          variantMap[variant],
          className,
        )}
        style={{
          borderRadius: resolveRadius(shape, customRadius),
          boxShadow: resolveShadow(shadow),
          ...(safeBg ? { backgroundColor: safeBg } : {}),
          ...(safeFg ? { color: safeFg } : {}),
          ...(safeBorder ? { borderColor: safeBorder } : {}),
          ...style,
        }}
        {...(props as any)}
      >
        {IconComponent ? (
          <IconComponent className={iconSizeMap[size]} aria-hidden="true" />
        ) : (
          icon
        )}
      </motion.button>
    );
  },
);

IconButton.displayName = 'IconButton';
