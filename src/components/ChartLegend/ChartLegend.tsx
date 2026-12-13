import type { HTMLAttributes, LiHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type ChartColor = 1 | 2 | 3 | 4 | 5;

/** Background classes for the chart series colours (tokens chart-1…5). */
export const chartFill: Record<ChartColor, string> = {
  1: 'bg-chart-1',
  2: 'bg-chart-2',
  3: 'bg-chart-3',
  4: 'bg-chart-4',
  5: 'bg-chart-5',
};
/** SVG fill classes for the chart series colours. */
export const chartSvgFill: Record<ChartColor, string> = {
  1: 'fill-chart-1',
  2: 'fill-chart-2',
  3: 'fill-chart-3',
  4: 'fill-chart-4',
  5: 'fill-chart-5',
};

export interface ChartLegendItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'color' | 'value'> {
  /** Figma `color`: the series colour, chart-1…5. */
  color: ChartColor;
  /** Figma `label`. */
  children: ReactNode;
  /** Figma `value` (shown when `showValue`). */
  value?: ReactNode;
}

/** Names one series with its colour dot and value (Figma "Chart Legend Item"). */
export function ChartLegendItem({ color, children, value, className, ...rest }: ChartLegendItemProps) {
  return (
    <li className={cn('flex min-w-0 items-center gap-2 text-sm', className)} {...rest}>
      <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', chartFill[color])} />
      <span className="min-w-0 flex-1 truncate text-foreground">{children}</span>
      {value !== undefined ? <span className="font-medium text-muted">{value}</span> : null}
    </li>
  );
}

export interface ChartLegendProps extends HTMLAttributes<HTMLUListElement> {
  /** ChartLegendItem elements. */
  children: ReactNode;
  /** Number of columns (Figma: 2). */
  columns?: 1 | 2;
}

/** A legend panel for a chart (Figma "Chart Legend"): surface-secondary, radius-2xl, two columns. */
export function ChartLegend({ columns = 2, className, children, ...rest }: ChartLegendProps) {
  return (
    <ul
      className={cn(
        'grid gap-x-6 gap-y-3 rounded-2xl bg-surface-secondary p-4',
        columns === 2 ? 'grid-cols-2' : 'grid-cols-1',
        className,
      )}
      {...rest}
    >
      {children}
    </ul>
  );
}
