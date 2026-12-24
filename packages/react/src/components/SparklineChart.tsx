import * as React from 'react';
import { motion } from 'motion/react';
import { cn, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface SparklinePoint {
  label?: string;
  value: number;
}

export interface SparklineChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: (number | SparklinePoint)[];
  width?: number;
  height?: number;
  strokeWidth?: number;
  curve?: 'linear' | 'smooth';
  showArea?: boolean;
  showPoints?: boolean;
  showMinMax?: boolean;
  showGrid?: boolean;
  gradientFill?: boolean;
  trend?: 'neutral' | 'positive' | 'negative';
  strokeColor?: string;
  fillColor?: string;
  loading?: boolean;
  emptyText?: string;
  summary?: string;
  animate?: boolean;
}

function buildSmoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(2);
    d += ` C ${cx} ${p0.y.toFixed(2)}, ${cx} ${p1.y.toFixed(2)}, ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
  }
  return d;
}

function buildLinearPath(points: { x: number; y: number }[]): string {
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');
}

export const SparklineChart = React.forwardRef<HTMLDivElement, SparklineChartProps>(
  (
    {
      className,
      data,
      width = 220,
      height = 56,
      strokeWidth = 2,
      curve = 'smooth',
      showArea = true,
      showPoints = false,
      showMinMax = false,
      showGrid = false,
      gradientFill = false,
      trend = 'neutral',
      strokeColor,
      fillColor,
      loading = false,
      emptyText = 'No data points',
      summary,
      animate = true,
      ...props
    },
    ref,
  ) => {
    const gradId = React.useId().replace(/:/g, '');
    const reduced = useReducedMotion();
    const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);

    const normalized = React.useMemo<SparklinePoint[]>(
      () => data.map((d, i) => (typeof d === 'number' ? { label: `#${i + 1}`, value: d } : d)),
      [data],
    );

    const defaultStroke =
      trend === 'positive'
        ? 'var(--cf-success)'
        : trend === 'negative'
          ? 'var(--cf-destructive)'
          : 'var(--cf-accent)';

    const safeStroke = sanitizeColor(strokeColor) ?? defaultStroke;
    const safeFill = sanitizeColor(fillColor) ?? safeStroke;

    if (loading) {
      return (
        <div
          ref={ref}
          role="status"
          aria-label="Loading chart"
          className={cn('rounded-lg bg-[var(--cf-surface-muted)]', className)}
          style={{ width: '100%', maxWidth: width, height }}
        />
      );
    }

    if (normalized.length === 0) {
      return (
        <div
          ref={ref}
          role="img"
          aria-label={emptyText}
          className={cn(
            'flex items-center justify-center rounded-lg border border-dashed border-[var(--cf-border)] text-xs text-[var(--cf-muted-fg)]',
            className,
          )}
          style={{ width: '100%', maxWidth: width, height }}
        >
          {emptyText}
        </div>
      );
    }

    const padX = 6;
    const padY = 8;
    const values = normalized.map((p) => p.value);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const span = maxVal - minVal || 1;
    const innerW = Math.max(1, width - padX * 2);
    const innerH = Math.max(1, height - padY * 2);

    const coords = normalized.map((pt, idx) => ({
      x: normalized.length === 1 ? width / 2 : padX + (idx / (normalized.length - 1)) * innerW,
      y: padY + (1 - (pt.value - minVal) / span) * innerH,
      ...pt,
    }));

    const linePath = curve === 'smooth' ? buildSmoothPath(coords) : buildLinearPath(coords);
    const areaPath =
      coords.length > 1
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${(height - padY).toFixed(2)} L ${coords[0].x.toFixed(2)} ${(height - padY).toFixed(2)} Z`
        : '';

    const minIndex = values.indexOf(minVal);
    const maxIndex = values.indexOf(maxVal);

    const accessibleSummary =
      summary ??
      `Sparkline with ${normalized.length} points, minimum ${minVal}, maximum ${maxVal}, latest ${values[values.length - 1]}.`;

    const activePt = hoverIdx !== null ? coords[hoverIdx] : null;

    return (
      <div
        ref={ref}
        className={cn('relative inline-flex flex-col w-full', className)}
        style={{ maxWidth: width }}
        onMouseLeave={() => setHoverIdx(null)}
        {...props}
      >
        <svg
          role="img"
          aria-label={accessibleSummary}
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full overflow-visible"
          style={{ height }}
        >
          <defs>
            {gradientFill && (
              <linearGradient id={`cf-spark-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={safeFill} stopOpacity="0.28" />
                <stop offset="100%" stopColor={safeFill} stopOpacity="0.02" />
              </linearGradient>
            )}
          </defs>

          {showGrid && (
            <g stroke="var(--cf-border)" strokeWidth="1" strokeDasharray="3 3">
              <line x1={padX} y1={padY} x2={width - padX} y2={padY} />
              <line x1={padX} y1={height / 2} x2={width - padX} y2={height / 2} />
              <line x1={padX} y1={height - padY} x2={width - padX} y2={height - padY} />
            </g>
          )}

          {showArea && areaPath && (
            <path
              d={areaPath}
              fill={gradientFill ? `url(#cf-spark-${gradId})` : safeFill}
              fillOpacity={gradientFill ? 1 : 0.12}
            />
          )}

          <motion.path
            d={linePath}
            fill="none"
            stroke={safeStroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={animate && !reduced ? { pathLength: 0, opacity: 0.4 } : false}
            animate={animate && !reduced ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />

          {coords.map((pt, idx) => {
            const isMin = showMinMax && idx === minIndex;
            const isMax = showMinMax && idx === maxIndex;
            const isHovered = hoverIdx === idx;
            const visible = showPoints || isMin || isMax || isHovered;
            return (
              <g key={`${pt.label}-${idx}`}>
                {visible && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 4 : isMin || isMax ? 3.5 : 2.5}
                    fill={isMin ? 'var(--cf-destructive)' : isMax ? 'var(--cf-success)' : safeStroke}
                    stroke="var(--cf-surface)"
                    strokeWidth="1.5"
                  />
                )}
                <rect
                  x={pt.x - Math.max(8, innerW / normalized.length / 2)}
                  y={0}
                  width={Math.max(16, innerW / normalized.length)}
                  height={height}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(idx)}
                />
              </g>
            );
          })}
        </svg>

        {activePt && (
          <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--cf-fg)] shadow-[var(--cf-shadow-subtle)]">
            {activePt.label}: <strong>{activePt.value}</strong>
          </div>
        )}
      </div>
    );
  },
);

SparklineChart.displayName = 'SparklineChart';
