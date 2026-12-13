import { expect, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { engagement } from '../ChartLegend/data.fixtures';
import { DonutChart } from './DonutChart';

const meta = preview.meta({
  title: 'Components/Charts/Donut Chart',
  component: DonutChart,
  args: {
    'aria-label': 'Engagement by type',
    data: engagement,
    centerLabel: 'Total engagements',
  },
  argTypes: { data: { control: false } },
});

export const Default = meta.story({
  play: async ({ canvas, canvasElement }) => {
    const chart = canvas.getByRole('img', { name: /Engagement by type/ });
    await expect(chart).toHaveAccessibleName(
      'Engagement by type: Likes 24,820 (68%), Comments 4,380 (12%), Saves 3,660 (10%), Shares 3,650 (10%)',
    );
    await expect(canvas.getByText('36,510')).toBeInTheDocument();
    // Hovering a segment shows its label and value in the centre.
    const segments = canvasElement.querySelectorAll('path');
    await expect(segments).toHaveLength(4);
    await userEvent.hover(segments[1]!);
    await expect(canvas.getByText('Comments')).toBeInTheDocument();
    await expect(canvas.getByText('4,380')).toBeInTheDocument();
    await userEvent.unhover(segments[1]!);
    await expect(canvas.getByText('Total engagements')).toBeInTheDocument();
  },
});

export const WithoutLabels = meta.story({ args: { showLabels: false } });

export const TwoCategories = meta.story({
  args: {
    'aria-label': 'Posts by status',
    centerLabel: 'Posts',
    data: [
      { label: 'Published', value: 42, color: 1 },
      { label: 'Scheduled', value: 18, color: 5 },
    ],
  },
});
