import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Button } from '../Button/Button';
import { Alert, type AlertStatus } from './Alert';

const meta = preview.meta({
  title: 'Components/Alert',
  component: Alert,
  args: {
    status: 'default',
    title: 'Changes saved',
    description: 'Your profile is up to date.',
  },
  decorators: [(Story) => <div className="w-[400px]">{Story()}</div>],
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Changes saved');
  },
});

const copy: Record<AlertStatus, [string, string]> = {
  default: ['New version available', 'Reload to get the latest features.'],
  accent: ['Scheduled maintenance', 'Sunday 02:00–03:00 UTC.'],
  success: ['Payment received', 'We emailed you a receipt.'],
  warning: ['Storage almost full', 'You have used 92% of your space.'],
  danger: ['Payment failed', 'Update your card to keep your plan.'],
};

export const Statuses = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      {(Object.keys(copy) as AlertStatus[]).map((s) => (
        <Alert key={s} status={s} title={copy[s][0]} description={copy[s][1]} />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Warnings and errors interrupt screen readers; the rest are polite.
    await expect(canvas.getAllByRole('alert')).toHaveLength(2);
    await expect(canvas.getAllByRole('status')).toHaveLength(3);
  },
});

export const TitleOnly = meta.story({
  args: { description: undefined, status: 'success', title: 'Invite sent' },
});

export const WithAction = meta.story({
  args: { status: 'danger', title: 'Payment failed', description: 'Update your card to keep your plan.' },
  render: (args) => (
    <Alert {...args}>
      <Button size="sm" variant="tertiary">
        Update card
      </Button>
    </Alert>
  ),
});
