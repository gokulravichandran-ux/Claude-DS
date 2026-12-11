import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Chip, type ChipColor } from '../Chip/Chip';

export type StatTrend = 'up' | 'down' | 'neutral';

export interface StatCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma `title`: the metric name. */
  title: ReactNode;
  /** Figma `value`: the headline number, already formatted ("43,520", "734K"). */
  value: ReactNode;
  /** Figma `delta` label on the Chip ("+4.1%"). Omit to hide (Figma `showDelta`). */
  delta?: ReactNode;
  /** Figma `trend`: up = success, down = danger, neutral = default. Choose by meaning, not by sign. */
  trend?: StatTrend;
  /** Figma `caption`: context such as "vs 628K last period". */
  caption?: ReactNode;
  /** Figma `icon` (shown when `showIcon`). */
  icon?: ReactNode;
}

const trendColor: Record<StatTrend, ChipColor> = { up: 'success', down: 'danger', neutral: 'default' };

/** One headline metric with its change and a line of context. Claude DS pattern on the Card shell. */
export function StatCard({
  title,
  value,
  delta,
  trend = 'neutral',
  caption,
  icon,
  className,
  ...rest
}: StatCardProps) {
  return (
    <div
      data-slot="stat-card"
      className={cn(
        'flex flex-col gap-4 rounded-3xl bg-surface p-5 text-surface-foreground shadow-surface',
        className,
      )}
      {...rest}
    >
      <div className="flex items-center gap-3">
        {icon ? (
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-default text-foreground"
          >
            {icon}
          </span>
        ) : null}
        <h3 className="text-base font-medium">{title}</h3>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-3xl font-bold">{value}</span>
        {delta ? (
          <Chip color={trendColor[trend]} variant="soft">
            {delta}
          </Chip>
        ) : null}
      </div>
      {caption ? <p className="text-sm text-muted">{caption}</p> : null}
    </div>
  );
}
