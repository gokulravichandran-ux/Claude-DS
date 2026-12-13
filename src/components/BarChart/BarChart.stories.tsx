import { expect, fn, userEvent, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { impressions, thousands } from '../ChartLegend/data.fixtures';
import { BarChart, ChartBar } from './BarChart';

const meta = preview.meta({
  title: 'Components/Charts/Bar Chart',
  component: BarChart,
  args: {
    'aria-label': 'Monthly impressions',
    data: impressions,
    formatValue: thousands,
    describe: (d, f) => `${d.label} 2026 · ${f} impressions`,
    onActiveChange: fn(),
  },
  argTypes: { data: { control: false }, formatValue: { control: false }, describe: { control: false } },
  decorators: [(Story) => <div className="max-w-170">{Story()}</div>],
});

/** The latest month is active (chart-1) and shows its value. */
export const Default = meta.story({});

export const WithoutGrid = meta.story({ args: { showGrid: false } });

export const EarlierMonthActive = meta.story({ args: { activeIndex: 4 } });

/** Figma "Chart Bar" states. */
export const Bars = meta.story({
  render: () => (
    <div className="flex h-40 items-end gap-4">
      <ChartBar className="h-24 w-10" />
      <ChartBar state="hover" className="h-32 w-10" />
      <ChartBar state="active" className="h-40 w-10" />
    </div>
  ),
});

/** Tab reaches the active bar; ← → Home End move; the focused bar shows its value; Enter selects. */
export const Keyboard = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, args }) => {
    const chart = canvas.getByRole('list', { name: 'Monthly impressions' });
    const bar = (name: string) => within(chart).getByRole('listitem', { name });
    await expect(within(chart).getAllByRole('listitem')).toHaveLength(12);
    await expect(bar('Oct: 734K')).toHaveAttribute('aria-current', 'true');
    await expect(canvas.getByRole('tooltip')).toHaveTextContent('Oct 2026 · 734K impressions');
    await userEvent.tab();
    await expect(bar('Oct: 734K')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(bar('Sep: 510K')).toHaveFocus();
    await expect(canvas.getByRole('tooltip')).toHaveTextContent('Sep 2026 · 510K impressions');
    await expect(bar('Sep: 510K')).toHaveAccessibleDescription('Sep 2026 · 510K impressions');
    await userEvent.keyboard('{Home}');
    await expect(bar('Nov: 280K')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onActiveChange).toHaveBeenCalledWith(0);
    await userEvent.keyboard('{End}');
    await expect(bar('Oct: 734K')).toHaveFocus();
  },
});

/** Hovering anywhere in a bar's column shows that bar's value. */
export const Hover = meta.story({
  tags: ['!visual'],
  play: async ({ canvas }) => {
    await userEvent.hover(canvas.getByRole('listitem', { name: 'Jun: 450K' }));
    await expect(canvas.getByRole('tooltip')).toHaveTextContent('Jun 2026 · 450K impressions');
    await userEvent.unhover(canvas.getByRole('listitem', { name: 'Jun: 450K' }));
  },
});
