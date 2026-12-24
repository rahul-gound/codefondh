import * as React from 'react';
import { ChevronDown, Inbox } from 'lucide-react';
import { cn, sanitizeColor } from '../utilities/cn';
import { resolveIcon, type IconName } from '../utilities/icons';

export interface ActivityTimelineItem {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  dateGroup?: string;
  icon?: IconName;
  initials?: string;
  metadata?: { label: string; value: string }[];
  details?: React.ReactNode;
}

export interface ActivityTimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  items: ActivityTimelineItem[];
  groupByDate?: boolean;
  showConnector?: boolean;
  lineColor?: string;
  markerShape?: 'circle' | 'rounded' | 'square';
  markerSize?: number;
  spacing?: number;
  surface?: 'none' | 'subtle' | 'bordered';
  loading?: boolean;
  emptyText?: string;
}

export const ActivityTimeline = React.forwardRef<HTMLDivElement, ActivityTimelineProps>(
  (
    {
      className,
      items,
      groupByDate = true,
      showConnector = true,
      lineColor,
      markerShape = 'circle',
      markerSize = 28,
      spacing = 16,
      surface = 'none',
      loading = false,
      emptyText = 'No activity recorded yet',
      ...props
    },
    ref,
  ) => {
    const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>({});
    const safeLine = sanitizeColor(lineColor) ?? 'var(--cf-border)';
    const markerRadius =
      markerShape === 'circle' ? '9999px' : markerShape === 'rounded' ? '8px' : '2px';

    if (loading) {
      return (
        <div ref={ref} role="status" aria-label="Loading activity" className={cn('flex flex-col gap-3', className)}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="h-7 w-7 shrink-0 rounded-full bg-[var(--cf-surface-muted)]" />
              <div className="flex-1 flex flex-col gap-1.5">
                <div className="h-3.5 w-2/3 rounded bg-[var(--cf-surface-muted)]" />
                <div className="h-3 w-1/2 rounded bg-[var(--cf-surface-muted)]" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (items.length === 0) {
      return (
        <div
          ref={ref}
          className={cn(
            'flex flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[var(--cf-border)] py-8 text-xs text-[var(--cf-muted-fg)]',
            className,
          )}
        >
          <Inbox className="h-5 w-5 opacity-60" aria-hidden="true" />
          <span>{emptyText}</span>
        </div>
      );
    }

    const groups: { label: string; entries: ActivityTimelineItem[] }[] = [];
    if (groupByDate) {
      const map = new Map<string, ActivityTimelineItem[]>();
      for (const item of items) {
        const key = item.dateGroup ?? '';
        const list = map.get(key) ?? [];
        list.push(item);
        map.set(key, list);
      }
      for (const [label, entries] of map.entries()) {
        groups.push({ label, entries });
      }
    } else {
      groups.push({ label: '', entries: items });
    }

    return (
      <div ref={ref} role="feed" aria-label="Activity timeline" className={cn('flex w-full flex-col gap-5', className)} {...props}>
        {groups.map((group) => (
          <section key={group.label || '__all__'} className="flex flex-col gap-2.5">
            {group.label && (
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--cf-muted-fg)]">
                {group.label}
              </h4>
            )}

            <ol className="flex list-none flex-col p-0 m-0">
              {group.entries.map((item, idx) => {
                const isLast = idx === group.entries.length - 1;
                const IconComp = resolveIcon(item.icon);
                const expanded = Boolean(expandedIds[item.id]);

                return (
                  <li
                    key={item.id}
                    className="relative flex gap-3"
                    style={{ paddingBottom: isLast ? 0 : spacing }}
                  >
                    <div className="relative flex flex-col items-center">
                      <div
                        className="relative z-10 inline-flex shrink-0 items-center justify-center border border-[var(--cf-border)] bg-[var(--cf-surface-muted)] text-[11px] font-semibold text-[var(--cf-fg)]"
                        style={{
                          width: markerSize,
                          height: markerSize,
                          borderRadius: markerRadius,
                        }}
                        aria-hidden="true"
                      >
                        {IconComp ? (
                          <IconComp className="h-3.5 w-3.5 text-[var(--cf-muted-fg)]" />
                        ) : item.initials ? (
                          item.initials.slice(0, 2).toUpperCase()
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--cf-accent)]" />
                        )}
                      </div>
                      {showConnector && !isLast && (
                        <div
                          className="mt-1 w-px flex-1"
                          style={{ backgroundColor: safeLine, minHeight: 16 }}
                          aria-hidden="true"
                        />
                      )}
                    </div>

                    <div
                      className={cn(
                        'flex min-w-0 flex-1 flex-col gap-1',
                        surface === 'subtle' && 'rounded-xl bg-[var(--cf-surface-muted)]/55 p-3',
                        surface === 'bordered' && 'rounded-xl border border-[var(--cf-border)] bg-[var(--cf-surface)] p-3',
                      )}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[13px] font-medium text-[var(--cf-fg)]">{item.title}</span>
                        <time className="shrink-0 font-mono text-[10.5px] tabular-nums text-[var(--cf-muted-fg)]">
                          {item.timestamp}
                        </time>
                      </div>

                      {item.description && (
                        <p className="text-xs leading-relaxed text-[var(--cf-muted-fg)]">
                          {item.description}
                        </p>
                      )}

                      {item.metadata && item.metadata.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {item.metadata.map((m) => (
                            <span
                              key={`${m.label}:${m.value}`}
                              className="rounded-md border border-[var(--cf-border)] bg-[var(--cf-surface)] px-2 py-0.5 text-[10.5px] text-[var(--cf-muted-fg)]"
                            >
                              {m.label}: <strong className="font-medium text-[var(--cf-fg)]">{m.value}</strong>
                            </span>
                          ))}
                        </div>
                      )}

                      {item.details && (
                        <div className="mt-1">
                          <button
                            type="button"
                            aria-expanded={expanded}
                            onClick={() =>
                              setExpandedIds((prev) => ({ ...prev, [item.id]: !expanded }))
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--cf-accent)] hover:underline cursor-pointer"
                          >
                            {expanded ? 'Hide details' : 'Show details'}
                            <ChevronDown className={cn('h-3 w-3 transition-transform', expanded && 'rotate-180')} />
                          </button>
                          {expanded && (
                            <div className="mt-1.5 rounded-lg border border-[var(--cf-border)] bg-[var(--cf-bg)] p-2.5 text-xs">
                              {item.details}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    );
  },
);

ActivityTimeline.displayName = 'ActivityTimeline';
