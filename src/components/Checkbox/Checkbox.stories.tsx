import { useState } from 'react';
import { expect, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Checkbox } from './Checkbox';

const meta = preview.meta({
  title: 'Components/Checkbox',
  component: Checkbox,
  args: { children: 'Accept terms and conditions', variant: 'primary' },
});

export const Unchecked = meta.story({
  play: async ({ canvas }) => {
    const box = canvas.getByRole('checkbox', { name: 'Accept terms and conditions' });
    await expect(box).not.toBeChecked();
    await userEvent.click(canvas.getByText('Accept terms and conditions'));
    await expect(box).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(box).not.toBeChecked();
  },
});

export const Checked = meta.story({ args: { defaultChecked: true } });

export const Indeterminate = meta.story({
  render: function Render() {
    const [items, setItems] = useState([true, false, true]);
    const all = items.every(Boolean);
    const some = items.some(Boolean) && !all;
    return (
      <div className="flex flex-col gap-3">
        <Checkbox checked={all} isIndeterminate={some} onChange={() => setItems(items.map(() => !all))}>
          All notifications
        </Checkbox>
        <div className="flex flex-col gap-3 ps-7">
          {['Comments', 'Mentions', 'Follows'].map((label, i) => (
            <Checkbox
              key={label}
              checked={items[i]}
              onChange={() => setItems(items.map((v, j) => (j === i ? !v : v)))}
            >
              {label}
            </Checkbox>
          ))}
        </div>
      </div>
    );
  },
  play: async ({ canvas }) => {
    const parent = canvas.getByRole('checkbox', { name: 'All notifications' });
    await expect((parent as HTMLInputElement).indeterminate).toBe(true);
    await userEvent.click(canvas.getByText('Mentions'));
    await expect(parent).toBeChecked();
    await expect((parent as HTMLInputElement).indeterminate).toBe(false);
  },
});

export const WithDescription = meta.story({
  args: { description: 'You agree to our Terms of Service and Privacy Policy.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toHaveAccessibleDescription(
      'You agree to our Terms of Service and Privacy Policy.',
    );
  },
});

export const Secondary = meta.story({
  args: { variant: 'secondary' },
  decorators: [(Story) => <div className="rounded-3xl bg-surface p-4 shadow-surface">{Story()}</div>],
});

export const Invalid = meta.story({
  args: { isInvalid: true },
  parameters: knownContrastIssue,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
  },
});

export const Disabled = meta.story({
  args: { isDisabled: true, defaultChecked: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBeDisabled();
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('checkbox')).toHaveFocus();
  },
});
