import * as React from 'react';
import { motion } from 'motion/react';
import { cn, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface ProgressProps {
  value?: number;
  max?: number;
  mode?: 'linear' | 'circular' | 'segmented' | 'indeterminate';
  segments?: number;
  thickness?: number;
  size?: number;
  label?: string;
  showValue?: boolean;
  color?: string;
  gradient?: boolean;
  className?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  value = 64,
  max = 100,
  mode = 'linear',
  segments = 6,
  thickness = 8,
  size = 92,
  label,
  showValue = true,
  color,
  gradient = false,
  className,
}) => {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(max, value));
  const pct = max > 0 ? Math.round((clamped / max) * 100) : 0;
  const fill = sanitizeColor(color) ?? 'var(--cf-accent)';

  if (mode === 'circular') {
    const r = (size - thickness) / 2;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ - (pct / 100) * circ;
    const gradId = React.useId();

    return (
      <div
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn('inline-flex flex-col items-center gap-2', className)}
      >
        <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            {gradient && (
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#06B6D4" />
                </linearGradient>
              </defs>
            )}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="var(--cf-surface-muted)"
              strokeWidth={thickness}
            />
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={gradient ? `url(#${gradId})` : fill}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeDasharray={circ}
              initial={false}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: reduced ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          {showValue && (
            <span className="absolute font-mono text-sm font-semibold tabular-nums text-[var(--cf-fg)]">
              {pct}%
            </span>
          )}
        </div>
        {label && <span className="text-xs font-medium text-[var(--cf-muted-fg)]">{label}</span>}
      </div>
    );
  }

  if (mode === 'segmented') {
    const filledCount = Math.round((pct / 100) * segments);
    return (
      <div
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn('flex w-full flex-col gap-2', className)}
      >
        {(label || showValue) && (
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--cf-fg)]">{label ?? 'Progress'}</span>
            {showValue && <span className="font-mono tabular-nums text-[var(--cf-muted-fg)]">{pct}%</span>}
          </div>
        )}
        <div className="flex w-full items-center gap-1.5">
          {Array.from({ length: segments }).map((_, idx) => (
            <div
              key={idx}
              className="flex-1 rounded-full transition-colors duration-250"
              style={{
                height: thickness,
                background:
                  idx < filledCount
                    ? gradient
                      ? 'linear-gradient(90deg, #2563EB, #06B6D4)'
                      : fill
                    : 'var(--cf-surface-muted)',
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-label={label ?? 'Progress'}
      aria-valuenow={mode === 'indeterminate' ? undefined : pct}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('flex w-full flex-col gap-2', className)}
    >
      {(label || (showValue && mode !== 'indeterminate')) && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--cf-fg)]">{label ?? 'Progress'}</span>
          {showValue && mode !== 'indeterminate' && (
            <span className="font-mono tabular-nums text-[var(--cf-muted-fg)]">{pct}%</span>
          )}
        </div>
      )}
      <div
        className="relative w-full overflow-hidden rounded-full bg-[var(--cf-surface-muted)]"
        style={{ height: thickness }}
      >
        {mode === 'indeterminate' ? (
          <div
            className="h-full w-1/2 rounded-full"
            style={{
              background: gradient ? 'linear-gradient(90deg, #2563EB, #06B6D4)' : fill,
              animation: reduced ? 'none' : 'cf-indeterminate 1.5s ease-in-out infinite',
            }}
          />
        ) : (
          <motion.div
            className="h-full rounded-full"
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ duration: reduced ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: gradient ? 'linear-gradient(90deg, #2563EB, #06B6D4)' : fill,
            }}
          />
        )}
      </div>
    </div>
  );
};

Progress.displayName = 'Progress';
