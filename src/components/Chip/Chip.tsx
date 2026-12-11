import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type ChipColor = 'accent' | 'default' | 'success' | 'warning' | 'danger';
export type ChipVariant = 'primary' | 'secondary' | 'tertiary' | 'soft';
export type ChipSize = 'sm' | 'md' | 'lg';

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma `color`. */
  color?: ChipColor;
  /** Figma `variant`: primary (solid), secondary (neutral fill, coloured text), tertiary (no fill), soft (tint). */
  variant?: ChipVariant;
  /** Figma `size`. */
  size?: ChipSize;
}

const solid: Record<ChipColor, string> = {
  accent: 'bg-accent text-accent-foreground',
  default: 'bg-default text-default-foreground',
  success: 'bg-success text-success-foreground',
  warning: 'bg-warning text-warning-foreground',
  danger: 'bg-danger text-danger-foreground',
};
const softFill: Record<ChipColor, string> = {
  accent: 'bg-accent-soft text-accent-soft-foreground',
  default: 'bg-default-soft text-default-soft-foreground',
  success: 'bg-success-soft text-success-soft-foreground',
  warning: 'bg-warning-soft text-warning-soft-foreground',
  danger: 'bg-danger-soft text-danger-soft-foreground',
};
const text: Record<ChipColor, string> = {
  accent: 'text-accent-soft-foreground',
  default: 'text-default-foreground',
  success: 'text-success-soft-foreground',
  warning: 'text-warning-soft-foreground',
  danger: 'text-danger-soft-foreground',
};
const sizeClass: Record<ChipSize, string> = {
  sm: 'px-1 py-0 text-xs',
  md: 'px-2 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm',
};

/** A compact, read-only label for a status, category or attribute. */
export function Chip({
  color = 'default',
  variant = 'secondary',
  size = 'md',
  className,
  children,
  ...rest
}: ChipProps) {
  const look =
    variant === 'primary'
      ? solid[color]
      : variant === 'soft'
        ? softFill[color]
        : variant === 'tertiary'
          ? cn('bg-transparent', text[color])
          : cn('bg-default', text[color]);
  return (
    <span
      data-slot="chip"
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-0.5 rounded-2xl leading-5 font-medium',
        sizeClass[size],
        look,
        className,
      )}
      {...rest}
    >
      <span className="px-0.5">{children}</span>
    </span>
  );
}
