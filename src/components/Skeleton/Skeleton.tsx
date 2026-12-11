import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma `shape`: text (12px line), circle, rectangle. Set the size with className. */
  shape?: 'text' | 'circle' | 'rectangle';
  /** shimmer (default), pulse, or none. Animations stop under reduced motion. */
  animation?: 'shimmer' | 'pulse' | 'none';
}

const shapeClass = {
  text: 'h-3 w-48 rounded-sm',
  circle: 'size-10 rounded-full',
  rectangle: 'h-30 w-full rounded-lg',
};

/** A placeholder that mirrors the shape of content while it loads, so the layout does not jump. */
export function Skeleton({ shape = 'text', animation = 'shimmer', className, ...rest }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={cn(
        'pointer-events-none relative shrink-0 overflow-hidden bg-surface-tertiary/70',
        shapeClass[shape],
        animation === 'shimmer' && 'cds-skeleton-shimmer',
        animation === 'pulse' && 'animate-pulse motion-reduce:animate-none',
        className,
      )}
      {...rest}
    />
  );
}

/** Ready-made loading state for a Card: image, avatar and two lines (Figma "Skeleton Card"). */
export function SkeletonCard({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      role="status"
      className={cn('flex w-80 flex-col gap-3 rounded-3xl bg-surface p-4 shadow-surface', className)}
      {...rest}
    >
      <Skeleton shape="rectangle" />
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" />
        <div className="flex flex-col gap-2">
          <Skeleton shape="text" className="w-45" />
          <Skeleton shape="text" className="w-30" />
        </div>
      </div>
    </div>
  );
}
