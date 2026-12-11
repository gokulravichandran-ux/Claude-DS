import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Separator } from './Separator';

const meta = preview.meta({
  title: 'Components/Separator',
  component: Separator,
  args: { orientation: 'horizontal', variant: 'default' },
  decorators: [
    (Story) => (
      <div className="w-80 rounded-2xl bg-surface p-4 text-sm text-foreground shadow-surface">
        <p>Account</p>
        <div className="py-3">
          <Story />
        </div>
        <p>Billing</p>
      </div>
    ),
  ],
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
  },
});
export const Secondary = meta.story({ args: { variant: 'secondary' } });
export const Tertiary = meta.story({ args: { variant: 'tertiary' } });
export const Vertical = meta.story({
  decorators: [
    (Story) => (
      <div className="flex h-6 items-center gap-3 text-sm text-foreground">
        <span>Edit</span>
        <Story />
        <span>Share</span>
      </div>
    ),
  ],
  args: { orientation: 'vertical' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
  },
});
export const Decorative = meta.story({
  args: { isDecorative: true },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('[data-slot=separator]')).toHaveAttribute('role', 'none');
  },
});
