import * as React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn, sanitizeColor } from '../utilities/cn';

export interface TooltipProps {
  children: React.ReactNode;
  content: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  delayDuration?: number;
  sideOffset?: number;
  showArrow?: boolean;
  maxWidth?: number;
  background?: string;
  foreground?: string;
}

export const TooltipProvider = TooltipPrimitive.Provider;

export const Tooltip: React.FC<TooltipProps> = ({
  children,
  content,
  side = 'top',
  delayDuration = 220,
  sideOffset = 8,
  showArrow = true,
  maxWidth = 240,
  background,
  foreground,
}) => {
  const safeBg = sanitizeColor(background) ?? 'var(--cf-primary)';
  const safeFg = sanitizeColor(foreground) ?? 'var(--cf-primary-fg)';

  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={sideOffset}
            className={cn(
              'z-50 rounded-lg px-3 py-1.5 text-xs font-medium shadow-md transition-opacity duration-150',
              'data-[state=delayed-open]:animate-in data-[state=closed]:animate-out',
            )}
            style={{
              maxWidth,
              backgroundColor: safeBg,
              color: safeFg,
              boxShadow: 'var(--cf-shadow-medium)',
            }}
          >
            {content}
            {showArrow && <TooltipPrimitive.Arrow style={{ fill: safeBg }} />}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
};

Tooltip.displayName = 'Tooltip';
