import { useEffect } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button';
import { Toast, ToastProvider, type ToastStatus, toast } from './Toast';

const page = () => within(document.body);

const meta = preview.meta({
  title: 'Components/Toast',
  component: Toast,
  args: {
    title: 'Changes saved',
    description: 'Your profile is up to date.',
    status: 'default',
    action: { label: 'Undo', onAction: fn() },
  },
});

export const Default = meta.story({});

/** Figma `status`: the icon and title take the status colour. */
export const Statuses = meta.story({
  render: (args) => (
    <div className="flex flex-col gap-4">
      {(['default', 'accent', 'success', 'warning', 'danger'] as ToastStatus[]).map((status) => (
        <Toast key={status} {...args} status={status} />
      ))}
    </div>
  ),
});

export const TitleOnly = meta.story({ args: { description: undefined, action: undefined } });

/** The close button appears on hover and keyboard focus. */
export const WithClose = meta.story({
  args: { onClose: fn(), action: undefined },
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    const close = canvas.getByRole('button', { name: 'Close notification' });
    await expect(close).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClose).toHaveBeenCalled();
  },
});

function Seed() {
  useEffect(() => {
    toast.clear();
    toast({
      title: 'Report exported',
      description: 'analytics-q3.csv is ready.',
      status: 'success',
      timeout: 0,
    });
    toast({ title: 'Changes saved', action: { label: 'Undo', onAction: () => {} }, timeout: 0 });
  }, []);
  return null;
}

/** `toast()` queues toasts into the `ToastProvider` (bottom-end by default). */
export const Provider = meta.story({
  tags: ['overlay'],
  parameters: { a11y: { context: 'body' }, docs: { story: { inline: false, height: '260px' } } },
  render: () => (
    <>
      <Seed />
      <ToastProvider />
    </>
  ),
});

/** Showing, acting on, closing and timing out toasts. */
export const Queue = meta.story({
  tags: ['!visual'],
  parameters: { a11y: { context: 'body' } },
  args: { action: { label: 'Undo', onAction: fn() } },
  render: (args) => (
    <>
      <div className="flex gap-2">
        <Button onClick={() => toast({ title: 'Changes saved', action: args.action, timeout: 0 })}>
          Save
        </Button>
        <Button variant="tertiary" onClick={() => toast({ title: 'Link copied', timeout: 300 })}>
          Copy link
        </Button>
        <Button
          variant="danger-soft"
          onClick={() => toast({ title: 'Upload failed', status: 'danger', timeout: 0 })}
        >
          Upload
        </Button>
      </div>
      <ToastProvider />
    </>
  ),
  play: async ({ canvas, args }) => {
    toast.clear();
    const region = page().getByRole('region', { name: 'Notifications' });
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    const saved = await within(region).findByRole('status');
    await expect(saved).toHaveTextContent('Changes saved');
    await userEvent.click(within(saved).getByRole('button', { name: 'Undo' }));
    await expect(args.action!.onAction).toHaveBeenCalled();
    await waitFor(() => expect(within(region).queryByText('Changes saved')).toBeNull());

    await userEvent.click(canvas.getByRole('button', { name: 'Upload' }));
    const failed = await within(region).findByRole('alert');
    await userEvent.click(within(failed).getByRole('button', { name: 'Close notification' }));
    await waitFor(() => expect(within(region).queryByRole('alert')).toBeNull());

    await userEvent.click(canvas.getByRole('button', { name: 'Copy link' }));
    await expect(await within(region).findByText('Link copied')).toBeInTheDocument();
    await waitFor(() => expect(within(region).queryByText('Link copied')).toBeNull(), { timeout: 2000 });
  },
});
