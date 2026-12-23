import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  description?: string;
  error?: string;
  variant?: 'outlined' | 'filled' | 'underlined' | 'floating';
  size?: 'sm' | 'md' | 'lg';
  shape?: ShapePreset;
  customRadius?: number;
  icon?: IconName | React.ReactNode;
  iconPosition?: 'left' | 'right';
  background?: string;
  borderColor?: string;
  focusColor?: string;
  width?: string;
}

const sizeClasses = {
  sm: 'h-9 text-[13px]',
  md: 'h-10.5 text-sm',
  lg: 'h-12 text-[15px]',
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      className,
      label,
      description,
      error,
      variant = 'outlined',
      size = 'md',
      shape = 'rounded',
      customRadius,
      icon,
      iconPosition = 'left',
      background,
      borderColor,
      focusColor,
      width,
      value,
      defaultValue,
      placeholder,
      disabled,
      onFocus,
      onBlur,
      onChange,
      style,
      ...props
    },
    ref,
  ) => {
    const autoId = React.useId();
    const inputId = id || autoId;
    const descId = `${inputId}-desc`;
    const errId = `${inputId}-err`;
    const reduced = useReducedMotion();

    const [focused, setFocused] = React.useState(false);
    const [innerVal, setInnerVal] = React.useState(String(defaultValue ?? ''));
    const isControlled = value !== undefined;
    const currentVal = isControlled ? String(value) : innerVal;
    const hasValue = currentVal.length > 0;
    const floatUp = variant === 'floating' && (focused || hasValue);

    const IconComponent = typeof icon === 'string' ? resolveIcon(icon) : null;
    const renderedIcon = IconComponent ? (
      <IconComponent className="h-4 w-4 shrink-0 text-[var(--cf-muted-fg)]" aria-hidden="true" />
    ) : (
      icon || null
    );

    const safeBg = sanitizeColor(background);
    const safeBorder = sanitizeColor(borderColor);
    const safeFocus = sanitizeColor(focusColor) ?? 'var(--cf-ring)';

    const borderStyle = error
      ? 'var(--cf-destructive)'
      : focused
        ? safeFocus
        : safeBorder ?? 'var(--cf-input)';

    return (
      <div className={cn('flex flex-col gap-1.5', width ? '' : 'w-full')} style={{ width: width || undefined }}>
        {label && variant !== 'floating' && (
          <label htmlFor={inputId} className="text-[13px] font-medium text-[var(--cf-fg)]">
            {label}
          </label>
        )}
        <div
          className={cn(
            'relative flex items-center transition-all duration-200',
            sizeClasses[size],
            variant === 'outlined' && 'border bg-[var(--cf-surface)] px-3',
            variant === 'filled' && 'border border-transparent bg-[var(--cf-surface-muted)] px-3',
            variant === 'underlined' && 'border-b rounded-none bg-transparent px-1',
            variant === 'floating' && 'border bg-[var(--cf-surface)] px-3 pt-2.5',
            disabled && 'opacity-55 cursor-not-allowed',
            className,
          )}
          style={
            {
              borderRadius: variant === 'underlined' ? '0px' : resolveRadius(shape, customRadius),
              borderColor: borderStyle,
              boxShadow:
                focused && variant !== 'underlined'
                  ? error
                    ? '0 0 0 3px rgba(225, 29, 72, 0.16)'
                    : '0 0 0 3px rgba(37, 99, 235, 0.14)'
                  : undefined,
              ...(safeBg ? { backgroundColor: safeBg } : {}),
              ...style,
            } as React.CSSProperties
          }
        >
          {iconPosition === 'left' && renderedIcon && <span className="mr-2 flex items-center">{renderedIcon}</span>}

          <div className="relative flex-1 flex items-center h-full">
            {variant === 'floating' && label && (
              <motion.label
                htmlFor={inputId}
                animate={
                  reduced
                    ? undefined
                    : floatUp
                      ? { y: -11, scale: 0.78, opacity: 0.9 }
                      : { y: 0, scale: 1, opacity: 0.72 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute left-0 origin-left text-sm font-medium text-[var(--cf-muted-fg)]"
              >
                {label}
              </motion.label>
            )}
            <input
              ref={ref}
              id={inputId}
              disabled={disabled}
              value={isControlled ? value : undefined}
              defaultValue={!isControlled ? defaultValue : undefined}
              placeholder={variant === 'floating' && !focused ? '' : placeholder}
              aria-invalid={Boolean(error) || undefined}
              aria-describedby={
                [error ? errId : null, description ? descId : null].filter(Boolean).join(' ') || undefined
              }
              className="w-full h-full bg-transparent text-[var(--cf-fg)] placeholder:text-[var(--cf-muted-fg)]/70 focus:outline-none disabled:cursor-not-allowed"
              onFocus={(e) => {
                setFocused(true);
                onFocus?.(e);
              }}
              onBlur={(e) => {
                setFocused(false);
                onBlur?.(e);
              }}
              onChange={(e) => {
                if (!isControlled) setInnerVal(e.target.value);
                onChange?.(e);
              }}
              {...props}
            />
          </div>

          {iconPosition === 'right' && renderedIcon && <span className="ml-2 flex items-center">{renderedIcon}</span>}
        </div>

        <AnimatePresence mode="wait">
          {error ? (
            <motion.p
              key="error"
              id={errId}
              role="alert"
              initial={reduced ? false : { opacity: 0, y: -3, x: -4 }}
              animate={reduced ? undefined : { opacity: 1, y: 0, x: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -2 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="text-xs font-medium text-[var(--cf-destructive)]"
            >
              {error}
            </motion.p>
          ) : description ? (
            <p key="desc" id={descId} className="text-xs text-[var(--cf-muted-fg)]">
              {description}
            </p>
          ) : null}
        </AnimatePresence>
      </div>
    );
  },
);

Input.displayName = 'Input';
