import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { ArrowUpRightFromSquareIcon, ChevronDownIcon, CopyIcon, PencilIcon, TrashBinIcon } from '../../icons';
import { Button } from '../Button/Button';
import { Dropdown, DropdownMenu, MenuItem, MenuSection, MenuSeparator } from './Dropdown';

const page = () => within(document.body);
// Danger items use danger text (known contrast issue); panels render outside the story root.
const overlay = { a11y: { context: 'body', ...knownContrastIssue.a11y } };

const items = (
  <>
    <MenuSection title="Actions">
      <MenuItem id="edit" icon={<PencilIcon />} shortcut="⌘E">
        Edit
      </MenuItem>
      <MenuItem id="duplicate" icon={<CopyIcon />} shortcut="⌘D">
        Duplicate
      </MenuItem>
      <MenuItem id="share" icon={<ArrowUpRightFromSquareIcon />}>
        Share
      </MenuItem>
      <MenuItem id="archive" isDisabled>
        Archive
      </MenuItem>
    </MenuSection>
    <MenuSeparator />
    <MenuItem id="delete" variant="danger" icon={<TrashBinIcon />}>
      Delete
    </MenuItem>
  </>
);

const meta = preview.meta({
  title: 'Components/Dropdown',
  component: Dropdown,
  args: {
    trigger: (
      <Button variant="tertiary" iconEnd={<ChevronDownIcon />}>
        Options
      </Button>
    ),
    children: items,
    onAction: fn(),
  },
  argTypes: { trigger: { control: false }, children: { control: false } },
  decorators: [(Story) => <div className="min-h-72">{Story()}</div>],
  parameters: overlay,
});

export const Default = meta.story({ tags: ['overlay'], args: { defaultOpen: true } });

/** The panel and item states on their own (Figma "Dropdown Menu" and "Menu Item"). */
export const Menu = meta.story({
  render: () => (
    <DropdownMenu aria-label="Actions" className="w-max">
      {items}
    </DropdownMenu>
  ),
});

/** ↓ opens on the first item; arrows, Home/End and typing move; Enter chooses and focus returns to the trigger. */
export const Keyboard = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole('button', { name: 'Options' });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    const menu = await page().findByRole('menu', { name: 'Options' });
    const item = (name: string) => within(menu).getByRole('menuitem', { name });
    await waitFor(() => expect(item('Edit')).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}');
    await expect(item('Duplicate')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(item('Share')).toHaveFocus();
    // The disabled item is skipped.
    await userEvent.keyboard('{ArrowDown}');
    await expect(item('Delete')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(item('Edit')).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(item('Delete')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(item('Edit')).toHaveFocus();
    await userEvent.keyboard('s');
    await expect(item('Share')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onAction).toHaveBeenCalledWith('share');
    await waitFor(() => expect(page().queryByRole('menu')).toBeNull());
    await expect(trigger).toHaveFocus();
    // ↑ opens on the last item; Esc closes.
    await userEvent.keyboard('{ArrowUp}');
    await waitFor(() => expect(page().getByRole('menuitem', { name: 'Delete' })).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('menu')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
});

export const Mouse = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole('button', { name: 'Options' });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(await page().findByRole('menuitem', { name: 'Archive' }), {
      pointerEventsCheck: 0,
    });
    await expect(args.onAction).not.toHaveBeenCalled();
    await userEvent.click(page().getByRole('menuitem', { name: 'Delete' }));
    await expect(args.onAction).toHaveBeenCalledWith('delete');
    await waitFor(() => expect(page().queryByRole('menu')).toBeNull());
  },
});
