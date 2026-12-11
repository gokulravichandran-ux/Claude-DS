import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { EyeIcon, FileIcon, HeartIcon, PersonsIcon } from '../../icons';
import { StatCard } from './StatCard';

const meta = preview.meta({
  title: 'Patterns/Stat Card',
  component: StatCard,
  args: {
    title: 'Followers',
    value: '43,520',
    delta: '+4.1%',
    trend: 'up',
    caption: '+1,712 in 30 days',
    icon: <PersonsIcon />,
  },
  argTypes: { icon: { control: false } },
  decorators: [(Story) => <div className="w-[272px]">{Story()}</div>],
});

export const Up = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Followers' })).toBeInTheDocument();
    await expect(canvas.getByText('+4.1%')).toBeInTheDocument();
  },
});
export const Down = meta.story({
  args: {
    title: 'Engagement rate',
    value: '4.6%',
    delta: '−0.4 pts',
    trend: 'down',
    caption: '33,120 engagements',
    icon: <HeartIcon />,
  },
});
export const Neutral = meta.story({
  args: {
    title: 'Posts published',
    value: '82',
    delta: '0',
    trend: 'neutral',
    caption: '14 scheduled next 7 days',
    icon: <FileIcon />,
  },
});

export const Row = meta.story({
  decorators: [(Story) => <div className="w-[1100px]">{Story()}</div>],
  render: () => (
    <div className="grid grid-cols-4 gap-4">
      <StatCard
        title="Followers"
        value="43,520"
        delta="+4.1%"
        trend="up"
        caption="+1,712 in 30 days"
        icon={<PersonsIcon />}
      />
      <StatCard
        title="Impressions"
        value="734K"
        delta="+16.9%"
        trend="up"
        caption="vs 628K last period"
        icon={<EyeIcon />}
      />
      <StatCard
        title="Engagement rate"
        value="5.0%"
        delta="+0.4 pts"
        trend="up"
        caption="36,510 engagements"
        icon={<HeartIcon />}
      />
      <StatCard
        title="Posts published"
        value="82"
        delta="+12"
        trend="up"
        caption="14 scheduled next 7 days"
        icon={<FileIcon />}
      />
    </div>
  ),
});
