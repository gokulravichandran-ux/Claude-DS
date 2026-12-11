import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { BellIcon } from '../../icons';
import { IconButton } from '../Button/Button';
import { Badge, BadgeAnchor } from './Badge';

const meta = preview.meta({
  title: 'Components/Badge',
  component: Badge,
  args: { children: '3', color: 'danger', variant: 'primary', size: 'md' },
});

export const Primary = meta.story({ parameters: knownContrastIssue });

export const Variants = meta.story({
  render: () => (
    <div className="flex items-center gap-3">
      <Badge color="success" variant="soft">
        ✓
      </Badge>
      <Badge color="accent" variant="soft">
        12
      </Badge>
      <Badge color="default" variant="secondary">
        8
      </Badge>
      <Badge color="warning" variant="primary">
        !
      </Badge>
    </div>
  ),
});

export const Sizes = meta.story({
  parameters: knownContrastIssue,
  render: () => (
    <div className="flex items-center gap-3">
      <Badge size="sm" color="danger">
        3
      </Badge>
      <Badge size="md" color="danger">
        3
      </Badge>
      <Badge size="lg" color="danger">
        3
      </Badge>
    </div>
  ),
});

export const OnIconButton = meta.story({
  parameters: knownContrastIssue,
  render: () => (
    <BadgeAnchor>
      <IconButton variant="tertiary" icon={<BellIcon />} aria-label="Notifications, 3 unread" />
      <Badge size="sm" color="danger" placement="top-right" aria-hidden="true">
        3
      </Badge>
    </BadgeAnchor>
  ),
  play: async ({ canvas }) => {
    // The count is part of the button's name, so the visual badge is hidden from screen readers.
    await expect(canvas.getByRole('button', { name: 'Notifications, 3 unread' })).toBeInTheDocument();
  },
});
