import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Avatar } from '../Avatar/Avatar';
import { AvatarGroup } from './AvatarGroup';

const people = [
  { name: 'Jane Cooper', color: 'accent' },
  { name: 'Wade Warren', color: 'success' },
  { name: 'Esther Howard', color: 'warning' },
  { name: 'Cameron Williamson', color: 'danger' },
  { name: 'Brooklyn Simmons', color: 'default' },
  { name: 'Leslie Alexander', color: 'accent' },
  { name: 'Jenny Wilson', color: 'success' },
] as const;

const meta = preview.meta({
  title: 'Components/Avatar Group',
  component: AvatarGroup,
  args: { 'aria-label': 'Project members', max: 4, size: 'md', children: null },
  render: (args) => (
    <AvatarGroup {...args}>
      {people.map((p) => (
        <Avatar key={p.name} name={p.name} color={p.color} size={args.size} />
      ))}
    </AvatarGroup>
  ),
});

export const WithCount = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Project members' })).toBeInTheDocument();
    await expect(canvas.getByRole('img', { name: '3 more' })).toHaveTextContent('+3');
    await expect(canvas.getAllByRole('img')).toHaveLength(5);
  },
});
export const Small = meta.story({ args: { size: 'sm' } });
export const Large = meta.story({ args: { size: 'lg' } });
export const AllShown = meta.story({ args: { max: 10 } });
