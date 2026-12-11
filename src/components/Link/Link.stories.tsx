import { expect, fn, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Link } from './Link';

const meta = preview.meta({
  title: 'Components/Link',
  component: Link,
  args: { children: 'View billing history', href: '#billing', className: 'text-sm' },
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'View billing history' });
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
});

export const External = meta.story({
  args: { children: 'Status page', href: 'https://example.com', isExternal: true },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: /Status page/ });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAccessibleName('Status page (opens in a new tab)');
  },
});

export const Disabled = meta.story({
  args: { children: 'Unavailable report', isDisabled: true, onClick: fn() },
  play: async ({ canvas, args }) => {
    const link = canvas.getByText('Unavailable report').closest('a');
    await expect(link).toHaveAttribute('aria-disabled', 'true');
    await expect(link).not.toHaveAttribute('href');
    if (link) await userEvent.click(link, { pointerEventsCheck: 0 });
    await expect(args.onClick).not.toHaveBeenCalled();
  },
});

export const InText = meta.story({
  render: () => (
    <p className="max-w-md text-sm text-foreground">
      Your plan renews on 1 January. <Link href="#plans">Compare plans</Link> or{' '}
      <Link href="https://example.com" isExternal>
        read the pricing FAQ
      </Link>
      .
    </p>
  ),
});
