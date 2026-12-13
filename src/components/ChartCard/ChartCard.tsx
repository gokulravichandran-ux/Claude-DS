import { type HTMLAttributes, type ReactNode, useId } from 'react';
import { cn } from '../../utils/cn';

export interface ChartSummary {
  /** e.g. "Avg. per month". */
  label: ReactNode;
  /** The headline number, e.g. "477K". */
  value: ReactNode;
  /** e.g. "/ 734K this month". */
  context?: ReactNode;
  /** A change Chip, e.g. <Chip color="success" variant="soft">+16.9%</Chip>. */
  delta?: ReactNode;
}

export interface ChartCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Figma `title`. */
  title: ReactNode;
  /** Figma `description` (shown when `showDescription`). */
  description?: ReactNode;
  /** Figma `action` (shown when `showAction`): usually a secondary Select for the period. */
  action?: ReactNode;
  /** Figma `summary` (shown when `showSummary`, `type=bar`). */
  summary?: ChartSummary;
  /** The chart: a BarChart, or a DonutChart with a ChartLegend. */
  children: ReactNode;
}

/** A Card that frames one chart: title, description, optional period control and summary (Figma "Chart Card"). */
export function ChartCard({
  title,
  description,
  action,
  summary,
  className,
  children,
  ...rest
}: ChartCardProps) {
  const id = useId();
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn('flex min-w-0 flex-col gap-5 rounded-3xl bg-surface p-6 shadow-surface', className)}
      {...rest}
    >
      <div className="flex items-start gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 id={`${id}-title`} className="text-lg font-semibold text-foreground">
            {title}
          </h3>
          {description ? <p className="text-sm text-muted">{description}</p> : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {summary ? (
        <div className="flex flex-col gap-1">
          <span className="text-sm text-muted">{summary.label}</span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-3xl font-bold text-foreground">{summary.value}</span>
            {summary.context ? <span className="text-base text-muted">{summary.context}</span> : null}
            {summary.delta}
          </div>
        </div>
      ) : null}
      {children}
    </section>
  );
}
