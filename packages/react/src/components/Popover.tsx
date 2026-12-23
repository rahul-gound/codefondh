import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { motion } from 'motion/react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface PopoverProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
  width?: number;
  showArrow?: boolean;
  shape?: ShapePreset;
  customRadius?: number;
  transitionPreset?: 'spring' | 'fade' | 'scale';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const Popover: React.FC<PopoverProps> = ({
  trigger,
  children,
  side = 'bottom',
  align = 'center',
  sideOffset = 10,
  width = 280,
  showArrow = true,
  shape = 'rounded',
  customRadius,
  transitionPreset = 'spring',
  open,
  onOpenChange,
}) => {
  const reduced = useReducedMotion();

  const initial = reduced
    ? false
    : transitionPreset === 'fade'
      ? { opacity: 0 }
      : transitionPreset === 'scale'
        ? { opacity: 0, scale: 0.94 }
        : { opacity: 0, scale: 0.93, y: side === 'top' ? 6 : -6 };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content side={side} align={align} sideOffset={sideOffset} asChild>
          <motion.div
            initial={initial}
            animate={reduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
            transition={
              transitionPreset === 'spring'
                ? { type: 'spring', stiffness: 420, damping: 28 }
                : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }
            }
            className={cn(
              'z-50 border border-[var(--cf-border-strong)] bg-[var(--cf-popover)] p-4 text-sm text-[var(--cf-popover-fg)] outline-none',
            )}
            style={{
              width,
              borderRadius: resolveRadius(shape, customRadius),
              boxShadow: 'var(--cf-shadow-elevated)',
            }}
          >
            {children}
            {showArrow && (
              <PopoverPrimitive.Arrow className="fill-[var(--cf-popover)]" />
            )}
          </motion.div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
};

Popover.displayName = 'Popover';
