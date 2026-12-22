import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Button } from '../Button/Button';
import { ListBoxItem, Select } from '../Select/Select';
import { Chip } from '../Chip/Chip';
import { Modal, ModalFooter, ModalHeader } from './Modal';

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

const fullFooter = (close: () => void) => (
  <>
    <Button variant="tertiary" onClick={close}>
      Save draft
    </Button>
    <Button variant="secondary">Request approval</Button>
    <Button>Schedule post</Button>
  </>
);
const fullOverlay = { ...overlay, docs: { story: { inline: false, height: '560px' } } };

/** Figma `size=full`: Modal Header (close, title, status), the body, and a Modal Footer with the actions. */
export const FullScreen = meta.story({
  tags: ['overlay'],
  parameters: fullOverlay,
  args: {
    defaultOpen: true,
    size: 'full',
    role: 'dialog',
    heading: 'Create post',
    status: (
      <Chip color="default" variant="soft" size="sm">
        Draft · saved 2 min ago
      </Chip>
    ),
    footerMeta: 'Scheduled for Thu, 24 Dec 2026 · 6:30 PM IST',
    footer: fullFooter,
    children: (
      <div className="grid h-full grid-cols-[20rem_1fr_27.5rem] divide-x divide-separator">
        <section aria-label="Accounts" className="bg-surface p-6 text-sm text-muted">
          Accounts
        </section>
        <section aria-label="Compose" className="bg-surface p-6 text-sm text-muted">
          Content and schedule
        </section>
        <section aria-label="Preview" className="p-6 text-sm text-muted">
          Preview and checks
        </section>
      </div>
    ),
  },
  play: async () => {
    const dialog = await page().findByRole('dialog', { name: 'Create post' });
    await expect(dialog).toHaveAttribute('data-size', 'full');
    await expect(
      within(dialog).getByText('Scheduled for Thu, 24 Dec 2026 · 6:30 PM IST'),
    ).toBeInTheDocument();
    await expect(within(dialog).getByRole('button', { name: 'Schedule post' })).toBeInTheDocument();
  },
});

/** Opening moves focus to Close; Tab stays inside; Esc closes and focus returns to the trigger. */
export const FullScreenKeyboard = meta.story({
  tags: ['!visual'],
  parameters: fullOverlay,
  args: {
    size: 'full',
    role: 'dialog',
    trigger: <Button>Create post</Button>,
    heading: 'Create post',
    footer: fullFooter,
    children: <p className="p-6 text-sm">Body</p>,
  },
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole('button', { name: 'Create post' });
    await userEvent.click(trigger);
    const dialog = await page().findByRole('dialog', { name: 'Create post' });
    await waitFor(() => expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus());
    await userEvent.tab({ shift: true });
    await expect(within(dialog).getByRole('button', { name: 'Schedule post' })).toHaveFocus();
    await userEvent.tab();
    await expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
    await expect(trigger).toHaveFocus();
  },
});

/** The two bars on their own (Figma “Modal Header” and “Modal Footer”), for screens that build their own layout. */
export const HeaderAndFooterParts = meta.story({
  parameters: { a11y: knownContrastIssue.a11y, docs: { story: { inline: true } } },
  render: () => (
    <div className="flex w-[60rem] flex-col">
      <ModalHeader
        onClose={() => {}}
        status={
          <Chip color="default" variant="soft" size="sm">
            Draft · saved 2 min ago
          </Chip>
        }
        actions={
          <>
            <Button variant="tertiary">Save draft</Button>
            <Button variant="secondary">Preview</Button>
          </>
        }
      >
        Create post
      </ModalHeader>
      <div className="h-24 bg-background" />
      <ModalFooter meta="Scheduled for Thu, 24 Dec 2026 · 6:30 PM IST">
        <Button variant="tertiary">Save draft</Button>
        <Button variant="secondary">Request approval</Button>
        <Button>Schedule post</Button>
      </ModalFooter>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Create post' })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  },
});
