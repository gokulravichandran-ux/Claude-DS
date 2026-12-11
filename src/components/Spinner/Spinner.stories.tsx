import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Spinner } from './Spinner';

const meta = preview.meta({
  title: 'Components/Spinner',
  component: Spinner,
  tags: ['!visual'],
  args: { color: 'accent', size: 'md' },
  argTypes: {
    color: { control: 'inline-radio', options: ['current', 'accent', 'success', 'warning', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg', 'xl'] },
  },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    const spinner = canvas.getByRole('status');
    await expect(spinner).toHaveAccessibleName('Loading');
  },
});

export const Colors = meta.story({
  render: () => (
    <div className="flex items-center gap-6 text-foreground">
      {(['current', 'accent', 'success', 'warning', 'danger'] as const).map((c) => (
        <Spinner key={c} color={c} />
      ))}
    </div>
  ),
});

export const Sizes = meta.story({
  render: () => (
    <div className="flex items-center gap-6">
      {(['sm', 'md', 'lg', 'xl'] as const).map((s) => (
        <Spinner key={s} size={s} color="accent" />
      ))}
    </div>
  ),
});

export const CustomLabel = meta.story({
  args: { label: 'Loading invoices' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveAccessibleName('Loading invoices');
  },
});
