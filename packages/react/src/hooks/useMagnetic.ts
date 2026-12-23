import { useCallback, useRef } from 'react';
import { useMotionValue, useSpring } from 'motion/react';

export interface UseMagneticOptions {
  enabled: boolean;
  strength?: number;
  maxOffset?: number;
}

export function useMagnetic({ enabled, strength = 0.22, maxOffset = 8 }: UseMagneticOptions) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 20, mass: 0.55 });
  const y = useSpring(rawY, { stiffness: 280, damping: 20, mass: 0.55 });

  const onMouseMove = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (!enabled) return;
      const rect = event.currentTarget.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (event.clientX - cx) * strength;
      const dy = (event.clientY - cy) * strength;
      rawX.set(Math.max(-maxOffset, Math.min(maxOffset, dx)));
      rawY.set(Math.max(-maxOffset, Math.min(maxOffset, dy)));
    },
    [enabled, maxOffset, rawX, rawY, strength],
  );

  const onMouseLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return { ref, x, y, onMouseMove, onMouseLeave };
}
