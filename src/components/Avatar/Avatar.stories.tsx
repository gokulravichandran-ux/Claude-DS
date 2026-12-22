import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { Avatar, type AvatarColor } from './Avatar';

const colors: AvatarColor[] = ['default', 'accent', 'success', 'warning', 'danger'];

const meta = preview.meta({
  title: 'Components/Avatar',
  component: Avatar,
  args: { name: 'Jane Cooper', size: 'md', variant: 'default', color: 'default' },
});

export const Initials = meta.story({
  play: async ({ canvas }) => {
    const avatar = canvas.getByRole('img', { name: 'Jane Cooper' });
    await expect(avatar).toHaveTextContent('JC');
  },
});

export const Image = meta.story({
  args: { src: 'assets/avatar-1.png' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Jane Cooper' })).toHaveAttribute(
      'src',
      'assets/avatar-1.png',
    );
  },
});

export const BrokenImageFallsBack = meta.story({
  args: { src: 'assets/does-not-exist.png' },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('JC')).toBeInTheDocument();
  },
});

export const Colors = meta.story({
  render: () => (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        {colors.map((c) => (
          <Avatar key={c} name={`${c} user`} initials="JD" color={c} />
        ))}
      </div>
      <div className="flex gap-3">
        {colors.map((c) => (
          <Avatar key={c} name={`${c} soft user`} initials="JD" color={c} variant="soft" />
        ))}
      </div>
    </div>
  ),
});

export const Sizes = meta.story({
  render: () => (
    <div className="flex items-center gap-3">
      <Avatar name="Small" initials="SM" size="sm" />
      <Avatar name="Medium" initials="MD" size="md" />
      <Avatar name="Large" initials="LG" size="lg" />
      <Avatar name="Large photo" src="assets/avatar-2.png" size="lg" />
    </div>
  ),
});

export const Badge = meta.story({
  args: {
    name: 'Acme Flow',
    initials: 'AF',
    variant: 'soft',
    color: 'accent',
    badge: 'logo-instagram',
    badgeLabel: 'Instagram',
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('img', { name: 'Acme Flow, Instagram' })).toBeInTheDocument();
    const badge = canvasElement.querySelector('[data-slot="avatar-badge"]');
    await expect(badge).toHaveAttribute('aria-hidden', 'true');
    await expect(badge?.querySelector('[data-icon="logo-instagram"]')).not.toBeNull();
  },
});

export const BadgeSizes = meta.story({
  render: () => (
    <div className="flex items-center gap-4">
      <Avatar
        name="Acme Flow"
        initials="AF"
        variant="soft"
        color="accent"
        size="sm"
        badge="logo-instagram"
        badgeLabel="Instagram"
      />
      <Avatar
        name="Acme Flow"
        initials="AF"
        variant="soft"
        color="accent"
        size="md"
        badge="logo-linkedin"
        badgeLabel="LinkedIn"
      />
      <Avatar
        name="Acme Flow"
        initials="AF"
        variant="soft"
        color="accent"
        size="lg"
        badge="logo-x"
        badgeLabel="X"
      />
      <Avatar
        name="Jane Cooper"
        src="assets/avatar-1.png"
        size="lg"
        badge="logo-threads"
        badgeLabel="Threads"
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('img', { name: 'Jane Cooper, Threads' })).toHaveAttribute(
      'src',
      'assets/avatar-1.png',
    );
  },
});
