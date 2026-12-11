import { useId, type HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type SpinnerColor = 'current' | 'accent' | 'success' | 'warning' | 'danger';
export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma `color`. `current` inherits the text colour (use inside buttons). */
  color?: SpinnerColor;
  /** Figma `size`: sm 16, md 24, lg 32, xl 40. */
  size?: SpinnerSize;
  /** Accessible label announced by screen readers. */
  label?: string;
}

const colorClass: Record<SpinnerColor, string> = {
  current: 'text-current',
  accent: 'text-accent',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
};
const sizeClass: Record<SpinnerSize, string> = { sm: 'size-4', md: 'size-6', lg: 'size-8', xl: 'size-10' };

/** Shows that something is loading when the wait is short or its length is unknown. */
export function Spinner({
  color = 'current',
  size = 'md',
  label = 'Loading',
  className,
  ...rest
}: SpinnerProps) {
  const id = useId();
  return (
    <span
      role="status"
      aria-label={label}
      data-slot="spinner"
      className={cn(
        'pointer-events-none inline-flex shrink-0',
        sizeClass[size],
        colorClass[color],
        className,
      )}
      {...rest}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="size-full animate-spin [animation-duration:750ms] motion-reduce:animate-none"
        fill="none"
      >
        <defs>
          <linearGradient id={`${id}-lead`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id={`${id}-tail`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        {/* Leading arc: top to bottom on the left. Tail arc: right side fading in. */}
        <path
          d="M12 2.5A9.5 9.5 0 0 0 12 21.5"
          stroke={`url(#${id}-lead)`}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M17.2 4.6A9.5 9.5 0 0 1 12 21.5"
          stroke={`url(#${id}-tail)`}
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
