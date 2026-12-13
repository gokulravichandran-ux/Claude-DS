import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { ChartLegend, ChartLegendItem } from './ChartLegend';
import { engagement } from './data.fixtures';

const meta = preview.meta({
  title: 'Components/Charts/Chart Legend',
  component: ChartLegend,
  args: { children: null },
  decorators: [(Story) => <div className="w-85">{Story()}</div>],
});

export const Default = meta.story({
  render: () => (
    <ChartLegend aria-label="Engagement by type">
      {engagement.map((d) => (
        <ChartLegendItem key={d.label} color={d.color} value={d.value.toLocaleString()}>
          {d.label}
        </ChartLegendItem>
      ))}
    </ChartLegend>
  ),
  play: async ({ canvas }) => {
    const items = canvas.getAllByRole('listitem');
    await expect(items).toHaveLength(4);
    await expect(items[0]).toHaveTextContent('Likes24,820');
  },
});

/** Figma `color` 1…5 (chart-1…5). */
export const Colors = meta.story({
  render: () => (
    <ChartLegend columns={1}>
      {([1, 2, 3, 4, 5] as const).map((c) => (
        <ChartLegendItem key={c} color={c} value={`chart-${c}`}>
          Series {c}
        </ChartLegendItem>
      ))}
    </ChartLegend>
  ),
});
