import { type HTMLAttributes, type ReactNode, useState } from 'react';
import { cn } from '../../utils/cn';
import { type ChartColor, chartSvgFill } from '../ChartLegend/ChartLegend';

export interface DonutDatum {
  label: string;
  value: number;
  /** Series colour chart-1…5. Match the Chart Legend. */
  color: ChartColor;
}

export interface DonutChartProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Up to five categories. Fold the rest into "Other". */
  data: DonutDatum[];
  /** Figma `centerLabel`, e.g. "Total engagements". */
  centerLabel?: ReactNode;
  /** Figma `centerValue`. Defaults to the formatted total. */
  centerValue?: ReactNode;
  /** Figma `showLabels`: a percentage next to each segment, so shares are never colour-only. */
  showLabels?: boolean;
  /** Formats values for the centre (on hover) and screen readers. */
  formatValue?: (value: number) => string;
  /** Names the chart, e.g. "Engagement by type". */
  'aria-label': string;
}

// Figma geometry: a 280px box, a 200px ring with a 76% inner radius, 0.06 rad gaps, labels outside the ring.
const BOX = 280;
const C = BOX / 2;
const R = 100;
const INNER = R * 0.76;
const GAP = 0.06;
const LABEL_R = 122;

function arcPath(start: number, end: number) {
  const large = end - start > Math.PI ? 1 : 0;
  const p = (r: number, a: number) =>
    `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`;
  return [
    `M ${p(R, start)}`,
    `A ${R} ${R} 0 ${large} 1 ${p(R, end)}`,
    `L ${p(INNER, end)}`,
    `A ${INNER} ${INNER} 0 ${large} 0 ${p(INNER, start)}`,
    'Z',
  ].join(' ');
}

/**
 * Share of a total across up to five categories (Claude DS chart pattern), with the total in the centre.
 * Hovering a segment shows its label and value in the centre. Pair it with a Chart Legend.
 */
export function DonutChart({
  data,
  centerLabel,
  centerValue,
  showLabels = true,
  formatValue = (v) => v.toLocaleString(),
  className,
  'aria-label': ariaLabel,
  ...rest
}: DonutChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  const pct = (v: number) => `${Math.round((v / (total || 1)) * 100)}%`;

  // Segments run clockwise from 12 o'clock; each starts where the previous one ended.
  const gap = data.length > 1 ? GAP / 2 : 0;
  const segments = data.map((d, i) => {
    const before = data.slice(0, i).reduce((sum, x) => sum + x.value, 0);
    const from = -Math.PI / 2 + (before / (total || 1)) * Math.PI * 2;
    const sweep = (d.value / (total || 1)) * Math.PI * 2;
    return { d, start: from + gap, end: from + sweep - gap, mid: from + sweep / 2 };
  });

  const summary = `${ariaLabel}: ${data.map((d) => `${d.label} ${formatValue(d.value)} (${pct(d.value)})`).join(', ')}`;
  const focused = hover !== null ? data[hover] : undefined;

  return (
    <div
      role="img"
      aria-label={summary}
      className={cn('relative shrink-0', className)}
      style={{ width: BOX, height: BOX }}
      {...rest}
    >
      <svg
        aria-hidden="true"
        width={BOX}
        height={BOX}
        viewBox={`0 0 ${BOX} ${BOX}`}
        className="overflow-visible"
        onPointerLeave={() => setHover(null)}
      >
        {segments.map(({ d, start, end }, i) =>
          end > start ? (
            <path
              key={d.label}
              d={arcPath(start, end)}
              onPointerEnter={() => setHover(i)}
              className={cn(
                chartSvgFill[d.color],
                'transition-opacity duration-150 motion-reduce:transition-none',
                hover !== null && hover !== i && 'opacity-50',
              )}
            />
          ) : null,
        )}
        {showLabels
          ? segments.map(({ d, mid }) => (
              <text
                key={d.label}
                x={C + LABEL_R * Math.cos(mid)}
                y={C + LABEL_R * Math.sin(mid)}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-foreground text-xs font-medium"
              >
                {pct(d.value)}
              </text>
            ))
          : null}
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-center"
      >
        <span className="text-xs text-muted">{focused ? focused.label : centerLabel}</span>
        <span className="text-2xl font-semibold text-foreground">
          {focused ? formatValue(focused.value) : (centerValue ?? formatValue(total))}
        </span>
      </div>
    </div>
  );
}
