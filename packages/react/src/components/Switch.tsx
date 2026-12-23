import * as React from 'react';
import { motion } from 'motion/react';
import { cn, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg';
  trackColor?: string;
  thumbColor?: string;
  radius?: number;
  glow?: boolean;
}

const dims = {
  sm: { width: 34, height: 20, thumb: 14, pad: 3 },
  md: { width: 44, height: 24, thumb: 18, pad: 3 },
  lg: { width: 54, height: 30, thumb: 22, pad: 4 },
};

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      id,
      className,
      checked,
      defaultChecked = false,
      onCheckedChange,
      label,
      description,
      size = 'md',
      trackColor,
      thumbColor = '#FFFFFF',
      radius = 999,
      glow = false,
      disabled = false,
      ...props
    },
    ref,
  ) => {
    const autoId = React.useId();
    const switchId = id || autoId;
    const reduced = useReducedMotion();
    const [inner, setInner] = React.useState(defaultChecked);
    const [pressing, setPressing] = React.useState(false);

    const isControlled = checked !== undefined;
    const isOn = isControlled ? checked : inner;

    const d = dims[size];
    const activeBg = sanitizeColor(trackColor) ?? 'var(--cf-accent)';
    const safeThumb = sanitizeColor(thumbColor) ?? '#FFFFFF';
    const travel = d.width - d.thumb - d.pad * 2;
    const thumbWidth = pressing && !reduced ? d.thumb + 4 : d.thumb;

    const toggle = () => {
      if (disabled) return;
      const next = !isOn;
      if (!isControlled) setInner(next);
      onCheckedChange?.(next);
    };

    return (
      <div className={cn('inline-flex items-center gap-3', disabled && 'opacity-50', className)}>
        <button
          ref={ref}
          id={switchId}
          type="button"
          role="switch"
          aria-checked={isOn}
          disabled={disabled}
          onClick={toggle}
          onPointerDown={() => setPressing(true)}
          onPointerUp={() => setPressing(false)}
          onPointerLeave={() => setPressing(false)}
          className="relative inline-flex shrink-0 items-center transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--cf-bg)] cursor-pointer disabled:cursor-not-allowed"
          style={{
            width: d.width,
            height: d.height,
            padding: d.pad,
            borderRadius: radius,
            backgroundColor: isOn ? activeBg : 'var(--cf-border-strong)',
            boxShadow: glow && isOn ? 'var(--cf-shadow-glow)' : undefined,
          }}
          {...props}
        >
          <motion.span
            aria-hidden="true"
            animate={{
              x: isOn ? travel - (thumbWidth - d.thumb) : 0,
              width: thumbWidth,
            }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: 'spring', stiffness: 520, damping: 30, mass: 0.7 }
            }
            className="block shadow-sm"
            style={{
              height: d.thumb,
              borderRadius: radius,
              backgroundColor: safeThumb,
            }}
          />
        </button>
        {(label || description) && (
          <label htmlFor={switchId} className="flex flex-col gap-0.5 cursor-pointer select-none leading-snug">
            {label && <span className="text-sm font-medium text-[var(--cf-fg)]">{label}</span>}
            {description && <span className="text-xs text-[var(--cf-muted-fg)]">{description}</span>}
          </label>
        )}
      </div>
    );
  },
);

Switch.displayName = 'Switch';
