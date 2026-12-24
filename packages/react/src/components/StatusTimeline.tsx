import * as React from 'react';
import { motion } from 'motion/react';
import { Check, ChevronDown, Minus, X } from 'lucide-react';
import { cn, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export type StatusStepState = 'completed' | 'current' | 'upcoming' | 'failed' | 'skipped';

export interface StatusTimelineStep {
  id: string;
  label: string;
  status: StatusStepState;
  timestamp?: string;
  description?: string;
  icon?: IconName | React.ReactNode;
  details?: React.ReactNode;
}

export interface StatusTimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  steps: StatusTimelineStep[];
  orientation?: 'horizontal' | 'vertical';
  labelPosition?: 'bottom' | 'right';
  markerSize?: number;
  markerShape?: 'circle' | 'rounded' | 'square';
  connectorThickness?: number;
  spacing?: number;
  completedColor?: string;
  currentColor?: string;
  upcomingColor?: string;
  failedColor?: string;
  animate?: boolean;
}

const STATUS_SR_LABEL: Record<StatusStepState, string> = {
  completed: 'Completed',
  current: 'Current step',
  upcoming: 'Upcoming',
  failed: 'Failed',
  skipped: 'Skipped',
};

export const StatusTimeline = React.forwardRef<HTMLOListElement, StatusTimelineProps>(
  (
    {
      className,
      steps,
      orientation = 'vertical',
      labelPosition = 'bottom',
      markerSize = 28,
      markerShape = 'circle',
      connectorThickness = 2,
      spacing = 20,
      completedColor,
      currentColor,
      upcomingColor,
      failedColor,
      animate = true,
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>({});

    const safeCompleted = sanitizeColor(completedColor) ?? 'var(--cf-success)';
    const safeCurrent = sanitizeColor(currentColor) ?? 'var(--cf-accent)';
    const safeUpcoming = sanitizeColor(upcomingColor) ?? 'var(--cf-border-strong)';
    const safeFailed = sanitizeColor(failedColor) ?? 'var(--cf-destructive)';

    const markerRadius =
      markerShape === 'circle' ? '9999px' : markerShape === 'rounded' ? '8px' : '2px';

    const shouldAnimate = animate && !reduced;

    const getMarkerColors = (status: StatusStepState) => {
      switch (status) {
        case 'completed':
          return { bg: safeCompleted, fg: '#FFFFFF', border: safeCompleted };
        case 'current':
          return { bg: safeCurrent, fg: '#FFFFFF', border: safeCurrent };
        case 'failed':
          return { bg: safeFailed, fg: '#FFFFFF', border: safeFailed };
        case 'skipped':
          return { bg: 'var(--cf-surface-muted)', fg: 'var(--cf-muted-fg)', border: safeUpcoming };
        case 'upcoming':
        default:
          return { bg: 'var(--cf-surface)', fg: 'var(--cf-muted-fg)', border: safeUpcoming };
      }
    };

    const toggleExpand = (id: string) => {
      setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    return (
      <ol
        ref={ref}
        aria-label="Status progression"
        className={cn(
          'flex w-full list-none p-0 m-0',
          orientation === 'horizontal'
            ? 'flex-col gap-4 sm:flex-row sm:items-start sm:gap-0'
            : 'flex-col',
          className,
        )}
        {...props}
      >
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const colors = getMarkerColors(step.status);
          const IconComp = typeof step.icon === 'string' ? resolveIcon(step.icon) : null;
          const expanded = Boolean(expandedIds[step.id]);
          const connectorFilled = step.status === 'completed';

          const markerInner = IconComp ? (
            <IconComp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : step.icon && typeof step.icon !== 'string' ? (
            step.icon
          ) : step.status === 'completed' ? (
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          ) : step.status === 'failed' ? (
            <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          ) : step.status === 'skipped' ? (
            <Minus className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          ) : step.status === 'current' ? (
            <span className="h-2 w-2 rounded-full bg-current" aria-hidden="true" />
          ) : (
            <span className="text-[11px] font-semibold tabular-nums">{index + 1}</span>
          );

          if (orientation === 'horizontal') {
            return (
              <li
                key={step.id}
                aria-current={step.status === 'current' ? 'step' : undefined}
                className={cn(
                  'relative flex min-w-0 flex-1',
                  labelPosition === 'right' ? 'items-start gap-2.5' : 'flex-col items-start sm:items-center',
                )}
              >
                <div
                  className={cn(
                    'flex items-center',
                    labelPosition === 'bottom' ? 'w-full' : 'shrink-0',
                  )}
                >
                  {labelPosition === 'bottom' && (
                    <div
                      className="hidden h-px flex-1 sm:block"
                      style={{
                        height: index === 0 ? 0 : connectorThickness,
                        backgroundColor: index === 0 ? 'transparent' : steps[index - 1]?.status === 'completed' ? safeCompleted : 'var(--cf-border)',
                      }}
                      aria-hidden="true"
                    />
                  )}
                  <motion.div
                    initial={shouldAnimate ? { scale: 0.9, opacity: 0.7 } : false}
                    animate={shouldAnimate ? { scale: 1, opacity: 1 } : undefined}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      'relative z-10 inline-flex shrink-0 items-center justify-center border-2 transition-colors',
                      step.status === 'current' && 'ring-4 ring-[var(--cf-selected)]',
                    )}
                    style={{
                      width: markerSize,
                      height: markerSize,
                      borderRadius: markerRadius,
                      backgroundColor: colors.bg,
                      color: colors.fg,
                      borderColor: colors.border,
                    }}
                  >
                    {markerInner}
                  </motion.div>
                  {labelPosition === 'bottom' && (
                    <div
                      className="hidden flex-1 overflow-hidden sm:block"
                      style={{
                        height: isLast ? 0 : connectorThickness,
                        backgroundColor: isLast ? 'transparent' : 'var(--cf-border)',
                      }}
                      aria-hidden="true"
                    >
                      {!isLast && connectorFilled && (
                        <motion.div
                          initial={shouldAnimate ? { scaleX: 0 } : false}
                          animate={shouldAnimate ? { scaleX: 1 } : undefined}
                          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                          className="h-full w-full origin-left"
                          style={{ backgroundColor: safeCompleted }}
                        />
                      )}
                    </div>
                  )}
                </div>

                <div
                  className={cn(
                    'flex min-w-0 flex-col gap-0.5',
                    labelPosition === 'bottom' ? 'mt-2 sm:px-2 sm:text-center sm:items-center' : 'pr-3',
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-[var(--cf-fg)]">{step.label}</span>
                    <span className="sr-only">({STATUS_SR_LABEL[step.status]})</span>
                  </div>
                  {step.timestamp && (
                    <time className="font-mono text-[10.5px] text-[var(--cf-muted-fg)]">
                      {step.timestamp}
                    </time>
                  )}
                  {step.description && (
                    <p className="text-[11px] leading-relaxed text-[var(--cf-muted-fg)]">
                      {step.description}
                    </p>
                  )}
                </div>
              </li>
            );
          }

          return (
            <li
              key={step.id}
              aria-current={step.status === 'current' ? 'step' : undefined}
              className="relative flex gap-3.5"
              style={{ paddingBottom: isLast ? 0 : spacing }}
            >
              <div className="relative flex flex-col items-center">
                <motion.div
                  initial={shouldAnimate ? { scale: 0.9, opacity: 0.7 } : false}
                  animate={shouldAnimate ? { scale: 1, opacity: 1 } : undefined}
                  transition={{ duration: 0.2 }}
                  className={cn(
                    'relative z-10 inline-flex shrink-0 items-center justify-center border-2 transition-colors',
                    step.status === 'current' && 'ring-4 ring-[var(--cf-selected)]',
                  )}
                  style={{
                    width: markerSize,
                    height: markerSize,
                    borderRadius: markerRadius,
                    backgroundColor: colors.bg,
                    color: colors.fg,
                    borderColor: colors.border,
                  }}
                >
                  {markerInner}
                </motion.div>

                {!isLast && (
                  <div
                    className="relative mt-1 flex-1 overflow-hidden bg-[var(--cf-border)]"
                    style={{ width: connectorThickness, minHeight: 16 }}
                    aria-hidden="true"
                  >
                    {connectorFilled && (
                      <motion.div
                        initial={shouldAnimate ? { scaleY: 0 } : false}
                        animate={shouldAnimate ? { scaleY: 1 } : undefined}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full w-full origin-top"
                        style={{ backgroundColor: safeCompleted }}
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-[var(--cf-fg)]">{step.label}</span>
                    <span className="sr-only">({STATUS_SR_LABEL[step.status]})</span>
                    {step.status === 'failed' && (
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                        style={{ backgroundColor: 'var(--cf-destructive-soft)', color: safeFailed }}
                      >
                        Failed
                      </span>
                    )}
                    {step.status === 'skipped' && (
                      <span className="rounded bg-[var(--cf-surface-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--cf-muted-fg)]">
                        Skipped
                      </span>
                    )}
                  </div>
                  {step.timestamp && (
                    <time className="font-mono text-[11px] tabular-nums text-[var(--cf-muted-fg)]">
                      {step.timestamp}
                    </time>
                  )}
                </div>

                {step.description && (
                  <p className="text-xs leading-relaxed text-[var(--cf-muted-fg)]">{step.description}</p>
                )}

                {step.details && (
                  <div className="mt-1">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => toggleExpand(step.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--cf-accent)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] rounded cursor-pointer"
                    >
                      {expanded ? 'Hide details' : 'View details'}
                      <ChevronDown className={cn('h-3 w-3 transition-transform', expanded && 'rotate-180')} />
                    </button>
                    {expanded && (
                      <div className="mt-1.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface-muted)]/60 p-2.5 text-xs text-[var(--cf-fg)]">
                        {step.details}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    );
  },
);

StatusTimeline.displayName = 'StatusTimeline';
