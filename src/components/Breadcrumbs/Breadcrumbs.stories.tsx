import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { HouseIcon } from '../../icons';
import { Breadcrumbs, BreadcrumbsItem } from './Breadcrumbs';

const meta = preview.meta({
  title: 'Components/Breadcrumbs',
  component: Breadcrumbs,
  args: { children: null },
});

export const Default = meta.story({
  render: () => (
    <Breadcrumbs>
      <BreadcrumbsItem href="#dashboard" icon={<HouseIcon />}>
        Dashboard
      </BreadcrumbsItem>
      <BreadcrumbsItem href="#reports">Reports</BreadcrumbsItem>
      <BreadcrumbsItem href="#analytics">Analytics</BreadcrumbsItem>
    </Breadcrumbs>
  ),
  play: async ({ canvas }) => {
    const nav = canvas.getByRole('navigation', { name: 'Breadcrumbs' });
    await expect(nav.querySelectorAll('li')).toHaveLength(3);
    await expect(canvas.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('href', '#dashboard');
    await expect(canvas.getByRole('link', { name: 'Reports' })).toBeInTheDocument();
    // The last item is the current page: not a link.
    await expect(canvas.queryByRole('link', { name: 'Analytics' })).toBeNull();
    await expect(canvas.getByText('Analytics').closest('[aria-current]')).toHaveAttribute(
      'aria-current',
      'page',
    );
  },
});

export const WithoutSection = meta.story({
  render: () => (
    <Breadcrumbs>
      <BreadcrumbsItem href="#dashboard" icon={<HouseIcon />}>
        Dashboard
      </BreadcrumbsItem>
      <BreadcrumbsItem>Analytics</BreadcrumbsItem>
    </Breadcrumbs>
  ),
});
