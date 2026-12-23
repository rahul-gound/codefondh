import * as React from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import type { ShapePreset, ShadowPreset } from '@codefondh/tokens';
import { cn, resolveRadius, resolveShadow, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  perspective?: number;
  maxTilt?: number;
  depth?: number;
  glare?: boolean;
  glareOpacity?: number;
  parallax?: boolean;
  scaleOnHover?: number;
  springStiffness?: number;
  springDamping?: number;
  shape?: ShapePreset;
  customRadius?: number;
  shadow?: ShadowPreset;
  padding?: number;
  background?: string;
  borderColor?: string;
}

export const TiltCard = React.forwardRef<HTMLDivElement, TiltCardProps>(
  (
    {
      className,
      perspective = 1000,
      maxTilt = 14,
      depth = 28,
      glare = true,
      glareOpacity = 0.22,
      parallax = true,
      scaleOnHover = 1.018,
      springStiffness = 240,
      springDamping = 22,
      shape = 'squircle',
      customRadius,
      shadow = 'medium',
      padding = 24,
      background,
      borderColor,
      children,
      style,
      onPointerMove,
      onPointerLeave,
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const px = useMotionValue(0);
    const py = useMotionValue(0);
    const active = useMotionValue(0);

    const springConfig = { stiffness: springStiffness, damping: springDamping, mass: 0.8 };
    const sx = useSpring(px, springConfig);
    const sy = useSpring(py, springConfig);
    const sActive = useSpring(active, { stiffness: 260, damping: 28 });

    const rotateX = useTransform(sy, [-0.5, 0.5], [maxTilt, -maxTilt]);
    const rotateY = useTransform(sx, [-0.5, 0.5], [-maxTilt, maxTilt]);
    const cardScale = useTransform(sActive, [0, 1], [1, scaleOnHover]);
    const innerX = useTransform(sx, [-0.5, 0.5], parallax ? [-depth * 0.22, depth * 0.22] : [0, 0]);
    const innerY = useTransform(sy, [-0.5, 0.5], parallax ? [-depth * 0.22, depth * 0.22] : [0, 0]);

    const [glareState, setGlareState] = React.useState({ x: 50, y: 50, show: false });

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (reduced || e.pointerType === 'touch') {
        onPointerMove?.(e);
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      px.set(nx);
      py.set(ny);
      active.set(1);
      if (glare) {
        setGlareState({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
          show: true,
        });
      }
      onPointerMove?.(e);
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
      px.set(0);
      py.set(0);
      active.set(0);
      if (glare) setGlareState((g) => ({ ...g, show: false }));
      onPointerLeave?.(e);
    };

    const safeBg = sanitizeColor(background);
    const safeBorder = sanitizeColor(borderColor);

    return (
      <div
        ref={ref}
        className={cn('relative', className)}
        style={{ perspective: `${perspective}px` }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        {...props}
      >
        <motion.div
          className="relative overflow-hidden border border-[var(--cf-border)] bg-[var(--cf-card)] text-[var(--cf-card-fg)] transition-shadow duration-300"
          style={
            {
              borderRadius: resolveRadius(shape, customRadius),
              boxShadow: resolveShadow(shadow),
              padding,
              transformStyle: 'preserve-3d',
              rotateX: reduced ? 0 : rotateX,
              rotateY: reduced ? 0 : rotateY,
              scale: reduced ? 1 : cardScale,
              ...(safeBg ? { backgroundColor: safeBg } : {}),
              ...(safeBorder ? { borderColor: safeBorder } : {}),
              ...style,
            } as React.CSSProperties
          }
        >
          {glare && !reduced && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-250"
              style={{
                opacity: glareState.show ? glareOpacity : 0,
                background: `radial-gradient(circle at ${glareState.x}% ${glareState.y}%, rgba(255,255,255,0.9), rgba(255,255,255,0) 62%)`,
                mixBlendMode: 'soft-light',
              }}
            />
          )}
          <motion.div
            className="relative z-10"
            style={
              reduced
                ? undefined
                : {
                    x: innerX,
                    y: innerY,
                    transform: parallax ? `translateZ(${depth}px)` : undefined,
                  }
            }
          >
            {children}
          </motion.div>
        </motion.div>
      </div>
    );
  },
);

TiltCard.displayName = 'TiltCard';
