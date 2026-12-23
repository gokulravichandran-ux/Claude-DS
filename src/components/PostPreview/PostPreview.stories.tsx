import { expect, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { PostPreview } from './PostPreview';

// The Create post caption from Figma: 312 characters, so X is 32 over its 280 limit.
const caption =
  'Spring is almost here, and so is our biggest update yet. On 24 Dec we launch Flow Boards: plan every post, see the whole week at a glance and publish to 7 networks from one place. Early access is open now for teams of all sizes. Tap the link in bio to join the waitlist for 3 months free. #springlaunch #acmeflow';
const account = { name: 'Acme Flow', handle: '@acmeflow', initials: 'AF' };
const media = [{ alt: 'Flow Boards on a laptop' }, { alt: 'The weekly planner' }];

const meta = preview.meta({
  title: 'Components/PostPreview',
  component: PostPreview,
  args: { platform: 'instagram', account, caption, media },
});

/** Figma `platform=instagram`: media first (square), carousel dots, caption under it cut with “… more”. */
export const Instagram = meta.story({
  play: async ({ canvas }) => {
    const fig = canvas.getByRole('figure', { name: 'Instagram preview' });
    await expect(within(fig).getByRole('img', { name: 'Acme Flow, Instagram' })).toBeInTheDocument();
    // The visible text is cut, the full caption is still read out.
    await expect(fig).toHaveTextContent('… more');
    await expect(within(fig).getByText(caption)).toHaveClass('sr-only');
  },
});

/** Figma `platform=linkedin`: caption first, cut after about 3 lines; 1.91:1 media; labelled actions. */
export const LinkedIn = meta.story({
  args: { platform: 'linkedin' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('figure', { name: 'LinkedIn preview' })).toHaveTextContent(
      '1,204 followers',
    );
  },
});

/** Figma `platform=x`: full caption and 16:9 media. Over 280 characters shows the warning and the count. */
export const X = meta.story({
  args: { platform: 'x' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent(
      '32 characters over X’s 280 limit. Shorten it or customise the X version.',
    );
    await expect(canvas.getByText('312 / 280')).toBeInTheDocument();
  },
});

/** Under the limit there is no warning. */
export const XWithinLimit = meta.story({
  args: {
    platform: 'x',
    caption: 'Flow Boards launch on 24 Dec. Join the waitlist: link in bio. #springlaunch',
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('status')).toBeNull();
  },
});

/** Figma `showMedia=false`: a text-only post. */
export const TextOnly = meta.story({
  args: { platform: 'linkedin', showMedia: false },
});

/** The three platforms side by side, same caption and images. */
export const Platforms = meta.story({
  render: (args) => (
    <div className="flex items-start gap-6">
      <PostPreview {...args} platform="instagram" />
      <PostPreview {...args} platform="linkedin" />
      <PostPreview {...args} platform="x" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('figure')).toHaveLength(3);
  },
});
