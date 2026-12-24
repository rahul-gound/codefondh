import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export type DrawerSide = 'right' | 'left' | 'top' | 'bottom';

export interface DrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onConfirmClose?: () => boolean | Promise<boolean>;
  trigger?: React.ReactNode;
  side?: DrawerSide;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
  height?: number;
  overlayOpacity?: number;
  showHandle?: boolean;
  showCloseButton?: boolean;
  shape?: ShapePreset;
  customRadius?: number;
  surface?: string;
  borderColor?: string;
  headerPadding?: number;
  className?: string;
}

export const Drawer: React.FC<DrawerProps> = ({
  open,
  defaultOpen = false,
  onOpenChange,
  onConfirmClose,
  trigger,
  side = 'right',
  title,
  description,
  children,
  footer,
  width = 420,
  height = 360,
  overlayOpacity = 0.45,
  showHandle = false,
  showCloseButton = true,
  shape = 'none',
  customRadius,
  surface,
  borderColor,
  headerPadding = 20,
  className,
}) => {
  const reduced = useReducedMotion();
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen);
  const isOpen = open !== undefined ? open : innerOpen;

  const setOpenSafe = React.useCallback(
    async (next: boolean) => {
      if (!next && onConfirmClose) {
        const ok = await onConfirmClose();
        if (!ok) return;
      }
      if (open === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [onConfirmClose, onOpenChange, open],
  );

  const isHorizontal = side === 'left' || side === 'right';
  const offset = side === 'right' ? { x: '100%' } : side === 'left' ? { x: '-100%' } : side === 'top' ? { y: '-100%' } : { y: '100%' };

  const positionClass =
    side === 'right'
      ? 'right-0 top-0 bottom-0 border-l'
      : side === 'left'
        ? 'left-0 top-0 bottom-0 border-r'
        : side === 'top'
          ? 'left-0 right-0 top-0 border-b'
          : 'left-0 right-0 bottom-0 border-t';

  const safeSurface = sanitizeColor(surface);
  const safeBorder = sanitizeColor(borderColor);

  const resolvedRadius = resolveRadius(shape, customRadius);
  const cornerRadiusStyle: React.CSSProperties =
    shape === 'none'
      ? {}
      : side === 'right'
        ? { borderTopLeftRadius: resolvedRadius, borderBottomLeftRadius: resolvedRadius }
        : side === 'left'
          ? { borderTopRightRadius: resolvedRadius, borderBottomRightRadius: resolvedRadius }
          : side === 'top'
            ? { borderBottomLeftRadius: resolvedRadius, borderBottomRightRadius: resolvedRadius }
            : { borderTopLeftRadius: resolvedRadius, borderTopRightRadius: resolvedRadius };

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={setOpenSafe}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className="fixed inset-0 z-50"
          style={{ backgroundColor: `rgba(9, 9, 11, ${overlayOpacity})` }}
        />
        <DialogPrimitive.Content
          onEscapeKeyDown={(e) => {
            if (onConfirmClose) {
              e.preventDefault();
              void setOpenSafe(false);
            }
          }}
          onPointerDownOutside={(e) => {
            if (onConfirmClose) {
              e.preventDefault();
              void setOpenSafe(false);
            }
          }}
          className={cn('fixed z-50 outline-none', positionClass, 'border-transparent')}
          style={{
            width: isHorizontal ? `min(${width}px, 100vw)` : '100vw',
            height: isHorizontal ? '100dvh' : `min(${height}px, 85dvh)`,
          }}
        >
          <motion.div
            initial={reduced ? false : offset}
            animate={reduced ? undefined : { x: 0, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'flex h-full w-full flex-col bg-[var(--cf-surface)] text-[var(--cf-fg)] shadow-[var(--cf-shadow-elevated)]',
              side === 'right' && 'border-l border-[var(--cf-border-strong)]',
              side === 'left' && 'border-r border-[var(--cf-border-strong)]',
              side === 'top' && 'border-b border-[var(--cf-border-strong)]',
              side === 'bottom' && 'border-t border-[var(--cf-border-strong)]',
              className,
            )}
            style={{
              ...cornerRadiusStyle,
              ...(safeSurface ? { backgroundColor: safeSurface } : {}),
              ...(safeBorder ? { borderColor: safeBorder } : {}),
            }}
          >
            {showHandle && (side === 'bottom' || side === 'top') && (
              <div className="flex justify-center pt-2.5">
                <span className="h-1 w-10 rounded-full bg-[var(--cf-border-strong)]" aria-hidden="true" />
              </div>
            )}

            <div
              className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--cf-border)]"
              style={{ padding: headerPadding }}
            >
              <div className="flex min-w-0 flex-col gap-1">
                <DialogPrimitive.Title className="text-base font-semibold tracking-tight text-[var(--cf-fg)]">
                  {title}
                </DialogPrimitive.Title>
                {description && (
                  <DialogPrimitive.Description className="text-xs leading-relaxed text-[var(--cf-muted-fg)]">
                    {description}
                  </DialogPrimitive.Description>
                )}
              </div>
              {showCloseButton && (
                <DialogPrimitive.Close
                  aria-label="Close drawer"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--cf-muted-fg)] transition-colors hover:bg-[var(--cf-hover)] hover:text-[var(--cf-fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--cf-ring)] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </DialogPrimitive.Close>
              )}
            </div>

            <div className="flex-1 overflow-y-auto" style={{ padding: headerPadding }}>
              {children}
            </div>

            {footer && (
              <div
                className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-[var(--cf-border)] bg-[var(--cf-surface)]"
                style={{ padding: headerPadding }}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

Drawer.displayName = 'Drawer';
