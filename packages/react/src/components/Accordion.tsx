import * as React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Plus } from 'lucide-react';
import type { ShapePreset } from '@codefondh/tokens';
import { cn, resolveRadius } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface AccordionItemDef {
  value: string;
  title: string;
  content: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItemDef[];
  type?: 'single' | 'multiple';
  defaultValue?: string | string[];
  shape?: ShapePreset;
  customRadius?: number;
  spacing?: number;
  iconStyle?: 'chevron' | 'plus';
  bordered?: boolean;
  className?: string;
}

export const Accordion: React.FC<AccordionProps> = ({
  items,
  type = 'single',
  defaultValue,
  shape = 'rounded',
  customRadius,
  spacing = 8,
  iconStyle = 'chevron',
  bordered = true,
  className,
}) => {
  const autoId = React.useId();
  const reduced = useReducedMotion();
  const [openValues, setOpenValues] = React.useState<string[]>(() => {
    if (!defaultValue) return items[0] ? [items[0].value] : [];
    return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  });

  const toggle = (val: string) => {
    setOpenValues((prev) => {
      const exists = prev.includes(val);
      if (type === 'single') return exists ? [] : [val];
      return exists ? prev.filter((item) => item !== val) : [...prev, val];
    });
  };

  return (
    <div className={cn('flex w-full flex-col', className)} style={{ gap: spacing }}>
      {items.map((item) => {
        const isOpen = openValues.includes(item.value);
        const btnId = `${autoId}-trigger-${item.value}`;
        const panelId = `${autoId}-panel-${item.value}`;
        return (
          <div
            key={item.value}
            className={cn(
              'overflow-hidden bg-[var(--cf-surface)] transition-colors',
              bordered ? 'border border-[var(--cf-border)]' : 'border-b border-[var(--cf-border)] rounded-none',
            )}
            style={bordered ? { borderRadius: resolveRadius(shape, customRadius) } : undefined}
          >
            <button
              id={btnId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(item.value)}
              className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-medium text-[var(--cf-fg)] transition-colors hover:bg-[var(--cf-surface-muted)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--cf-ring)] cursor-pointer"
            >
              <span>{item.title}</span>
              <motion.span
                aria-hidden="true"
                animate={{ rotate: isOpen ? (iconStyle === 'plus' ? 45 : 180) : 0 }}
                transition={{ duration: reduced ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="flex h-5 w-5 shrink-0 items-center justify-center text-[var(--cf-muted-fg)]"
              >
                {iconStyle === 'plus' ? <Plus className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={btnId}
                  initial={reduced ? false : { height: 0, opacity: 0 }}
                  animate={reduced ? undefined : { height: 'auto', opacity: 1 }}
                  exit={reduced ? undefined : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 text-sm leading-relaxed text-[var(--cf-muted-fg)]">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

Accordion.displayName = 'Accordion';
