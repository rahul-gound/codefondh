import { useCallback, useState, type MouseEvent } from 'react';

export interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function useRipple(enabled: boolean) {
  const [ripples, setRipples] = useState<RippleItem[]>([]);

  const triggerRipple = useCallback(
    (event: MouseEvent<HTMLElement>) => {
      if (!enabled) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.15;
      const x = event.clientX - rect.left - size / 2;
      const y = event.clientY - rect.top - size / 2;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 560);
    },
    [enabled],
  );

  return { ripples, triggerRipple };
}
