import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  id?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  success?: string;
  required?: boolean;
  optional?: boolean;
  requiredIndicator?: string;
  disabled?: boolean;
  characterCount?: number;
  maxLength?: number;
  layout?: 'vertical' | 'horizontal';
  labelWidth?: number;
  gap?: number;
  hintColor?: string;
  errorColor?: string;
  successColor?: string;
  children: React.ReactNode;
}

export const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(
  (
    {
      className,
      id,
      label,
      description,
      error,
      success,
      required = false,
      optional = false,
      requiredIndicator = '*',
      disabled = false,
      characterCount,
      maxLength,
      layout = 'vertical',
      labelWidth = 160,
      gap = 6,
      hintColor,
      errorColor,
      successColor,
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const autoId = React.useId();
    const fieldId = id ?? `${autoId}-control`;
    const descId = `${fieldId}-description`;
    const errorId = `${fieldId}-error`;
    const successId = `${fieldId}-success`;
    const reduced = useReducedMotion();

    const describedBy = [
      description ? descId : null,
      error ? errorId : null,
      !error && success ? successId : null,
    ]
      .filter(Boolean)
      .join(' ') || undefined;

    const enhancedChild = React.isValidElement<Record<string, unknown>>(children)
      ? React.cloneElement(children, {
          id: children.props.id ?? fieldId,
          'aria-describedby':
            [children.props['aria-describedby'], describedBy].filter(Boolean).join(' ') || undefined,
          'aria-invalid': error ? true : children.props['aria-invalid'],
          'aria-required': required || children.props['aria-required'] || undefined,
          disabled: disabled || children.props.disabled || undefined,
        })
      : children;

    const safeHint = sanitizeColor(hintColor) ?? 'var(--cf-muted-fg)';
    const safeError = sanitizeColor(errorColor) ?? 'var(--cf-destructive)';
    const safeSuccess = sanitizeColor(successColor) ?? 'var(--cf-success)';

    const showCount = typeof characterCount === 'number';
    const isOverLimit = typeof maxLength === 'number' && typeof characterCount === 'number' && characterCount > maxLength;

    return (
      <div
        ref={ref}
        data-disabled={disabled || undefined}
        className={cn(
          'flex w-full',
          layout === 'horizontal'
            ? 'flex-col gap-2 sm:flex-row sm:items-start sm:gap-4'
            : 'flex-col',
          disabled && 'opacity-65',
          className,
        )}
        style={{ gap: layout === 'vertical' ? gap : undefined, ...style }}
        {...props}
      >
        {(label || optional || (showCount && layout === 'vertical')) && (
          <div
            className={cn(
              'flex items-center justify-between gap-2',
              layout === 'horizontal' && 'sm:shrink-0 sm:pt-2',
            )}
            style={layout === 'horizontal' ? { width: labelWidth, maxWidth: '100%' } : undefined}
          >
            {label && (
              <label
                htmlFor={fieldId}
                className="inline-flex items-center gap-1 text-[13px] font-medium leading-snug text-[var(--cf-fg)]"
              >
                <span>{label}</span>
                {required && (
                  <span style={{ color: safeError }} aria-hidden="true">
                    {requiredIndicator}
                  </span>
                )}
                {!required && optional && (
                  <span className="font-normal text-[var(--cf-muted-fg)] text-xs">(Optional)</span>
                )}
              </label>
            )}
            {showCount && layout === 'vertical' && (
              <span
                className={cn('font-mono text-[11px] tabular-nums', isOverLimit ? 'font-medium' : '')}
                style={{ color: isOverLimit ? safeError : safeHint }}
              >
                {characterCount}
                {typeof maxLength === 'number' ? `/${maxLength}` : ''}
              </span>
            )}
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col" style={{ gap: Math.max(4, gap - 1) }}>
          {enhancedChild}

          <div className="min-h-[18px] flex flex-col gap-0.5">
            {description && !error && !success && (
              <p id={descId} className="text-xs leading-relaxed" style={{ color: safeHint }}>
                {description}
              </p>
            )}

            <AnimatePresence mode="wait" initial={false}>
              {error ? (
                <motion.p
                  key="error"
                  id={errorId}
                  role="alert"
                  initial={reduced ? false : { opacity: 0, y: -2 }}
                  animate={reduced ? undefined : { opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-1.5 text-xs leading-snug font-medium"
                  style={{ color: safeError }}
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </motion.p>
              ) : success ? (
                <motion.p
                  key="success"
                  id={successId}
                  role="status"
                  initial={reduced ? false : { opacity: 0, y: -2 }}
                  animate={reduced ? undefined : { opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.14 }}
                  className="inline-flex items-center gap-1.5 text-xs leading-snug font-medium"
                  style={{ color: safeSuccess }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{success}</span>
                </motion.p>
              ) : null}
            </AnimatePresence>

            {showCount && layout === 'horizontal' && (
              <span
                className="font-mono text-[11px] tabular-nums"
                style={{ color: isOverLimit ? safeError : safeHint }}
              >
                {characterCount}
                {typeof maxLength === 'number' ? `/${maxLength}` : ''}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  },
);

FormField.displayName = 'FormField';
