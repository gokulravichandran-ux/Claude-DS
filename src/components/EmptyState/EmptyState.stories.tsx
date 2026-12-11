import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { FileTextIcon, PlusIcon } from '../../icons';
import { Button } from '../Button/Button';
import { EmptyState } from './EmptyState';

const meta = preview.meta({
  title: 'Components/Empty State',
  component: EmptyState,
  args: {
    size: 'sm',
    title: 'No invoices yet',
    description: 'Invoices you create will appear here.',
  },
  decorators: [(Story) => <div className="w-[400px] rounded-3xl bg-surface shadow-surface">{Story()}</div>],
});

export const Small = meta.story({
  render: (args) => (
    <EmptyState
      {...args}
      action={
        <Button size="sm" variant="tertiary" iconStart={<PlusIcon />}>
          Create invoice
        </Button>
      }
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'No invoices yet', level: 3 })).toBeInTheDocument();
    await expect(canvas.getByRole('button', { name: 'Create invoice' })).toBeInTheDocument();
  },
});

export const Large = meta.story({
  args: { size: 'lg', icon: <FileTextIcon /> },
  parameters: knownContrastIssue,
  render: (args) => (
    <EmptyState {...args} action={<Button iconStart={<PlusIcon />}>Create invoice</Button>} />
  ),
});

export const NoResults = meta.story({
  args: {
    title: 'No results for “acme”',
    description: 'Try a different spelling or clear filters.',
    icon: null,
  },
});
