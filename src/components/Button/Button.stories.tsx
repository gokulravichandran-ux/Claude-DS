import { expect, fn, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { ChevronDownIcon, EllipsisVerticalIcon, PencilIcon, PlusIcon, TrashBinIcon } from '../../icons';
import { Button, IconButton } from './Button';

const meta = preview.meta({
  title: 'Components/Button',
  component: Button,
  args: { children: 'Button', variant: 'primary', size: 'md', onClick: fn() },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'outline', 'ghost', 'danger', 'danger-soft'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    iconStart: { control: false },
    iconEnd: { control: false },
  },
});

export const Primary = meta.story({
  parameters: knownContrastIssue,
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Button' });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledTimes(1);
  },
});
export const Secondary = meta.story({ args: { variant: 'secondary', children: 'Secondary' } });
export const Tertiary = meta.story({ args: { variant: 'tertiary', children: 'Cancel' } });
export const Outline = meta.story({ args: { variant: 'outline', children: 'Outline' } });
export const Ghost = meta.story({ args: { variant: 'ghost', children: 'Ghost' } });
export const Danger = meta.story({
  args: { variant: 'danger', children: 'Delete project' },
  parameters: knownContrastIssue,
});
export const DangerSoft = meta.story({ args: { variant: 'danger-soft', children: 'Remove' } });

export const Sizes = meta.story({
  parameters: knownContrastIssue,
  render: (args) => (
    <div className="flex items-center gap-3">
      <Button {...args} size="sm">
        Small
      </Button>
      <Button {...args} size="md">
        Medium
      </Button>
      <Button {...args} size="lg">
        Large
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Small' })).toHaveClass('h-8');
    await expect(canvas.getByRole('button', { name: 'Medium' })).toHaveClass('h-9');
    await expect(canvas.getByRole('button', { name: 'Large' })).toHaveClass('h-10');
  },
});

export const WithIcons = meta.story({
  args: {
    variant: 'tertiary',
    children: 'Add member',
    iconStart: <PlusIcon />,
    iconEnd: <ChevronDownIcon />,
  },
});

export const KeyboardFocus = meta.story({
  args: { variant: 'tertiary', children: 'Focus me' },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Focus me' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
});

export const Disabled = meta.story({
  args: { variant: 'tertiary', children: 'Disabled', isDisabled: true },
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Disabled' });
    await expect(button).toBeDisabled();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const Pending = meta.story({
  args: { children: 'Saving', isPending: true },
  parameters: knownContrastIssue,
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: /Saving/ });
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(canvas.getByRole('status')).toBeInTheDocument();
    await userEvent.click(button, { pointerEventsCheck: 0 });
    await expect(args.onClick).not.toHaveBeenCalled();
    // Stays reachable by keyboard while pending.
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.tab();
    await expect(button).toHaveFocus();
  },
});

export const IconOnly = meta.story({
  render: () => (
    <div className="flex items-center gap-3">
      <IconButton variant="tertiary" icon={<PencilIcon />} aria-label="Edit invoice" />
      <IconButton variant="ghost" icon={<EllipsisVerticalIcon />} aria-label="More actions" />
      <IconButton variant="outline" icon={<PlusIcon />} aria-label="Add" />
      <IconButton variant="danger-soft" icon={<TrashBinIcon />} aria-label="Delete" />
      <IconButton variant="tertiary" size="sm" icon={<PencilIcon />} aria-label="Edit small" />
      <IconButton variant="tertiary" size="lg" icon={<PencilIcon />} aria-label="Edit large" />
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [name, width] of [
      ['Edit small', 'w-8'],
      ['Edit invoice', 'w-9'],
      ['Edit large', 'w-10'],
    ] as const) {
      const button = canvas.getByRole('button', { name });
      await expect(button).toHaveClass(width);
      // Nothing else may set the width or side padding, or the button stops being square.
      await expect(button.className).not.toMatch(/\bw-fit\b|\bpx-/);
    }
  },
});
