import * as React from 'react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  description?: string;
  error?: string;
  minHeight?: number;
  maxHeight?: number;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
  autoGrow?: boolean;
  showCount?: boolean;
  showWordCount?: boolean;
  shape?: ShapePreset;
  customRadius?: number;
  background?: string;
  borderColor?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      id,
      className,
      label,
      description,
      error,
      minHeight = 96,
      maxHeight = 280,
      resize = 'vertical',
      autoGrow = true,
      showCount = false,
      showWordCount = false,
      shape = 'rounded',
      customRadius,
      background,
      borderColor,
      value,
      defaultValue,
      maxLength,
      onChange,
      style,
      ...props
    },
    ref,
  ) => {
    const autoId = React.useId();
    const areaId = id || autoId;
    const descId = `${areaId}-desc`;
    const errId = `${areaId}-err`;
    const innerRef = React.useRef<HTMLTextAreaElement | null>(null);
    const [focused, setFocused] = React.useState(false);
    const [innerVal, setInnerVal] = React.useState(String(defaultValue ?? ''));
    const isControlled = value !== undefined;
    const text = isControlled ? String(value) : innerVal;

    const words = text.trim() ? text.trim().split(/\s+/).length : 0;

    const syncHeight = React.useCallback(() => {
      if (!autoGrow || !innerRef.current) return;
      innerRef.current.style.height = 'auto';
      const next = Math.min(maxHeight, Math.max(minHeight, innerRef.current.scrollHeight));
      innerRef.current.style.height = `${next}px`;
    }, [autoGrow, maxHeight, minHeight]);

    React.useEffect(() => {
      syncHeight();
    }, [text, syncHeight]);

    const safeBg = sanitizeColor(background);
    const safeBorder = sanitizeColor(borderColor);

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label htmlFor={areaId} className="text-[13px] font-medium text-[var(--cf-fg)]">
            {label}
          </label>
        )}
        <textarea
          ref={(node) => {
            innerRef.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
          }}
          id={areaId}
          value={isControlled ? value : undefined}
          defaultValue={!isControlled ? defaultValue : undefined}
          maxLength={maxLength}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={
            [error ? errId : null, description ? descId : null].filter(Boolean).join(' ') || undefined
          }
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          onChange={(e) => {
            if (!isControlled) setInnerVal(e.target.value);
            syncHeight();
            onChange?.(e);
          }}
          className={cn(
            'w-full border bg-[var(--cf-surface)] px-3 py-2.5 text-sm leading-relaxed text-[var(--cf-fg)] placeholder:text-[var(--cf-muted-fg)]/70 transition-all duration-200 focus:outline-none disabled:opacity-55 disabled:cursor-not-allowed',
            className,
          )}
          style={{
            borderRadius: resolveRadius(shape, customRadius),
            borderColor: error
              ? 'var(--cf-destructive)'
              : focused
                ? 'var(--cf-ring)'
                : safeBorder ?? 'var(--cf-input)',
            boxShadow: focused
              ? error
                ? '0 0 0 3px rgba(225, 29, 72, 0.16)'
                : '0 0 0 3px rgba(37, 99, 235, 0.14)'
              : undefined,
            minHeight,
            maxHeight,
            resize: autoGrow ? 'none' : resize,
            ...(safeBg ? { backgroundColor: safeBg } : {}),
            ...style,
          }}
          {...props}
        />
        {(error || description || showCount || showWordCount) && (
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="min-w-0">
              {error ? (
                <p id={errId} role="alert" className="font-medium text-[var(--cf-destructive)]">
                  {error}
                </p>
              ) : description ? (
                <p id={descId} className="text-[var(--cf-muted-fg)]">
                  {description}
                </p>
              ) : null}
            </div>
            {(showCount || showWordCount) && (
              <span className="shrink-0 tabular-nums text-[var(--cf-muted-fg)]">
                {showWordCount ? `${words} ${words === 1 ? 'word' : 'words'}` : ''}
                {showWordCount && showCount ? ' · ' : ''}
                {showCount ? `${text.length}${maxLength ? `/${maxLength}` : ''} chars` : ''}
              </span>
            )}
          </div>
        )}
      </div>
    );
  },
);

Textarea.displayName = 'Textarea';
