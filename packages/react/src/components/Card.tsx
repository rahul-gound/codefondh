import * as React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ShapePreset, ShadowPreset } from '@codefondh/tokens';
import { cn, resolveRadius, resolveShadow, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const cardVariants = cva(
  'relative overflow-hidden transition-colors text-[var(--cf-card-fg)]',
  {
    variants: {
      variant: {
        flat: 'bg-[var(--cf-surface-muted)] border border-transparent',
        bordered: 'bg-[var(--cf-card)] border border-[var(--cf-border)]',
        elevated: 'bg-[var(--cf-surface-elevated)] border border-[var(--cf-border)]',
        gradient:
          'border border-[var(--cf-border)] bg-gradient-to-br from-[var(--cf-card)] via-[var(--cf-card)] to-[var(--cf-accent-soft)]',
        glass:
          'bg-[var(--cf-glass-bg)] backdrop-blur-xl border border-[var(--cf-glass-border)]',
      },
    },
    defaultVariants: {
      variant: 'bordered',
    },
  },
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  shape?: ShapePreset;
  customRadius?: number;
  shadow?: ShadowPreset;
  padding?: number;
  width?: string;
  background?: string;
  borderColor?: string;
  hoverLift?: boolean;
  spotlight?: boolean;
  reveal?: boolean;
  tilt?: boolean;
  tiltIntensity?: number;
  layoutMode?: 'stack' | 'row';
  gap?: number;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'bordered',
      shape = 'rounded',
      customRadius,
      shadow,
      padding = 24,
      width,
      background,
      borderColor,
      hoverLift = false,
      spotlight = false,
      reveal = false,
      tilt = false,
      tiltIntensity = 8,
      layoutMode = 'stack',
      gap = 12,
      children,
      style,
      onMouseMove,
      onMouseLeave,
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const [spotPos, setSpotPos] = React.useState<{ x: number; y: number; active: boolean }>({
      x: 50,
      y: 50,
      active: false,
    });

    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const sx = useSpring(mx, { stiffness: 260, damping: 24 });
    const sy = useSpring(my, { stiffness: 260, damping: 24 });
    const rotateX = useTransform(sy, [-0.5, 0.5], [tiltIntensity, -tiltIntensity]);
    const rotateY = useTransform(sx, [-0.5, 0.5], [-tiltIntensity, tiltIntensity]);

    const resolvedShadow =
      shadow ?? (variant === 'elevated' ? 'medium' : variant === 'flat' ? 'none' : 'subtle');

    const safeBg = sanitizeColor(background);
    const safeBorder = sanitizeColor(borderColor);

    const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      if (spotlight && !reduced) {
        setSpotPos({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        });
      }
      if (tilt && !reduced) {
        mx.set((e.clientX - rect.left) / rect.width - 0.5);
        my.set((e.clientY - rect.top) / rect.height - 0.5);
      }
      onMouseMove?.(e);
    };

    const handleLeave = (e: React.MouseEvent<HTMLDivElement>) => {
      if (spotlight) setSpotPos((p) => ({ ...p, active: false }));
      if (tilt) {
        mx.set(0);
        my.set(0);
      }
      onMouseLeave?.(e);
    };

    return (
      <motion.div
        ref={ref}
        className={cn(
          cardVariants({ variant }),
          layoutMode === 'row' ? 'flex flex-row items-center' : 'flex flex-col',
          className,
        )}
        initial={reveal && !reduced ? { opacity: 0, y: 14 } : false}
        animate={reveal && !reduced ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        whileHover={
          hoverLift && !reduced
            ? { y: -4, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }
            : undefined
        }
        style={
          {
            borderRadius: resolveRadius(shape, customRadius),
            boxShadow: resolveShadow(resolvedShadow),
            padding,
            gap,
            width: width || undefined,
            ...(safeBg ? { backgroundColor: safeBg, backgroundImage: 'none' } : {}),
            ...(safeBorder ? { borderColor: safeBorder } : {}),
            ...(tilt && !reduced
              ? { perspective: 900, transformStyle: 'preserve-3d', rotateX, rotateY }
              : {}),
            ...style,
          } as React.CSSProperties
        }
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        {...(props as any)}
      >
        {spotlight && !reduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: spotPos.active ? 1 : 0,
              background: `radial-gradient(360px circle at ${spotPos.x}px ${spotPos.y}px, var(--cf-spotlight), transparent 65%)`,
            }}
          />
        )}
        <div
          className={cn(
            'relative z-10 w-full',
            layoutMode === 'row' ? 'flex flex-row items-center' : 'flex flex-col',
          )}
          style={{ gap }}
        >
          {children}
        </div>
      </motion.div>
    );
  },
);

Card.displayName = 'Card';

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn('flex flex-col gap-1', className)} {...props} />
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, ...props }) => (
  <h3 className={cn('text-base font-semibold tracking-tight text-[var(--cf-fg)]', className)} {...props} />
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className, ...props }) => (
  <p className={cn('text-sm leading-relaxed text-[var(--cf-muted-fg)]', className)} {...props} />
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn('text-sm text-[var(--cf-fg)]', className)} {...props} />
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn('flex items-center justify-between gap-2 pt-2', className)} {...props} />
);
