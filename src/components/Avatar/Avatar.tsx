import { useState, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { Icon } from '../../icons/Icon';
import type { IconName } from '../../icons/icons.generated';

export type AvatarColor = 'default' | 'accent' | 'success' | 'warning' | 'danger';
export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Image URL. If it fails to load, the initials show instead. */
  src?: string;
  /** Person's name: used as the accessible name and for the image alt text. */
  name: string;
  /** Figma `initials`. Defaults to the first letters of `name`. */
  initials?: string;
  /** Figma `variant`: default (neutral fill) or soft (tinted fill). */
  variant?: 'default' | 'soft';
  /** Figma `color`: colour of the initials (and of the fill when soft). */
  color?: AvatarColor;
  /** Figma `size`: sm 32, md 40, lg 48. */
  size?: AvatarSize;
  /**
   * Figma `showBadge` + `badgeIcon`: a small icon in a circle at the bottom right,
   * for example the network an account belongs to (`"logo-instagram"`).
   */
  badge?: IconName;
  /** What the badge means, added to the accessible name: "Acme Flow, Instagram". */
  badgeLabel?: string;
}

const sizeClass: Record<AvatarSize, string> = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
};
// Figma badge: sm 14 / icon 10, md 16 / 12, lg 20 / 14, offset 2px past the edge.
const badgeClass: Record<AvatarSize, string> = { sm: 'size-3.5', md: 'size-4', lg: 'size-5' };
const badgeIconSize: Record<AvatarSize, number> = { sm: 10, md: 12, lg: 14 };
const textClass: Record<AvatarColor, string> = {
  default: 'text-default-soft-foreground',
  accent: 'text-accent-soft-foreground',
  success: 'text-success-soft-foreground',
  warning: 'text-warning-soft-foreground',
  danger: 'text-danger-soft-foreground',
};
const softClass: Record<AvatarColor, string> = {
  default: 'bg-default-soft',
  accent: 'bg-accent-soft',
  success: 'bg-success-soft',
  warning: 'bg-warning-soft',
  danger: 'bg-danger-soft',
};

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

/** A person or team shown as a photo, or as initials when there is no photo. */
export function Avatar({
  src,
  name,
  initials,
  variant = 'default',
  color = 'default',
  size = 'md',
  badge,
  badgeLabel,
  className,
  ...rest
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  const label = badgeLabel ? `${name}, ${badgeLabel}` : name;
  return (
    <span
      data-slot="avatar"
      role={showImage ? undefined : 'img'}
      aria-label={showImage ? undefined : label}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-full font-medium',
        sizeClass[size],
        variant === 'soft' ? softClass[color] : 'bg-default',
        textClass[color],
        className,
      )}
      {...rest}
    >
      {showImage ? (
        <img
          src={src}
          alt={label}
          className="absolute inset-0 size-full rounded-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials ?? initialsOf(name)}</span>
      )}
      {badge ? (
        <span
          data-slot="avatar-badge"
          aria-hidden="true"
          className={cn(
            'absolute -end-0.5 -bottom-0.5 flex items-center justify-center rounded-full bg-surface text-foreground',
            badgeClass[size],
          )}
        >
          <Icon name={badge} size={badgeIconSize[size]} />
        </span>
      ) : null}
    </span>
  );
}
