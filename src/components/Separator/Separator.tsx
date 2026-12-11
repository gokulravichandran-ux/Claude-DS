import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma `orientation`. */
  orientation?: 'horizontal' | 'vertical';
  /** Figma `variant`: default on the page, secondary/tertiary on surfaces where more contrast is needed. */
  variant?: 'default' | 'secondary' | 'tertiary';
  /** Purely visual: hidden from assistive technology. */
  isDecorative?: boolean;
}

const variantClass = {
  default: 'bg-separator',
  secondary: 'bg-separator-secondary',
  tertiary: 'bg-separator-tertiary',
};

/** A thin line that separates groups of content when spacing alone is not enough. */
export function Separator({
  orientation = 'horizontal',
  variant = 'default',
  isDecorative = false,
  className,
  ...rest
}: SeparatorProps) {
  return (
    <div
      role={isDecorative ? 'none' : 'separator'}
      aria-orientation={isDecorative ? undefined : orientation}
      data-slot="separator"
      className={cn(
        'shrink-0 rounded-sm',
        orientation === 'horizontal' ? 'h-px w-full' : 'h-auto min-h-2 w-px self-stretch',
        variantClass[variant],
        className,
      )}
      {...rest}
    />
  );
}
