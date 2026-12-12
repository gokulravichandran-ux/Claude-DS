import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import {
  LogoBlueskyIcon,
  LogoFacebookIcon,
  LogoGoogleIcon,
  LogoInstagramIcon,
  LogoLinkedinIcon,
  LogoXIcon,
} from '../../icons';
import { Tag, TagGroup } from './Tag';

const meta = preview.meta({
  title: 'Components/Tag',
  component: Tag,
  args: { children: 'Bluesky', icon: <LogoBlueskyIcon />, size: 'md', variant: 'default' },
  argTypes: { icon: { control: false } },
});

export const Default = meta.story({});

export const Variants = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} className="flex items-center gap-2">
          <Tag size={size} icon={<LogoBlueskyIcon />}>
            Bluesky
          </Tag>
          <Tag size={size} variant="surface" icon={<LogoBlueskyIcon />}>
            Bluesky
          </Tag>
          <Tag size={size} isSelected icon={<LogoBlueskyIcon />}>
            Bluesky
          </Tag>
          <Tag size={size} isDisabled icon={<LogoBlueskyIcon />}>
            Bluesky
          </Tag>
        </div>
      ))}
    </div>
  ),
});

export const PlatformFilter = meta.story({
  args: { onClick: fn() },
  render: () => (
    <TagGroup
      aria-label="Platforms"
      selectionMode="single"
      defaultSelectedKeys={['all']}
      size="lg"
      variant="surface"
    >
      <Tag id="all">All platforms</Tag>
      <Tag id="bluesky" icon={<LogoBlueskyIcon />}>
        Bluesky
      </Tag>
      <Tag id="facebook" icon={<LogoFacebookIcon />}>
        Facebook
      </Tag>
      <Tag id="google" icon={<LogoGoogleIcon />}>
        Google Business Profile
      </Tag>
      <Tag id="instagram" icon={<LogoInstagramIcon />}>
        Instagram
      </Tag>
      <Tag id="linkedin" icon={<LogoLinkedinIcon />}>
        LinkedIn
      </Tag>
      <Tag id="x" icon={<LogoXIcon />}>
        X
      </Tag>
    </TagGroup>
  ),
  play: async ({ canvas }) => {
    const all = canvas.getByRole('button', { name: 'All platforms' });
    const instagram = canvas.getByRole('button', { name: 'Instagram' });
    await expect(all).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(instagram);
    await expect(instagram).toHaveAttribute('aria-pressed', 'true');
    await expect(all).toHaveAttribute('aria-pressed', 'false');
  },
});

export const MultipleSelection = meta.story({
  render: () => (
    <TagGroup aria-label="Topics" selectionMode="multiple" defaultSelectedKeys={['design']}>
      <Tag id="design">Design</Tag>
      <Tag id="research">Research</Tag>
      <Tag id="code">Code</Tag>
    </TagGroup>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Code' }));
    await expect(canvas.getByRole('button', { name: 'Design' })).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('button', { name: 'Code' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('button', { name: 'Code' })).toHaveAttribute('aria-pressed', 'false');
  },
});

export const Removable = meta.story({
  render: function Render() {
    const [tags, setTags] = useState(['Design', 'Research', 'Code']);
    return (
      <TagGroup aria-label="Skills" selectionMode="none">
        {tags.map((t) => (
          <Tag key={t} id={t} onRemove={() => setTags(tags.filter((x) => x !== t))}>
            {t}
          </Tag>
        ))}
      </TagGroup>
    );
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Research' }));
    await expect(canvas.queryByText('Research')).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Design' })).not.toHaveAttribute('aria-pressed');
  },
});
