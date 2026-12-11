import { expect } from 'storybook/test';
import preview from '../../.storybook/preview';
import { Icon, icons, type IconName } from '../icons';
import { Card, Page } from './Page';

const names = Object.keys(icons) as IconName[];

function IconGrid() {
  return (
    <Page
      title="Icons"
      intro={`${names.length} icons, one per Figma component Icon/<name>. Use <Icon name="house" /> or import HouseIcon. Colour follows the text colour.`}
    >
      <Card className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2">
        {names.map((name) => (
          <div key={name} className="flex flex-col items-center gap-2 rounded-xl p-3 text-center">
            <Icon name={name} />
            <span className="text-xs break-all text-muted">{name}</span>
          </div>
        ))}
      </Card>
    </Page>
  );
}

const meta = preview.meta({ title: 'Foundations/Icons', parameters: { layout: 'fullscreen' } });

export const AllIcons = meta.story({
  render: () => <IconGrid />,
  play: async ({ canvasElement }) => {
    // Every icon renders an <svg> with real artwork and is hidden from screen readers by default.
    const svgs = canvasElement.querySelectorAll('svg[data-icon]');
    await expect(svgs.length).toBe(names.length);
    for (const svg of svgs) {
      await expect(svg.getAttribute('aria-hidden')).toBe('true');
      await expect(svg.querySelector('path, circle, rect')).not.toBeNull();
    }
  },
});

export const WithAccessibleName = meta.story({
  render: () => (
    <div className="p-8 text-foreground">
      <Icon name="bell" title="Notifications" size={24} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('svg');
    await expect(svg?.getAttribute('role')).toBe('img');
    await expect(svg?.querySelector('title')?.textContent).toBe('Notifications');
  },
});
