import * as React from 'react';
import { cn, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  shape?: 'line' | 'rect' | 'circle' | 'rounded';
  customRadius?: number;
  mode?: 'shimmer' | 'pulse' | 'static';
  speed?: number;
  direction?: 'ltr' | 'rtl';
  shimmerColor?: string;
  label?: string;
  className?: string;
}

const radiusMap = {
  line: '6px',
  rect: '4px',
  rounded: '12px',
  circle: '9999px',
};

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 18,
  shape = 'rounded',
  customRadius,
  mode = 'shimmer',
  speed = 1.6,
  direction = 'ltr',
  shimmerColor,
  label = 'Loading content',
  className,
}) => {
  const reduced = useReducedMotion();
  const effectiveMode = reduced ? 'static' : mode;
  const safeHighlight = sanitizeColor(shimmerColor) ?? 'var(--cf-shimmer-highlight)';

  return (
    <div
      role="status"
      aria-label={label}
      className={cn('relative overflow-hidden bg-[var(--cf-shimmer-base)]', className)}
      style={{
        width,
        height,
        borderRadius: typeof customRadius === 'number' ? `${customRadius}px` : radiusMap[shape],
        animation:
          effectiveMode === 'pulse' ? `cf-pulse-soft ${speed}s ease-in-out infinite` : undefined,
      }}
    >
      {effectiveMode === 'shimmer' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${safeHighlight} 50%, transparent 100%)`,
            animation: `${direction === 'rtl' ? 'cf-shimmer-reverse' : 'cf-shimmer'} ${speed}s ease-in-out infinite`,
          }}
        />
      )}
      <span className="sr-only">{label}</span>
    </div>
  );
};

Skeleton.displayName = 'Skeleton';
