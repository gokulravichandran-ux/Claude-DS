import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import {
  BulbIcon,
  CalendarIcon,
  ChartColumnIcon,
  ChevronDownIcon,
  ClockIcon,
  CreditCardIcon,
  FaceRobotIcon,
  FileTextIcon,
  GearIcon,
  HouseIcon,
  LayoutSideContentLeftIcon,
  LifeRingIcon,
  PencilToSquareIcon,
  PersonsIcon,
  PictureIcon,
  PlugConnectionIcon,
  TrayIcon,
  VideoIcon,
} from '../../icons';
import { Avatar } from '../Avatar/Avatar';
import { IconButton } from '../Button/Button';
import { Dropdown, MenuItem } from '../Dropdown/Dropdown';
import { NavItem, NavSection, Sidebar, WorkspaceSwitcher } from './Sidebar';

const page = () => within(document.body);

const header = (
  <>
    <Avatar name="Acme Flow" initials="AF" color="accent" size="sm" />
    <span className="text-base font-semibold text-foreground">Acme Flow</span>
    <ChevronDownIcon aria-hidden="true" className="text-foreground" />
    <IconButton
      aria-label="Collapse sidebar"
      variant="ghost"
      size="sm"
      className="ms-auto"
      icon={<LayoutSideContentLeftIcon />}
    />
  </>
);

function AppSidebar({ onWorkspace }: { onWorkspace?: (id: string) => void }) {
  return (
    <Sidebar
      header={header}
      workspace={
        <Dropdown
          trigger={<WorkspaceSwitcher title="Default" subtitle="1 workspace" />}
          onAction={onWorkspace}
          aria-label="Workspaces"
        >
          <MenuItem id="default">Default</MenuItem>
          <MenuItem id="new">Create workspace</MenuItem>
        </Dropdown>
      }
      footer={
        <NavSection label="Support">
          <NavItem href="#feature" icon={<BulbIcon />}>
            Request a Feature
          </NavItem>
          <NavItem href="#support" icon={<LifeRingIcon />}>
            Support Center
          </NavItem>
        </NavSection>
      }
    >
      <NavItem href="#dashboard" icon={<HouseIcon />}>
        Dashboard
      </NavItem>
      <NavItem href="#calendar" icon={<CalendarIcon />}>
        Calendar
      </NavItem>
      <NavItem href="#analytics" icon={<ChartColumnIcon />} isActive>
        Analytics
      </NavItem>
      <NavItem href="#inbox" icon={<TrayIcon />} badge={3} badgeLabel="3 unread">
        Inbox
      </NavItem>
      <NavSection label="Workspace">
        <NavItem href="#organization" icon={<PersonsIcon />}>
          Organization
        </NavItem>
        <NavItem href="#connectors" icon={<PlugConnectionIcon />}>
          Connectors
        </NavItem>
      </NavSection>
      <NavSection label="Publishing">
        <NavItem href="#create" icon={<PencilToSquareIcon />}>
          Create Post
        </NavItem>
        <NavItem href="#schedule" icon={<ClockIcon />}>
          Bulk Schedule
        </NavItem>
        <NavItem href="#posts" icon={<FileTextIcon />}>
          My Posts
        </NavItem>
      </NavSection>
      <NavSection label="AI Tools">
        <NavItem href="#image" icon={<PictureIcon />}>
          AI Image Studio
        </NavItem>
        <NavItem href="#video" icon={<VideoIcon />} isDisabled>
          AI Video Studio
        </NavItem>
      </NavSection>
      <NavSection label="Manage">
        <NavItem href="#settings" icon={<GearIcon />}>
          Settings
        </NavItem>
        <NavItem href="#api" icon={<FaceRobotIcon />}>
          API &amp; AI Agents
        </NavItem>
        <NavItem href="#billing" icon={<CreditCardIcon />}>
          Billing
        </NavItem>
      </NavSection>
    </Sidebar>
  );
}

const meta = preview.meta({
  title: 'Components/Sidebar',
  component: Sidebar,
  args: { children: null },
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <div className="flex h-[960px]">{Story()}</div>],
});

export const Default = meta.story({
  render: () => <AppSidebar />,
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Main' });
    const n = within(nav);
    await expect(n.getByRole('link', { name: 'Analytics' })).toHaveAttribute('aria-current', 'page');
    await expect(n.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
    await expect(n.getByRole('link', { name: 'Inbox 3 unread' })).toHaveAttribute('href', '#inbox');
    await expect(n.getByRole('group', { name: 'Workspace' })).toBeInTheDocument();
    // A disabled item is not a link.
    await expect(n.queryByRole('link', { name: 'AI Video Studio' })).toBeNull();
    await expect(n.getByRole('group', { name: 'Support' })).toBeInTheDocument();
  },
});

/** The Workspace Switcher is a button, so it can open a Dropdown. */
const onWorkspace = fn();

export const SwitchWorkspace = meta.story({
  tags: ['!visual'],
  parameters: { a11y: { context: 'body' } },
  render: () => <AppSidebar onWorkspace={onWorkspace} />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: /Default/ });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    await userEvent.click(trigger);
    await userEvent.click(await page().findByRole('menuitem', { name: 'Create workspace' }));
    await expect(onWorkspace).toHaveBeenCalledWith('new');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

/** Figma "Nav Item" states: default, active, with badge, disabled. Tab reaches each link. */
export const NavItems = meta.story({
  decorators: [(Story) => <div className="w-65 p-3">{Story()}</div>],
  render: () => (
    <nav aria-label="Examples" className="flex flex-col gap-0.5">
      <NavItem href="#a" icon={<HouseIcon />}>
        Dashboard
      </NavItem>
      <NavItem href="#b" icon={<HouseIcon />} isActive>
        Dashboard (active)
      </NavItem>
      <NavItem href="#c" icon={<TrayIcon />} badge={3}>
        Inbox
      </NavItem>
      <NavItem href="#d" icon={<HouseIcon />} isDisabled>
        Disabled
      </NavItem>
    </nav>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Dashboard' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Inbox 3' })).toHaveFocus();
    (document.activeElement as HTMLElement | null)?.blur();
  },
});

export const WorkspaceSwitcherOnly = meta.story({
  decorators: [(Story) => <div className="w-65 p-3">{Story()}</div>],
  render: () => <WorkspaceSwitcher title="Default" subtitle="1 workspace" />,
});
