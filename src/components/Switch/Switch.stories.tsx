import { expect, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Switch } from './Switch';

const meta = preview.meta({
  title: 'Components/Switch',
  component: Switch,
  args: { children: 'Enable notifications', size: 'md' },
});

export const Off = meta.story({
  play: async ({ canvas }) => {
    const sw = canvas.getByRole('switch', { name: 'Enable notifications' });
    await expect(sw).not.toBeChecked();
    await userEvent.click(canvas.getByText('Enable notifications'));
    await expect(sw).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(sw).not.toBeChecked();
  },
});

export const On = meta.story({ args: { defaultChecked: true }, parameters: knownContrastIssue });

export const Sizes = meta.story({
  parameters: knownContrastIssue,
  render: () => (
    <div className="flex flex-col gap-4">
      {(['sm', 'md', 'lg'] as const).map((s) => (
        <div key={s} className="flex gap-8">
          <Switch size={s}>Size {s}</Switch>
          <Switch size={s} defaultChecked>
            Size {s} on
          </Switch>
        </div>
      ))}
    </div>
  ),
});

export const WithDescription = meta.story({
  args: { description: 'Get an email when someone mentions you.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('switch')).toHaveAccessibleDescription(
      'Get an email when someone mentions you.',
    );
  },
});

export const WithoutVisibleLabel = meta.story({
  args: { children: undefined, 'aria-label': 'Dark mode' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('switch', { name: 'Dark mode' })).toBeInTheDocument();
  },
});

export const Disabled = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('switch')).toBeDisabled();
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('switch')).toHaveFocus();
  },
});
