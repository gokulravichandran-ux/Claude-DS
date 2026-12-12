import { expect, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Button } from '../Button/Button';
import { Popover } from './Popover';

const page = () => within(document.body);
const overlay = { a11y: { context: 'body', ...knownContrastIssue.a11y } };

const meta = preview.meta({
  title: 'Components/Popover',
  component: Popover,
  args: {
    trigger: <Button variant="tertiary">Share</Button>,
    heading: 'Share this report',
    children: 'Anyone in your workspace with the link can view it.',
    footer: (close: () => void) => (
      <>
        <Button size="sm" variant="tertiary" onClick={close}>
          Cancel
        </Button>
        <Button size="sm" onClick={close}>
          Copy link
        </Button>
      </>
    ),
    placement: 'bottom',
    showArrow: true,
  },
  argTypes: { trigger: { control: false }, footer: { control: false } },
  decorators: [(Story) => <div className="flex min-h-64 justify-center pt-4">{Story()}</div>],
  parameters: overlay,
});

export const Default = meta.story({ tags: ['overlay'], args: { defaultOpen: true } });

export const Top = meta.story({
  tags: ['overlay'],
  args: { defaultOpen: true, placement: 'top' },
  decorators: [(Story) => <div className="flex min-h-64 items-end justify-center pb-4">{Story()}</div>],
});

export const BodyOnly = meta.story({
  tags: ['overlay'],
  args: {
    defaultOpen: true,
    heading: undefined,
    footer: undefined,
    'aria-label': 'Report details',
    showArrow: false,
  },
});

/** Focus moves in, stays inside (Tab wraps), and returns to the trigger on Esc or Cancel. */
export const Keyboard = meta.story({
  tags: ['!visual'],
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Share' });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.click(trigger);
    const dialog = await page().findByRole('dialog', { name: 'Share this report' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const cancel = within(dialog).getByRole('button', { name: 'Cancel' });
    await waitFor(() => expect(cancel).toHaveFocus());
    await userEvent.tab();
    await expect(within(dialog).getByRole('button', { name: 'Copy link' })).toHaveFocus();
    await userEvent.tab();
    await expect(cancel).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{Enter}');
    await userEvent.click(await page().findByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
});

/** A press outside closes the popover. */
export const OutsidePress = meta.story({
  tags: ['!visual'],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Share' }));
    await page().findByRole('dialog');
    await userEvent.click(document.body);
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
  },
});
