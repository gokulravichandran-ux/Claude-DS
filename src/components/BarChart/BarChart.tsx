import { type HTMLAttributes, type ReactNode, useId, useRef, useState } from 'react';
import { cn } from '../../utils/cn';

export type ChartBarState = 'default' | 'hover' | 'active';

export interface ChartBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma `state`: default (neutral), hover, or active (chart-1, the selected or latest value). */
  state?: ChartBarState;
}

/** One bar (Figma "Chart Bar"). Its height is set by the Bar Chart. */
export function ChartBar({ state = 'default', className, ...rest }: ChartBarProps) {
  return (
    <div
      className={cn(
        'w-full rounded-lg transition-colors duration-150 motion-reduce:transition-none',
        state === 'active' ? 'bg-chart-1' : state === 'hover' ? 'bg-default-hover' : 'bg-default',
        className,
      )}
      {...rest}
    />
  );
}

export interface BarDatum {
  /** X-axis label, e.g. "Oct". */
  label: string;
  value: number;
}

export interface BarChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Names the chart, e.g. "Monthly impressions". */
  'aria-label': string;
  data: BarDatum[];
  /** The highlighted bar (Figma `state=active`). Defaults to the last one (the latest value). */
  activeIndex?: number;
  /** Figma `showGrid`: dashed gridlines. */
  showGrid?: boolean;
  /** Figma `showTooltip`: the value of the active (or hovered / focused) bar. */
  showTooltip?: boolean;
  /** Formats a value for the tooltip and screen readers. */
  formatValue?: (value: number) => string;
  /** Tooltip and screen-reader text for a bar. Default: "Oct · 734,000". */
  describe?: (datum: BarDatum, formatted: string) => ReactNode;
  /** Top of the scale. Default: the largest value, with headroom so the top bar reaches 220 of 240px (Figma). */
  max?: number;
  /** Called when a bar is chosen (click, Enter or Space). */
  onActiveChange?: (index: number) => void;
}

const PLOT = 240;
const HEADROOM = 220 / 240;

/**
 * A vertical bar chart for a value over time (Claude DS chart pattern). Hovering or focusing a bar shows its value;
 * ← → move between bars; Enter or Space selects one. Bars are neutral; the active bar uses chart-1.
 */
export function BarChart({
  data,
  activeIndex,
  showGrid = true,
  showTooltip = true,
  formatValue = (v) => v.toLocaleString(),
  describe = (d, f) => `${d.label} · ${f}`,
  max,
  onActiveChange,
  className,
  'aria-label': ariaLabel,
  ...rest
}: BarChartProps) {
  const id = useId();
  const active = activeIndex ?? data.length - 1;
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);
  const top = max ?? Math.max(...data.map((d) => d.value), 0) / HEADROOM;
  const shown = hover ?? focus ?? active;
  const tipIndex = showTooltip && data[shown] ? shown : null;

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = Math.min(i + 1, data.length - 1);
    else if (e.key === 'ArrowLeft') next = Math.max(i - 1, 0);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = data.length - 1;
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActiveChange?.(i);
      return;
    }
    if (next === null) return;
    e.preventDefault();
    barsRef.current[next]?.focus();
  };

  return (
    <div className={cn('flex flex-col gap-3 pt-16', className)} {...rest}>
      <div
        role="list"
        aria-label={ariaLabel}
        className="relative flex items-end gap-4"
        style={{ height: PLOT }}
        onPointerLeave={() => setHover(null)}
      >
        {showGrid ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="absolute inset-x-0 border-t border-dashed border-separator"
                style={{ top: i * (PLOT / 4) }}
              />
            ))}
          </div>
        ) : null}
        {data.map((d, i) => {
          const formatted = formatValue(d.value);
          const state: ChartBarState =
            i === active ? 'active' : i === hover || i === focus ? 'hover' : 'default';
          return (
            // The whole column is the hover target, not just the bar.
            <div
              key={`${d.label}-${i}`}
              ref={(el) => {
                barsRef.current[i] = el;
              }}
              role="listitem"
              aria-label={`${d.label}: ${formatted}`}
              aria-current={i === active || undefined}
              aria-describedby={tipIndex === i ? `${id}-tip` : undefined}
              tabIndex={i === (focus ?? active) ? 0 : -1}
              onPointerEnter={() => setHover(i)}
              onFocus={() => setFocus(i)}
              onBlur={() => setFocus(null)}
              onClick={() => onActiveChange?.(i)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className="relative flex h-full min-w-0 flex-1 items-end rounded-lg outline-none focus-visible:focus-ring"
            >
              <ChartBar state={state} style={{ height: `${Math.max(0, (d.value / (top || 1)) * 100)}%` }} />
              {tipIndex === i ? (
                <BarTooltip
                  id={`${id}-tip`}
                  index={i}
                  count={data.length}
                  height={(d.value / (top || 1)) * PLOT}
                >
                  {describe(d, formatted)}
                </BarTooltip>
              ) : null}
            </div>
          );
        })}
      </div>
      <div aria-hidden="true" className="flex gap-4">
        {data.map((d, i) => (
          <span
            key={`${d.label}-${i}`}
            className={cn(
              'min-w-0 flex-1 truncate text-center text-sm',
              i === shown ? 'text-foreground' : 'text-muted',
            )}
          >
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The value label above a bar: Tooltip styling, kept inside the plot at the ends. */
function BarTooltip({
  id,
  index,
  count,
  height,
  children,
}: {
  id: string;
  index: number;
  count: number;
  height: number;
  children: ReactNode;
}) {
  const edge = index === 0 ? 'start' : index === count - 1 ? 'end' : 'center';
  return (
    <div
      id={id}
      role="tooltip"
      className={cn(
        'pointer-events-none absolute z-10 rounded-xl bg-overlay p-2 text-xs whitespace-nowrap text-overlay-foreground shadow-overlay',
        edge === 'start' && 'start-0',
        edge === 'end' && 'end-0',
        edge === 'center' && 'left-1/2 -translate-x-1/2',
      )}
      style={{ bottom: height + 8 }}
    >
      {children}
    </div>
  );
}
