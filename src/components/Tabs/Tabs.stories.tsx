import { expect, fn, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Tab, TabList, TabPanel, Tabs } from './Tabs';

const meta = preview.meta({
  title: 'Components/Tabs',
  component: Tabs,
  args: { variant: 'primary', onSelectionChange: fn(), children: null },
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Report sections">
        <Tab id="overview">Overview</Tab>
        <Tab id="analytics">Analytics</Tab>
        <Tab id="reports">Reports</Tab>
      </TabList>
      <TabPanel id="overview" className="text-sm text-muted">
        Summary of this week's activity.
      </TabPanel>
      <TabPanel id="analytics" className="text-sm text-muted">
        Traffic and engagement charts.
      </TabPanel>
      <TabPanel id="reports" className="text-sm text-muted">
        Scheduled and exported reports.
      </TabPanel>
    </Tabs>
  ),
});

export const Primary = meta.story({});

/** ← → move and select (wrapping); Home/End jump; Tab moves into the panel. */
export const Keyboard = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, args }) => {
    const tab = (name: string) => canvas.getByRole('tab', { name });
    await expect(tab('Overview')).toHaveAttribute('aria-selected', 'true');
    await expect(canvas.getByRole('tabpanel', { name: 'Overview' })).toHaveTextContent('Summary');
    await userEvent.tab();
    await expect(tab('Overview')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(tab('Analytics')).toHaveFocus();
    await expect(tab('Analytics')).toHaveAttribute('aria-selected', 'true');
    await expect(args.onSelectionChange).toHaveBeenCalledWith('analytics');
    await expect(canvas.getByRole('tabpanel', { name: 'Analytics' })).toBeInTheDocument();
    await userEvent.keyboard('{End}');
    await expect(tab('Reports')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(tab('Overview')).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(tab('Reports')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(tab('Overview')).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('tabpanel', { name: 'Overview' })).toHaveFocus();
    await userEvent.click(tab('Reports'));
    await expect(canvas.getByRole('tabpanel', { name: 'Reports' })).toBeInTheDocument();
  },
});

export const Secondary = meta.story({ args: { variant: 'secondary' } });

export const DisabledTab = meta.story({
  render: (args) => (
    <Tabs {...args}>
      <TabList aria-label="Report sections">
        <Tab id="overview">Overview</Tab>
        <Tab id="analytics" isDisabled>
          Analytics
        </Tab>
        <Tab id="reports">Reports</Tab>
      </TabList>
      <TabPanel id="overview">Summary</TabPanel>
      <TabPanel id="reports">Reports</TabPanel>
    </Tabs>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: 'Reports' })).toHaveFocus();
    await userEvent.click(canvas.getByRole('tab', { name: 'Analytics' }), { pointerEventsCheck: 0 });
    await expect(canvas.getByRole('tab', { name: 'Reports' })).toHaveAttribute('aria-selected', 'true');
    // Leave the story without a keyboard focus ring for the screenshot.
    (document.activeElement as HTMLElement | null)?.blur();
  },
});

export const DefaultSelected = meta.story({
  args: { defaultSelectedKey: 'analytics', variant: 'secondary' },
});
