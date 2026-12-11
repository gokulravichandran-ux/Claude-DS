import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Skeleton, SkeletonCard } from './Skeleton';

const meta = preview.meta({
  title: 'Components/Skeleton',
  component: Skeleton,
  args: { shape: 'text', animation: 'none' },
});

export const Shapes = meta.story({
  render: (args) => (
    <div className="flex w-80 flex-col gap-4">
      <Skeleton {...args} shape="text" />
      <Skeleton {...args} shape="circle" />
      <Skeleton {...args} shape="rectangle" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const s of canvasElement.querySelectorAll('[data-slot=skeleton]'))
      await expect(s).toHaveAttribute('aria-hidden', 'true');
  },
});

export const Card = meta.story({
  render: () => <SkeletonCard />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status', { name: 'Loading' })).toHaveAttribute('aria-busy', 'true');
  },
});

export const Shimmer = meta.story({ args: { animation: 'shimmer' }, tags: ['!visual'] });
export const Pulse = meta.story({ args: { animation: 'pulse' }, tags: ['!visual'] });
