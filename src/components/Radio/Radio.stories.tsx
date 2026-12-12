import { expect, fn, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Radio, RadioGroup } from './Radio';

const meta = preview.meta({
  title: 'Components/Radio',
  component: RadioGroup,
  args: { label: 'Plan', defaultValue: 'free', onChange: fn(), children: null },
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="free" description="Up to 3 projects.">
        Free plan
      </Radio>
      <Radio value="pro" description="Unlimited projects.">
        Pro plan
      </Radio>
      <Radio value="team">Team plan</Radio>
    </RadioGroup>
  ),
});

export const Default = meta.story({
  play: async ({ canvas, args }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Plan' });
    await expect(group).toBeInTheDocument();
    const free = canvas.getByRole('radio', { name: 'Free plan' });
    await expect(free).toBeChecked();
    await userEvent.click(canvas.getByText('Pro plan'));
    await expect(canvas.getByRole('radio', { name: 'Pro plan' })).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledWith('pro');
    // Arrow keys move the selection within the group (native radio behaviour).
    await userEvent.keyboard('{ArrowDown}');
    await expect(canvas.getByRole('radio', { name: 'Team plan' })).toBeChecked();
    await expect(free).toHaveAccessibleDescription('Up to 3 projects.');
  },
});

export const Horizontal = meta.story({ args: { orientation: 'horizontal' } });

export const Secondary = meta.story({
  args: { variant: 'secondary' },
  decorators: [(Story) => <div className="rounded-3xl bg-surface p-4 shadow-surface">{Story()}</div>],
});

export const Required = meta.story({ args: { isRequired: true, defaultValue: undefined } });

export const Invalid = meta.story({
  args: { isInvalid: true, errorMessage: 'Choose a plan to continue', defaultValue: undefined },
  parameters: knownContrastIssue,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('radiogroup')).toHaveAccessibleDescription('Choose a plan to continue');
  },
});

export const Disabled = meta.story({
  args: { isDisabled: true },
  play: async ({ canvas }) => {
    for (const r of canvas.getAllByRole('radio')) await expect(r).toBeDisabled();
  },
});
