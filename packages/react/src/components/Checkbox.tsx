import * as React from 'react';
import { motion } from 'motion/react';
import { cn, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  label?: string;
  description?: string;
  shape?: 'square' | 'rounded' | 'circle';
  size?: 'sm' | 'md' | 'lg';
  accentColor?: string;
  labelGap?: number;
}

const boxSize = {
  sm: 16,
  md: 20,
  lg: 24,
};

const radiusMap = {
  square: '2px',
  rounded: '6px',
  circle: '9999px',
};

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      id,
      className,
      label,
      description,
      shape = 'rounded',
      size = 'md',
      accentColor,
      labelGap = 10,
      checked,
      defaultChecked,
      disabled,
      onChange,
      ...props
    },
    ref,
  ) => {
    const autoId = React.useId();
    const inputId = id || autoId;
    const reduced = useReducedMotion();
    const [innerChecked, setInnerChecked] = React.useState(Boolean(defaultChecked));
    const isControlled = checked !== undefined;
    const isChecked = isControlled ? Boolean(checked) : innerChecked;

    const px = boxSize[size];
    const fill = sanitizeColor(accentColor) ?? 'var(--cf-accent)';

    return (
      <label
        htmlFor={inputId}
        className={cn(
          'inline-flex items-start select-none cursor-pointer',
          disabled && 'opacity-50 cursor-not-allowed',
          className,
        )}
        style={{ gap: labelGap }}
      >
        <span className="relative inline-flex shrink-0 items-center justify-center pt-0.5">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={isControlled ? checked : undefined}
            defaultChecked={!isControlled ? defaultChecked : undefined}
            disabled={disabled}
            onChange={(e) => {
              if (!isControlled) setInnerChecked(e.target.checked);
              onChange?.(e);
            }}
            className="peer sr-only"
            {...props}
          />
          <motion.span
            aria-hidden="true"
            animate={
              reduced
                ? undefined
                : isChecked
                  ? { scale: [1, 1.09, 1] }
                  : { scale: 1 }
            }
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center border transition-colors duration-180 peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--cf-ring)] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[var(--cf-bg)]"
            style={{
              width: px,
              height: px,
              borderRadius: radiusMap[shape],
              backgroundColor: isChecked ? fill : 'var(--cf-surface)',
              borderColor: isChecked ? fill : 'var(--cf-border-strong)',
            }}
          >
            <svg
              width={px * 0.68}
              height={px * 0.68}
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <motion.path
                d="M3.2 8.4L6.4 11.6L12.8 4.8"
                stroke="#FFFFFF"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={false}
                animate={{ pathLength: isChecked ? 1 : 0, opacity: isChecked ? 1 : 0 }}
                transition={{ duration: reduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
          </motion.span>
        </span>
        {(label || description) && (
          <span className="flex flex-col gap-0.5 leading-snug">
            {label && <span className="text-sm font-medium text-[var(--cf-fg)]">{label}</span>}
            {description && <span className="text-xs text-[var(--cf-muted-fg)]">{description}</span>}
          </span>
        )}
      </label>
    );
  },
);

Checkbox.displayName = 'Checkbox';
