import * as React from 'react';
import { cn, sanitizeColor } from '../utilities/cn';

export interface ResizablePanelsProps extends React.HTMLAttributes<HTMLDivElement> {
  first: React.ReactNode;
  second: React.ReactNode;
  direction?: 'horizontal' | 'vertical';
  defaultSize?: number; // percentage 0-100 for first panel
  size?: number;        // controlled percentage
  onSizeChange?: (size: number) => void;
  minSize?: number;     // percentage
  maxSize?: number;     // percentage
  dividerWidth?: number;
  handleColor?: string;
  activeHandleColor?: string;
  height?: number;
  ariaLabel?: string;
}

export const ResizablePanels = React.forwardRef<HTMLDivElement, ResizablePanelsProps>(
  (
    {
      className,
      first,
      second,
      direction = 'horizontal',
      defaultSize = 50,
      size,
      onSizeChange,
      minSize = 20,
      maxSize = 80,
      dividerWidth = 8,
      handleColor,
      activeHandleColor,
      height = 240,
      ariaLabel = 'Resize panels',
      style,
      ...props
    },
    ref,
  ) => {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [innerSize, setInnerSize] = React.useState(defaultSize);
    const [dragging, setDragging] = React.useState(false);

    const clamp = React.useCallback(
      (val: number) => Math.min(Math.max(minSize, val), maxSize),
      [maxSize, minSize],
    );

    const currentSize = clamp(size !== undefined ? size : innerSize);

    const commit = React.useCallback(
      (next: number) => {
        const clamped = Math.round(clamp(next));
        if (size === undefined) setInnerSize(clamped);
        onSizeChange?.(clamped);
      },
      [clamp, onSizeChange, size],
    );

    const isHorizontal = direction === 'horizontal';

    const startDrag = (e: React.PointerEvent) => {
      e.preventDefault();
      setDragging(true);
      const container = containerRef.current;
      if (!container) return;

      const onMove = (ev: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        const pct = isHorizontal
          ? ((ev.clientX - rect.left) / rect.width) * 100
          : ((ev.clientY - rect.top) / rect.height) * 100;
        commit(pct);
      };

      const onUp = () => {
        setDragging(false);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      const step = e.shiftKey ? 10 : 2;
      if (isHorizontal) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          commit(currentSize - step);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          commit(currentSize + step);
        }
      } else {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          commit(currentSize - step);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          commit(currentSize + step);
        }
      }
      if (e.key === 'Home') {
        e.preventDefault();
        commit(minSize);
      } else if (e.key === 'End') {
        e.preventDefault();
        commit(maxSize);
      }
    };

    const safeHandle = sanitizeColor(handleColor) ?? 'var(--cf-border)';
    const safeActive = sanitizeColor(activeHandleColor) ?? 'var(--cf-accent)';

    return (
      <div
        ref={(node) => {
          containerRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        className={cn(
          'flex w-full overflow-hidden rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)]',
          isHorizontal ? 'flex-col sm:flex-row' : 'flex-col',
          dragging && 'select-none',
          className,
        )}
        style={{ minHeight: height, ...style }}
        {...props}
      >
        <div
          className="min-h-0 min-w-0 overflow-auto"
          style={
            isHorizontal
              ? { flexBasis: `${currentSize}%`, flexGrow: 0, flexShrink: 0 }
              : { flexBasis: `${currentSize}%`, height: `${currentSize}%`, flexGrow: 0, flexShrink: 0 }
          }
        >
          {first}
        </div>

        <div
          role="separator"
          tabIndex={0}
          aria-label={ariaLabel}
          aria-orientation={isHorizontal ? 'vertical' : 'horizontal'}
          aria-valuemin={minSize}
          aria-valuemax={maxSize}
          aria-valuenow={currentSize}
          onPointerDown={startDrag}
          onKeyDown={handleKeyDown}
          onDoubleClick={() => commit(defaultSize)}
          className={cn(
            'group relative flex shrink-0 items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--cf-ring)]',
            isHorizontal
              ? 'h-2 w-full cursor-row-resize sm:h-auto sm:cursor-col-resize'
              : 'w-full cursor-row-resize',
          )}
          style={{
            [isHorizontal ? 'width' : 'height']: dividerWidth,
            backgroundColor: dragging ? 'var(--cf-accent-soft)' : 'var(--cf-surface-muted)',
          }}
        >
          <span
            aria-hidden="true"
            className={cn(
              'rounded-full transition-colors',
              isHorizontal ? 'h-0.5 w-8 sm:h-8 sm:w-0.5' : 'h-0.5 w-8',
            )}
            style={{ backgroundColor: dragging ? safeActive : safeHandle }}
          />
        </div>

        <div className="min-h-0 min-w-0 flex-1 overflow-auto">{second}</div>
      </div>
    );
  },
);

ResizablePanels.displayName = 'ResizablePanels';
