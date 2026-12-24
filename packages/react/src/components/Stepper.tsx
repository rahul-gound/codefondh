import * as React from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Check } from 'lucide-react';
import { cn, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface StepperStep {
  id: string;
  label: string;
  description?: string;
  optional?: boolean;
  hasError?: boolean;
  content?: React.ReactNode;
}

export interface StepperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  steps: StepperStep[];
  activeStep?: number;
  defaultStep?: number;
  onStepChange?: (stepIndex: number) => void;
  canAdvance?: (currentStep: number) => boolean;
  allowStepClick?: boolean;
  orientation?: 'horizontal' | 'vertical';
  markerShape?: 'circle' | 'rounded' | 'square';
  markerSize?: number;
  connectorThickness?: number;
  spacing?: number;
  completedColor?: string;
  activeColor?: string;
  showProgressBar?: boolean;
  showNavigation?: boolean;
  nextLabel?: string;
  backLabel?: string;
  finishLabel?: string;
  onFinish?: () => void;
}

export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(
  (
    {
      className,
      steps,
      activeStep,
      defaultStep = 0,
      onStepChange,
      canAdvance,
      allowStepClick = false,
      orientation = 'horizontal',
      markerShape = 'circle',
      markerSize = 28,
      connectorThickness = 2,
      spacing = 16,
      completedColor,
      activeColor,
      showProgressBar = true,
      showNavigation = true,
      nextLabel = 'Continue',
      backLabel = 'Back',
      finishLabel = 'Finish',
      onFinish,
      ...props
    },
    ref,
  ) => {
    const reduced = useReducedMotion();
    const [innerStep, setInnerStep] = React.useState(defaultStep);
    const current = Math.min(Math.max(0, activeStep ?? innerStep), Math.max(0, steps.length - 1));

    const safeCompleted = sanitizeColor(completedColor) ?? 'var(--cf-success)';
    const safeActive = sanitizeColor(activeColor) ?? 'var(--cf-accent)';
    const markerRadius =
      markerShape === 'circle' ? '9999px' : markerShape === 'rounded' ? '8px' : '2px';

    const goTo = (index: number) => {
      const clamped = Math.min(Math.max(0, index), steps.length - 1);
      if (clamped > current && canAdvance && !canAdvance(current)) return;
      if (activeStep === undefined) setInnerStep(clamped);
      onStepChange?.(clamped);
    };

    const handleNext = () => {
      if (canAdvance && !canAdvance(current)) return;
      if (current >= steps.length - 1) {
        onFinish?.();
        return;
      }
      goTo(current + 1);
    };

    const progressPct = steps.length <= 1 ? 100 : Math.round((current / (steps.length - 1)) * 100);
    const activeItem = steps[current];

    return (
      <div ref={ref} className={cn('flex w-full flex-col gap-5', className)} {...props}>
        {showProgressBar && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[11px] text-[var(--cf-muted-fg)] tabular-nums">
              <span>
                Step {current + 1} of {steps.length}
              </span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--cf-surface-muted)]">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: safeActive }}
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: reduced ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        )}

        <ol
          aria-label="Workflow steps"
          className={cn(
            'flex list-none p-0 m-0',
            orientation === 'horizontal'
              ? 'flex-col gap-3 sm:flex-row sm:items-start sm:gap-0'
              : 'flex-col',
          )}
        >
          {steps.map((step, idx) => {
            const isCompleted = idx < current && !step.hasError;
            const isActive = idx === current;
            const isError = Boolean(step.hasError);
            const isLast = idx === steps.length - 1;

            const bg = isError
              ? 'var(--cf-destructive)'
              : isCompleted
                ? safeCompleted
                : isActive
                  ? safeActive
                  : 'var(--cf-surface)';
            const fg = isError || isCompleted || isActive ? '#FFFFFF' : 'var(--cf-muted-fg)';
            const border = isError
              ? 'var(--cf-destructive)'
              : isCompleted
                ? safeCompleted
                : isActive
                  ? safeActive
                  : 'var(--cf-border-strong)';

            const markerNode = (
              <span
                className={cn(
                  'relative z-10 inline-flex shrink-0 items-center justify-center border-2 text-xs font-semibold tabular-nums transition-colors',
                  isActive && 'ring-4 ring-[var(--cf-selected)]',
                )}
                style={{
                  width: markerSize,
                  height: markerSize,
                  borderRadius: markerRadius,
                  backgroundColor: bg,
                  color: fg,
                  borderColor: border,
                }}
              >
                {isError ? (
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                ) : isCompleted ? (
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                ) : (
                  idx + 1
                )}
              </span>
            );

            return (
              <li
                key={step.id}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'relative flex min-w-0',
                  orientation === 'horizontal'
                    ? 'flex-1 items-center gap-2.5 sm:flex-col sm:items-center sm:text-center'
                    : 'gap-3',
                )}
                style={orientation === 'vertical' && !isLast ? { paddingBottom: spacing } : undefined}
              >
                {orientation === 'horizontal' ? (
                  <div className="flex items-center sm:w-full">
                    <div
                      className="hidden flex-1 sm:block"
                      style={{
                        height: idx === 0 ? 0 : connectorThickness,
                        backgroundColor: idx === 0 ? 'transparent' : idx <= current ? safeCompleted : 'var(--cf-border)',
                      }}
                      aria-hidden="true"
                    />
                    {allowStepClick ? (
                      <button
                        type="button"
                        onClick={() => goTo(idx)}
                        className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer"
                      >
                        {markerNode}
                      </button>
                    ) : (
                      markerNode
                    )}
                    <div
                      className="hidden flex-1 sm:block"
                      style={{
                        height: isLast ? 0 : connectorThickness,
                        backgroundColor: isLast ? 'transparent' : idx < current ? safeCompleted : 'var(--cf-border)',
                      }}
                      aria-hidden="true"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    {allowStepClick ? (
                      <button
                        type="button"
                        onClick={() => goTo(idx)}
                        className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer"
                      >
                        {markerNode}
                      </button>
                    ) : (
                      markerNode
                    )}
                    {!isLast && (
                      <div
                        className="mt-1 flex-1"
                        style={{
                          width: connectorThickness,
                          minHeight: 16,
                          backgroundColor: idx < current ? safeCompleted : 'var(--cf-border)',
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                )}

                <div className={cn('flex min-w-0 flex-col gap-0.5', orientation === 'horizontal' && 'sm:mt-2 sm:px-1.5')}>
                  <div className="flex flex-wrap items-center gap-1.5 sm:justify-center">
                    <span
                      className={cn(
                        'text-xs font-semibold',
                        isActive ? 'text-[var(--cf-fg)]' : 'text-[var(--cf-muted-fg)]',
                      )}
                    >
                      {step.label}
                    </span>
                    {step.optional && (
                      <span className="text-[10px] font-normal text-[var(--cf-muted-fg)]">(Optional)</span>
                    )}
                  </div>
                  {step.description && (
                    <span className="text-[11px] leading-relaxed text-[var(--cf-muted-fg)]">
                      {step.description}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {activeItem?.content && (
          <motion.div
            key={activeItem.id}
            initial={reduced ? false : { opacity: 0, y: 4 }}
            animate={reduced ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-4 text-sm text-[var(--cf-fg)]"
          >
            {activeItem.content}
          </motion.div>
        )}

        {showNavigation && (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              disabled={current === 0}
              onClick={() => goTo(current - 1)}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[var(--cf-border)] bg-[var(--cf-surface)] px-4 text-xs font-medium text-[var(--cf-fg)] hover:bg-[var(--cf-hover)] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              {backLabel}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-[var(--cf-primary)] px-4 text-xs font-medium text-[var(--cf-primary-fg)] hover:opacity-92 cursor-pointer"
            >
              {current >= steps.length - 1 ? finishLabel : nextLabel}
            </button>
          </div>
        )}
      </div>
    );
  },
);

Stepper.displayName = 'Stepper';
