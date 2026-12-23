import * as React from 'react';
import { motion, type HTMLMotionProps } from 'motion/react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import type { ShapePreset, ShadowPreset } from '@codefondh/tokens';
import { cn, resolveRadius, resolveShadow, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useRipple } from '../hooks/useRipple';
import { useMagnetic } from '../hooks/useMagnetic';

export const buttonVariants = cva(
  'relative inline-flex items-center justify-center gap-2 overflow-hidden select-none whitespace-nowrap font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--cf-bg)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--cf-primary)] text-[var(--cf-primary-fg)] hover:opacity-92 border border-transparent',
        secondary:
          'bg-[var(--cf-secondary)] text-[var(--cf-secondary-fg)] hover:brightness-97 border border-[var(--cf-border)]',
        outline:
          'bg-transparent text-[var(--cf-fg)] border border-[var(--cf-border-strong)] hover:bg-[var(--cf-surface-muted)]',
        ghost:
          'bg-transparent text-[var(--cf-fg)] border border-transparent hover:bg-[var(--cf-surface-muted)]',
        destructive:
          'bg-[var(--cf-destructive)] text-[var(--cf-destructive-fg)] hover:opacity-92 border border-transparent',
        gradient:
          'text-white border border-white/15 bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] hover:from-[#4F90F8] hover:to-[#2563EB]',
      },
      size: {
        xs: 'h-7 px-2.5 text-xs',
        sm: 'h-8 px-3 text-[13px]',
        md: 'h-10 px-4 text-sm',
        lg: 'h-11 px-5 text-[15px]',
        xl: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export type ButtonInteraction =
  | 'none'
  | 'hover-lift'
  | 'press'
  | 'spring'
  | 'ripple'
  | 'magnetic'
  | 'glow';

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'>,
    VariantProps<typeof buttonVariants> {
  children?: React.ReactNode;
  shape?: ShapePreset;
  customRadius?: number;
  shadow?: ShadowPreset;
  background?: string;
  foreground?: string;
  borderColor?: string;
  paddingX?: number;
  fontSize?: number;
  fontWeight?: 400 | 500 | 600 | 700;
  icon?: IconName | React.ReactNode;
  iconPosition?: 'left' | 'right';
  iconMotion?: boolean;
  interaction?: ButtonInteraction;
  hoverLift?: boolean;
  ripple?: boolean;
  magnetic?: boolean;
  glow?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  animationDuration?: number;
  springStiffness?: number;
  springDamping?: number;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      shape = 'rounded',
      customRadius,
      shadow = 'subtle',
      background,
      foreground,
      borderColor,
      paddingX,
      fontSize,
      fontWeight,
      icon,
      iconPosition = 'left',
      iconMotion = true,
      interaction = 'press',
      hoverLift,
      ripple,
      magnetic,
      glow,
      loading = false,
      disabled = false,
      fullWidth = false,
      animationDuration = 0.18,
      springStiffness = 460,
      springDamping = 30,
      children,
      style,
      onClick,
      onMouseMove,
      onMouseLeave,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const isDisabled = disabled || loading;

    const enableRipple = !reduced && !isDisabled && (ripple ?? interaction === 'ripple');
    const enableMagnetic = !reduced && !isDisabled && (magnetic ?? interaction === 'magnetic');
    const enableHoverLift = !reduced && !isDisabled && (hoverLift ?? interaction === 'hover-lift');
    const enableGlow = !isDisabled && (glow ?? interaction === 'glow');
    const enableSpring = !reduced && !isDisabled && interaction === 'spring';
    const enablePress = !reduced && !isDisabled && interaction !== 'none';

    const { ripples, triggerRipple } = useRipple(enableRipple);
    const mag = useMagnetic({ enabled: enableMagnetic });

    const IconComponent = typeof icon === 'string' ? resolveIcon(icon) : null;
    const renderedIcon = loading ? (
      <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
    ) : IconComponent ? (
      <IconComponent
        className={cn(
          'h-4 w-4 shrink-0 transition-transform duration-200',
          iconMotion && !reduced && iconPosition === 'right' && 'group-hover/cf-btn:translate-x-0.5',
          iconMotion && !reduced && iconPosition === 'left' && 'group-hover/cf-btn:-translate-x-0.5',
        )}
        aria-hidden="true"
      />
    ) : (
      icon || null
    );

    const safeBg = sanitizeColor(background);
    const safeFg = sanitizeColor(foreground);
    const safeBorder = sanitizeColor(borderColor);

    const inlineStyle: React.CSSProperties = {
      borderRadius: resolveRadius(shape, customRadius),
      boxShadow: enableGlow ? 'var(--cf-shadow-glow)' : resolveShadow(shadow),
      ...(safeBg ? { backgroundColor: safeBg, backgroundImage: 'none' } : {}),
      ...(safeFg ? { color: safeFg } : {}),
      ...(safeBorder ? { borderColor: safeBorder } : {}),
      ...(typeof paddingX === 'number' ? { paddingLeft: paddingX, paddingRight: paddingX } : {}),
      ...(typeof fontSize === 'number' ? { fontSize } : {}),
      ...(fontWeight ? { fontWeight } : {}),
      ...(enableMagnetic ? { x: mag.x, y: mag.y } : {}),
      ...style,
    } as React.CSSProperties;

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          'group/cf-btn',
          buttonVariants({ variant, size }),
          fullWidth && 'w-full',
          enableGlow && 'ring-1 ring-[var(--cf-accent)]/25',
          className,
        )}
        style={inlineStyle}
        whileHover={
          enableHoverLift
            ? { y: -2, transition: { duration: animationDuration, ease: [0.22, 1, 0.36, 1] } }
            : enableSpring
              ? { scale: 1.025, transition: { type: 'spring', stiffness: springStiffness, damping: springDamping } }
              : undefined
        }
        whileTap={
          enablePress
            ? {
                scale: 0.965,
                transition: { type: 'spring', stiffness: springStiffness, damping: springDamping },
              }
            : undefined
        }
        onMouseMove={(e) => {
          mag.onMouseMove(e);
          onMouseMove?.(e);
        }}
        onMouseLeave={(e) => {
          mag.onMouseLeave();
          onMouseLeave?.(e);
        }}
        onClick={(e) => {
          triggerRipple(e);
          onClick?.(e);
        }}
        {...props}
      >
        {enableRipple &&
          ripples.map((item) => (
            <span
              key={item.id}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full bg-current"
              style={{
                left: item.x,
                top: item.y,
                width: item.size,
                height: item.size,
                animation: 'cf-ripple 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
              }}
            />
          ))}
        {iconPosition === 'left' && renderedIcon}
        {children !== undefined && children !== null && <span className="relative z-10">{children}</span>}
        {iconPosition === 'right' && !loading && renderedIcon}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';
