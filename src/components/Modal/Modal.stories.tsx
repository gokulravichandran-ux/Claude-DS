import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Button } from '../Button/Button';
import { ListBoxItem, Select } from '../Select/Select';
import { Modal } from './Modal';

const page = () => within(document.body);
// The modal renders outside the story root; its primary button is solid accent (known contrast issue).
// In docs, open modals render in their own frame so they don't cover the page.
const overlay = {
  a11y: { context: 'body', ...knownContrastIssue.a11y },
  docs: { story: { inline: false, height: '360px' } },
};

const meta = preview.meta({
  title: 'Components/Modal',
  component: Modal,
  args: {
    trigger: <Button variant="tertiary">Delete project</Button>,
    heading: 'Delete project?',
    children: "This permanently removes the project and its 24 files. You can't undo this.",
    footer: (close: () => void) => (
      <>
        <Button variant="tertiary" onClick={close}>
          Cancel
        </Button>
        <Button onClick={close}>Delete</Button>
      </>
    ),
    role: 'alertdialog',
    size: 'md',
    onOpenChange: fn(),
  },
  argTypes: { trigger: { control: false }, footer: { control: false } },
  parameters: overlay,
});

export const Default = meta.story({ tags: ['overlay'], args: { defaultOpen: true } });

export const ExtraSmall = meta.story({ tags: ['overlay'], args: { defaultOpen: true, size: 'xs' } });

export const Large = meta.story({ tags: ['overlay'], args: { defaultOpen: true, size: 'lg' } });

export const WithoutCloseButtonOrFooter = meta.story({
  tags: ['overlay'],
  args: {
    defaultOpen: true,
    showCloseButton: false,
    footer: undefined,
    role: 'dialog',
    heading: 'Keyboard shortcuts',
    children: 'Press ? anywhere to open this list. Esc closes it.',
  },
});

/** Focus moves in and stays inside; the page behind is inert; Esc, Close and the backdrop close it; focus returns. */
export const Keyboard = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, canvasElement, args }) => {
    const trigger = canvas.getByRole('button', { name: 'Delete project' });
    await userEvent.click(trigger);
    const dialog = await page().findByRole('alertdialog', { name: 'Delete project?' });
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog).toHaveAccessibleDescription(/permanently removes/);
    await expect(args.onOpenChange).toHaveBeenCalledWith(true);
    const inDialog = within(dialog);
    await waitFor(() => expect(inDialog.getByRole('button', { name: 'Cancel' })).toHaveFocus());
    await expect(canvasElement.closest('[inert]')).not.toBeNull();
    await userEvent.tab();
    await expect(inDialog.getByRole('button', { name: 'Delete' })).toHaveFocus();
    await userEvent.tab();
    await expect(inDialog.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.tab();
    await expect(inDialog.getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(inDialog.getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('alertdialog')).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(canvasElement.closest('[inert]')).toBeNull();

    await userEvent.click(trigger);
    await userEvent.click(
      within(await page().findByRole('alertdialog')).getByRole('button', { name: 'Close' }),
    );
    await waitFor(() => expect(page().queryByRole('alertdialog')).toBeNull());
    await expect(trigger).toHaveFocus();

    await userEvent.click(trigger);
    const again = await page().findByRole('alertdialog');
    await userEvent.click(again.parentElement!);
    await waitFor(() => expect(page().queryByRole('alertdialog')).toBeNull());
  },
});

/** With `isDismissable={false}` a backdrop press does nothing; Esc still closes. */
export const NotDismissable = meta.story({
  tags: ['!visual'],
  args: { isDismissable: false },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Delete project' }));
    const dialog = await page().findByRole('alertdialog');
    await userEvent.click(dialog.parentElement!);
    await expect(page().getByRole('alertdialog')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('alertdialog')).toBeNull());
  },
});

/** Esc inside a Select opened from the modal closes only the Select. */
export const WithSelect = meta.story({
  tags: ['!visual'],
  args: {
    role: 'dialog',
    heading: 'Move report',
    children: (
      <Select label="Folder" placeholder="Choose a folder">
        <ListBoxItem id="marketing">Marketing</ListBoxItem>
        <ListBoxItem id="sales">Sales</ListBoxItem>
      </Select>
    ),
    trigger: <Button variant="tertiary">Move report</Button>,
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Move report' }));
    const dialog = await page().findByRole('dialog', { name: 'Move report' });
    await userEvent.click(within(dialog).getByRole('button', { name: /Folder/ }));
    await page().findByRole('listbox');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('listbox')).toBeNull());
    await expect(page().getByRole('dialog', { name: 'Move report' })).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
  },
});
