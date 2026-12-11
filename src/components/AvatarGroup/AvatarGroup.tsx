import { Children, isValidElement, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import type { AvatarSize } from '../Avatar/Avatar';

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Avatar elements. */
  children: ReactNode;
  /** Show at most this many avatars, then a "+N" count (Figma `showCount`, `count`). */
  max?: number;
  /** Figma `size`; should match the Avatars inside. */
  size?: AvatarSize;
  /** Accessible label for the whole group, e.g. "Project members". */
  'aria-label': string;
}

const countSize: Record<AvatarSize, string> = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
};

/** A compact stack of avatars that shows who is involved, with a count for the rest. */
export function AvatarGroup({ children, max = 5, size = 'md', className, ...rest }: AvatarGroupProps) {
  const items = Children.toArray(children).filter(isValidElement);
  const shown = items.slice(0, max);
  const hidden = items.length - shown.length;
  return (
    <div
      role="group"
      data-slot="avatar-group"
      className={cn('inline-flex items-center', className)}
      {...rest}
    >
      {shown.map((item, i) => (
        <span
          key={item.key ?? i}
          className={cn('inline-flex rounded-full ring-2 ring-background', i > 0 && '-ms-2')}
        >
          {item}
        </span>
      ))}
      {hidden > 0 ? (
        <span
          data-slot="avatar-group-count"
          aria-label={`${hidden} more`}
          role="img"
          className={cn(
            '-ms-2 inline-flex shrink-0 items-center justify-center rounded-full bg-default font-medium text-default-foreground ring-2 ring-background',
            countSize[size],
          )}
        >
          <span aria-hidden="true">+{hidden}</span>
        </span>
      ) : null}
    </div>
  );
}
