import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import type { ShapePreset, ShadowPreset } from '@codefondh/tokens';
import { cn, resolveRadius, resolveShadow } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface DialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: number;
  backdropBlur?: number;
  backdropOpacity?: number;
  shape?: ShapePreset;
  customRadius?: number;
  shadow?: ShadowPreset;
  entrance?: 'scale' | 'slide' | 'fade';
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  maxWidth = 460,
  backdropBlur = 6,
  backdropOpacity = 0.45,
  shape = 'squircle',
  customRadius,
  shadow = 'elevated',
  entrance = 'scale',
}) => {
  const reduced = useReducedMotion();

  const initial = reduced
    ? false
    : entrance === 'fade'
      ? { opacity: 0 }
      : entrance === 'slide'
        ? { opacity: 0, y: 18 }
        : { opacity: 0, scale: 0.95, y: 8 };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className="fixed inset-0 z-50"
          style={{
            backgroundColor: `rgba(9, 9, 11, ${backdropOpacity})`,
            backdropFilter: backdropBlur > 0 ? `blur(${backdropBlur}px)` : undefined,
          }}
        />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 outline-none"
          style={{ maxWidth }}
        >
          <motion.div
            initial={initial}
            animate={reduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative border border-[var(--cf-border-strong)] bg-[var(--cf-card)] p-6 text-[var(--cf-card-fg)]"
            style={{
              borderRadius: resolveRadius(shape, customRadius),
              boxShadow: resolveShadow(shadow),
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <DialogPrimitive.Title className="text-base font-semibold tracking-tight text-[var(--cf-fg)]">
                  {title}
                </DialogPrimitive.Title>
                {description && (
                  <DialogPrimitive.Description className="text-sm leading-relaxed text-[var(--cf-muted-fg)]">
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
              <DialogPrimitive.Close
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--cf-muted-fg)] transition-colors hover:bg-[var(--cf-surface-muted)] hover:text-[var(--cf-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>
            {children && <div className={cn('mt-4 text-sm')}>{children}</div>}
            {footer && <div className="mt-6 flex items-center justify-end gap-2">{footer}</div>}
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

Dialog.displayName = 'Dialog';
