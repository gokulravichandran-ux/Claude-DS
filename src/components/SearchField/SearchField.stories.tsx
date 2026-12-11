import { expect, fn, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { SearchField } from './SearchField';

const meta = preview.meta({
  title: 'Components/Search Field',
  component: SearchField,
  args: { 'aria-label': 'Search invoices', placeholder: 'Search invoices…', onSubmit: fn(), onClear: fn() },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
});

export const Default = meta.story({
  play: async ({ canvas, args }) => {
    const box = canvas.getByRole('searchbox', { name: 'Search invoices' });
    await expect(canvas.queryByRole('button', { name: 'Clear search' })).toBeNull();
    await userEvent.type(box, 'acme{enter}');
    await expect(args.onSubmit).toHaveBeenCalledWith('acme');
    await userEvent.keyboard('{Escape}');
    await expect(box).toHaveValue('');
    await expect(args.onClear).toHaveBeenCalledTimes(1);
  },
});

export const WithValue = meta.story({
  args: { defaultValue: 'invoices 2026' },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }));
    await expect(canvas.getByRole('searchbox')).toHaveValue('');
    await expect(args.onClear).toHaveBeenCalled();
  },
});

export const Secondary = meta.story({
  args: { variant: 'secondary' },
  decorators: [(Story) => <div className="rounded-3xl bg-surface p-4 shadow-surface">{Story()}</div>],
});

export const WithLabel = meta.story({
  args: { label: 'Search', 'aria-label': undefined, description: 'Searches titles and customer names.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('searchbox', { name: 'Search' })).toHaveAccessibleDescription(
      'Searches titles and customer names.',
    );
  },
});

export const Disabled = meta.story({ args: { isDisabled: true } });
