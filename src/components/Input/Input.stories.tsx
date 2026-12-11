import { expect, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { SearchIcon } from '../../icons';
import { Input, Textarea } from './Input';

const meta = preview.meta({
  title: 'Components/Input',
  component: Input,
  args: { 'aria-label': 'Example', placeholder: 'Placeholder', variant: 'primary' },
  decorators: [(Story) => <div className="w-64">{Story()}</div>],
});

export const Primary = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Example' });
    await userEvent.click(input);
    await expect(input).toHaveFocus();
  },
});
export const Secondary = meta.story({
  args: { variant: 'secondary' },
  decorators: [(Story) => <div className="rounded-3xl bg-surface p-4 shadow-surface">{Story()}</div>],
});
export const WithValue = meta.story({ args: { defaultValue: 'jane@acme.com' } });
export const Invalid = meta.story({
  args: { defaultValue: 'jane@', isInvalid: true },
  parameters: knownContrastIssue,
});
export const Disabled = meta.story({ args: { defaultValue: 'jane@acme.com', isDisabled: true } });
export const StartIcon = meta.story({ args: { startIcon: <SearchIcon />, placeholder: 'Search' } });

/** Figma "Input Group": fixed text attached before or after the value. */
export const InputGroup = meta.story({
  args: { prefix: 'https://', suffix: '.com', defaultValue: 'acme', 'aria-label': 'Website' },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Website' })).toHaveValue('acme');
    await expect(canvas.getByText('https://')).toBeInTheDocument();
  },
});

/** Figma "Textarea". */
export const TextareaBox = meta.story({
  name: 'Textarea',
  render: () => <Textarea aria-label="Notes" placeholder="What went well this sprint?" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Notes' }).tagName).toBe('TEXTAREA');
  },
});
