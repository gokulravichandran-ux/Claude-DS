import type { HTMLAttributes, ReactNode } from 'react';
import { SquareDashedIcon } from '../../icons/icons.generated';
import { cn } from '../../utils/cn';

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma `size`: sm inside tables and cards, lg for whole pages and panels. */
  size?: 'sm' | 'lg';
  /** Figma `title`. */
  title: ReactNode;
  /** Figma `description`. */
  description?: ReactNode;
  /** Figma `icon` (swap). Pass `null` to hide it (Figma `showIcon`). */
  icon?: ReactNode;
  /** Figma `action`: usually one Button (tertiary sm for size sm, primary md for size lg). */
  action?: ReactNode;
  /** Heading level of the title, to fit the page outline. */
  headingLevel?: 2 | 3 | 4;
}

/** Explains why an area has no content and what to do next, instead of leaving it blank. */
export function EmptyState({
  size = 'sm',
  title,
  description,
  icon = <SquareDashedIcon />,
  action,
  headingLevel = 3,
  className,
  ...rest
}: EmptyStateProps) {
  const Heading = `h${headingLevel}` as const;
  const lg = size === 'lg';
  return (
    <div
      data-slot="empty-state"
      className={cn('flex flex-col items-center text-center', lg ? 'gap-4 p-8' : 'gap-2 p-2', className)}
      {...rest}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-default text-muted',
            lg ? 'size-12 [&_svg]:size-5' : 'size-8',
          )}
        >
          {icon}
        </span>
      ) : null}
      <div className="flex flex-col gap-1">
        <Heading className={cn('font-medium text-foreground', lg ? 'text-base' : 'text-sm')}>{title}</Heading>
        {description ? <p className="text-sm text-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
