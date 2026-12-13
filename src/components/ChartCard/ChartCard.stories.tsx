import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { BarChart } from '../BarChart/BarChart';
import { ChartLegend, ChartLegendItem } from '../ChartLegend/ChartLegend';
import { engagement, impressions, thousands } from '../ChartLegend/data.fixtures';
import { Chip } from '../Chip/Chip';
import { DonutChart } from '../DonutChart/DonutChart';
import { ListBoxItem, Select } from '../Select/Select';
import { ChartCard } from './ChartCard';

const period = (
  <div className="w-44">
    <Select aria-label="Period" variant="secondary" defaultSelectedKey="12m">
      <ListBoxItem id="30d">Last 30 days</ListBoxItem>
      <ListBoxItem id="6m">Last 6 months</ListBoxItem>
      <ListBoxItem id="12m">Last 12 months</ListBoxItem>
    </Select>
  </div>
);

const meta = preview.meta({
  title: 'Components/Charts/Chart Card',
  component: ChartCard,
  args: { title: 'Impressions over time', children: null },
});

/** Figma `type=bar`: summary above a Bar Chart. */
export const Bar = meta.story({
  decorators: [(Story) => <div className="max-w-186">{Story()}</div>],
  render: () => (
    <ChartCard
      title="Impressions over time"
      description="Monthly impressions across all 7 accounts"
      action={period}
      summary={{
        label: 'Avg. per month',
        value: '477K',
        context: '/ 734K this month',
        delta: (
          <Chip color="success" variant="soft">
            +16.9%
          </Chip>
        ),
      }}
    >
      <BarChart
        aria-label="Monthly impressions"
        data={impressions}
        formatValue={thousands}
        describe={(d, f) => `${d.label} 2026 · ${f} impressions`}
      />
    </ChartCard>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Impressions over time' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Period Last 12 months' })).toBeInTheDocument();
  },
});

/** Figma `type=donut`: a Donut Chart with a Chart Legend. */
export const Donut = meta.story({
  decorators: [(Story) => <div className="w-95">{Story()}</div>],
  render: () => (
    <ChartCard title="Engagement" description="Interactions across all 7 accounts" action={period}>
      <div className="flex justify-center">
        <DonutChart aria-label="Engagement by type" data={engagement} centerLabel="Total engagements" />
      </div>
      <ChartLegend aria-label="Engagement by type">
        {engagement.map((d) => (
          <ChartLegendItem key={d.label} color={d.color} value={d.value.toLocaleString()}>
            {d.label}
          </ChartLegendItem>
        ))}
      </ChartLegend>
    </ChartCard>
  ),
});
