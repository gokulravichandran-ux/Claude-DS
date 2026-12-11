import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type BadgeColor = 'accent' | 'default' | 'success' | 'warning' | 'danger';
export type BadgeVariant = 'primary' | 'secondary' | 'soft';
export type BadgeSize = 'sm' | 'md' | 'lg';
export type BadgePlacement = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma `color`. */
  color?: BadgeColor;
  /** Figma `variant`. */
  variant?: BadgeVariant;
  /** Figma `size`: sm 16, md 28, lg 32. */
  size?: BadgeSize;
  /** Corner of the anchor to attach to. Only applies inside a BadgeAnchor. */
  placement?: BadgePlacement;
}

const solid: Record<BadgeColor, string> = {
  accent: 'bg-accent text-accent-foreground',
  default: 'bg-default text-default-foreground',
  success: 'bg-success text-success-foreground',
  warning: 'bg-warning text-warning-foreground',
  danger: 'bg-danger text-danger-foreground',
};
const soft: Record<BadgeColor, string> = {
  accent: 'bg-accent-soft text-accent-soft-foreground',
  default: 'bg-default-soft text-default-soft-foreground',
  success: 'bg-success-soft text-success-soft-foreground',
  warning: 'bg-warning-soft text-warning-soft-foreground',
  danger: 'bg-danger-soft text-danger-soft-foreground',
};
const secondaryText: Record<BadgeColor, string> = {
  accent: 'text-accent-soft-foreground',
  default: 'text-default-foreground',
  success: 'text-success-soft-foreground',
  warning: 'text-warning-soft-foreground',
  danger: 'text-danger-soft-foreground',
};
const sizeClass: Record<BadgeSize, string> = {
  sm: 'min-h-4 min-w-4 rounded-xl text-2xs',
  md: 'min-h-7 min-w-7 rounded-3xl text-xs',
  lg: 'min-h-8 min-w-8 rounded-2xl text-sm',
};
const placementClass: Record<BadgePlacement, string> = {
  'top-right': 'absolute top-0 right-0 translate-x-1/4 -translate-y-1/4',
  'top-left': 'absolute top-0 left-0 -translate-x-1/4 -translate-y-1/4',
  'bottom-right': 'absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4',
  'bottom-left': 'absolute bottom-0 left-0 -translate-x-1/4 translate-y-1/4',
};

/** A small count or status marker attached to an icon, avatar or button. */
export function Badge({
  color = 'default',
  variant = 'primary',
  size = 'md',
  placement,
  className,
  children,
  ...rest
}: BadgeProps) {
  const look =
    variant === 'primary'
      ? solid[color]
      : variant === 'soft'
        ? soft[color]
        : cn('bg-default', secondaryText[color]);
  return (
    <span
      data-slot="badge"
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-0.5 border border-background bg-clip-padding font-medium',
        sizeClass[size],
        look,
        placement && placementClass[placement],
        className,
      )}
      {...rest}
    >
      <span className="px-0.5">{children}</span>
    </span>
  );
}

/** Positions a Badge on the corner of its child (avatar, icon button…). */
export function BadgeAnchor({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span data-slot="badge-anchor" className={cn('relative inline-flex shrink-0', className)} {...rest} />
  );
}
