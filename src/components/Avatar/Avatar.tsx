import { useState, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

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
}

const sizeClass: Record<AvatarSize, string> = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
};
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
  className,
  ...rest
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;
  return (
    <span
      data-slot="avatar"
      role={showImage ? undefined : 'img'}
      aria-label={showImage ? undefined : name}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-medium',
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
          alt={name}
          className="absolute inset-0 size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials ?? initialsOf(name)}</span>
      )}
    </span>
  );
}
