import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { GlobeIcon } from '../../icons';
import { ListBoxItem, Select } from './Select';

const page = () => within(document.body);
const overlay = { a11y: { context: 'body' } };

const countries = [
  'Argentina',
  'Australia',
  'Brazil',
  'Canada',
  'India',
  'Japan',
  'United Kingdom',
  'United States',
];

const meta = preview.meta({
  title: 'Components/Select',
  component: Select,
  args: {
    label: 'Country',
    placeholder: 'Select a country',
    description: 'Where you pay taxes.',
    onSelectionChange: fn(),
    children: countries.map((c) => (
      <ListBoxItem key={c} id={c.toLowerCase().replace(/ /g, '-')}>
        {c}
      </ListBoxItem>
    )),
  },
  argTypes: { children: { control: false } },
  decorators: [(Story) => <div className="w-64">{Story()}</div>],
});

export const Default = meta.story({});

export const WithValue = meta.story({ args: { defaultSelectedKey: 'argentina' } });

export const Secondary = meta.story({
  args: { variant: 'secondary', defaultSelectedKey: 'argentina' },
  decorators: [(Story) => <div className="rounded-3xl bg-surface p-4 shadow-surface">{Story()}</div>],
});

export const WithStartIcon = meta.story({ args: { startIcon: <GlobeIcon />, defaultSelectedKey: 'india' } });

export const Required = meta.story({ args: { isRequired: true } });

export const Invalid = meta.story({
  args: { isInvalid: true, errorMessage: 'Please select a country.' },
  parameters: knownContrastIssue,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /Country/ });
    await expect(trigger).toHaveAttribute('aria-invalid', 'true');
    await expect(trigger).toHaveAccessibleDescription('Please select a country.');
  },
});

export const Disabled = meta.story({
  args: { isDisabled: true, defaultSelectedKey: 'argentina' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /Country/ })).toBeDisabled();
  },
});

export const Open = meta.story({
  tags: ['overlay'],
  args: { defaultOpen: true, defaultSelectedKey: 'argentina' },
  parameters: overlay,
  decorators: [(Story) => <div className="min-h-96">{Story()}</div>],
});

/** List box items with a description, an icon, a disabled and a danger option. */
export const ItemOptions = meta.story({
  tags: ['overlay'],
  parameters: { a11y: { context: 'body', ...knownContrastIssue.a11y } },
  args: {
    label: 'Visibility',
    placeholder: 'Choose who can see this',
    description: undefined,
    defaultOpen: true,
    defaultSelectedKey: 'team',
    children: [
      <ListBoxItem key="team" id="team" description="Everyone in your workspace">
        Team
      </ListBoxItem>,
      <ListBoxItem key="public" id="public" icon={<GlobeIcon />} description="Anyone with the link">
        Public
      </ListBoxItem>,
      <ListBoxItem key="guests" id="guests" isDisabled>
        Guests (upgrade to use)
      </ListBoxItem>,
      <ListBoxItem key="nobody" id="nobody" variant="danger">
        Nobody (unpublish)
      </ListBoxItem>,
    ],
  },
  decorators: [(Story) => <div className="min-h-80">{Story()}</div>],
});

/** ↓ opens; arrows and typing move; Enter selects and focus returns; reopening focuses the selected option. */
export const Keyboard = meta.story({
  tags: ['!visual'],
  parameters: overlay,
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    const trigger = canvas.getByRole('button', { name: 'Country Select a country' });
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
    await expect(trigger).toHaveAccessibleDescription('Where you pay taxes.');
    await userEvent.keyboard('{ArrowDown}');
    const list = await page().findByRole('listbox', { name: 'Country' });
    const option = (name: string) => within(list).getByRole('option', { name });
    await waitFor(() => expect(option('Argentina')).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await expect(option('Australia')).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(option('United States')).toHaveFocus();
    await userEvent.keyboard('j');
    await expect(option('Japan')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSelectionChange).toHaveBeenCalledWith('japan');
    await waitFor(() => expect(page().queryByRole('listbox')).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAccessibleName('Country Japan');
    await userEvent.keyboard('{Enter}');
    const selected = await page().findByRole('option', { name: 'Japan' });
    await expect(selected).toHaveAttribute('aria-selected', 'true');
    await waitFor(() => expect(selected).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('listbox')).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAccessibleName('Country Japan');
  },
});

export const Mouse = meta.story({
  tags: ['!visual'],
  parameters: overlay,
  args: { name: 'country' },
  play: async ({ canvas, canvasElement }) => {
    // Clicking the label or the trigger opens the list.
    await userEvent.click(canvas.getByText('Country'));
    await userEvent.click(await page().findByRole('option', { name: 'Canada' }));
    await expect(canvas.getByRole('button', { name: 'Country Canada' })).toBeInTheDocument();
    await expect(canvasElement.querySelector('input[name=country]')).toHaveValue('canada');
  },
});
