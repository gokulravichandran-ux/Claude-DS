import { expect, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { CopyIcon, PencilIcon, TrashBinIcon } from '../../icons';
import { Button, IconButton } from '../Button/Button';
import { Tooltip } from './Tooltip';

const page = () => within(document.body);
const overlay = { a11y: { context: 'body' } };

const meta = preview.meta({
  title: 'Components/Tooltip',
  component: Tooltip,
  args: { content: 'Copy link', placement: 'top', showArrow: true, children: <span /> },
  argTypes: { children: { control: false } },
  render: (args) => (
    <div className="flex min-h-40 items-center justify-center">
      <Tooltip {...args}>
        <IconButton aria-label="Copy link" variant="tertiary" icon={<CopyIcon />} />
      </Tooltip>
    </div>
  ),
});

export const Default = meta.story({ tags: ['overlay'], args: { defaultOpen: true }, parameters: overlay });

export const Placements = meta.story({
  tags: ['overlay'],
  parameters: overlay,
  render: () => (
    <div className="grid min-h-60 grid-cols-2 place-items-center gap-x-40 gap-y-16 p-10">
      {(['top', 'bottom', 'left', 'right'] as const).map((placement) => (
        <Tooltip key={placement} content={`Placement ${placement}`} placement={placement} defaultOpen>
          <Button variant="tertiary">{placement}</Button>
        </Tooltip>
      ))}
    </div>
  ),
});

export const WithoutArrow = meta.story({
  tags: ['overlay'],
  args: { defaultOpen: true, showArrow: false },
  parameters: overlay,
});

/** Keyboard focus opens the tooltip immediately; Esc hides it. */
export const KeyboardFocus = meta.story({
  tags: ['!visual'],
  parameters: overlay,
  render: () => (
    <div className="flex min-h-40 items-center justify-center gap-2">
      <Tooltip content="Edit">
        <IconButton aria-label="Edit" variant="tertiary" icon={<PencilIcon />} />
      </Tooltip>
      <Tooltip content="Delete">
        <IconButton aria-label="Delete" variant="tertiary" icon={<TrashBinIcon />} />
      </Tooltip>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    const edit = canvas.getByRole('button', { name: 'Edit' });
    await expect(edit).toHaveFocus();
    const tip = await page().findByRole('tooltip');
    await expect(tip).toHaveTextContent('Edit');
    await expect(edit).toHaveAttribute('aria-describedby', tip.id);
    await userEvent.tab();
    await expect(page().getByRole('tooltip')).toHaveTextContent('Delete');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('tooltip')).toBeNull());
  },
});

/** Hover opens after `delay` and closes after `closeDelay` (shortened here). */
export const Hover = meta.story({
  tags: ['!visual'],
  args: { delay: 0, closeDelay: 0 },
  parameters: overlay,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Copy link' });
    await userEvent.hover(trigger);
    await expect(await page().findByRole('tooltip')).toHaveTextContent('Copy link');
    await userEvent.unhover(trigger);
    await waitFor(() => expect(page().queryByRole('tooltip')).toBeNull());
  },
});
