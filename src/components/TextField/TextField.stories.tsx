import { useState } from 'react';
import { expect, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { EnvelopeIcon, EyeIcon, EyeSlashIcon } from '../../icons';
import { IconButton } from '../Button/Button';
import { TextField } from './TextField';

const meta = preview.meta({
  title: 'Components/Text Field',
  component: TextField,
  args: { label: 'Email', placeholder: 'name@company.com', variant: 'primary' },
  decorators: [(Story) => <div className="w-64">{Story()}</div>],
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Email');
    await userEvent.click(input);
    await userEvent.type(input, 'jane@acme.com');
    await expect(input).toHaveValue('jane@acme.com');
  },
});

export const WithDescription = meta.story({
  args: { description: 'We will never share your email.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Email')).toHaveAccessibleDescription(
      'We will never share your email.',
    );
  },
});

export const Required = meta.story({
  args: { isRequired: true },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: /Email/ });
    await expect(input).toBeRequired();
  },
});

export const Invalid = meta.story({
  args: {
    isInvalid: true,
    defaultValue: 'jane@',
    errorMessage: 'Enter a valid email address',
    description: 'Hidden while invalid',
  },
  parameters: knownContrastIssue,
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Email');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Enter a valid email address');
    await expect(canvas.queryByText('Hidden while invalid')).toBeNull();
  },
});

export const Disabled = meta.story({
  args: { isDisabled: true, defaultValue: 'jane@acme.com' },
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Email')).toBeDisabled();
  },
});

export const Secondary = meta.story({
  args: { variant: 'secondary' },
  decorators: [(Story) => <div className="rounded-3xl bg-surface p-4 shadow-surface">{Story()}</div>],
});

export const WithIcons = meta.story({
  render: function Render() {
    const [visible, setVisible] = useState(false);
    return (
      <div className="flex flex-col gap-4">
        <TextField label="Email" placeholder="name@company.com" startIcon={<EnvelopeIcon />} />
        <TextField
          label="Password"
          type={visible ? 'text' : 'password'}
          defaultValue="hunter2hunter2"
          endIcon={
            <IconButton
              size="sm"
              variant="ghost"
              className="-me-2 h-7 w-7"
              icon={visible ? <EyeSlashIcon /> : <EyeIcon />}
              aria-label={visible ? 'Hide password' : 'Show password'}
              onClick={() => setVisible((v) => !v)}
            />
          }
        />
      </div>
    );
  },
  play: async ({ canvas }) => {
    const password = canvas.getByLabelText('Password');
    await expect(password).toHaveAttribute('type', 'password');
    await userEvent.click(canvas.getByRole('button', { name: 'Show password' }));
    await expect(password).toHaveAttribute('type', 'text');
  },
});

export const PrefixSuffix = meta.story({
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <TextField label="Website" prefix="https://" suffix=".com" placeholder="acme" />
      <TextField label="Price" prefix="$" suffix="USD" defaultValue="1,200.00" />
      <TextField label="Weight" suffix="kg" defaultValue="72" variant="secondary" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText('Website')).toBeInTheDocument();
  },
});

export const Multiline = meta.story({
  args: {
    multiline: true,
    label: 'Notes',
    placeholder: 'What went well this sprint?',
    description: 'Up to 500 characters.',
  },
  play: async ({ canvas }) => {
    const area = canvas.getByLabelText('Notes');
    await expect(area.tagName).toBe('TEXTAREA');
    await userEvent.type(area, 'Shipped tokens{enter}and icons');
    await expect(area).toHaveValue('Shipped tokens\nand icons');
  },
});

export const KeyboardFocus = meta.story({
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByLabelText('Email')).toHaveFocus();
  },
});
