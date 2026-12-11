import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

export type CardVariant = 'default' | 'secondary' | 'tertiary' | 'transparent';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma `variant`: default sits on the page with shadow-surface; secondary/tertiary nest inside other surfaces. */
  variant?: CardVariant;
}

const variantClass: Record<CardVariant, string> = {
  default: 'bg-surface text-surface-foreground shadow-surface',
  secondary: 'bg-surface-secondary text-surface-secondary-foreground',
  tertiary: 'bg-surface-tertiary text-surface-tertiary-foreground',
  transparent: 'bg-transparent',
};

/** Groups related content and actions. Compose with CardHeader, CardTitle, CardDescription, CardContent, CardFooter. */
export function Card({ variant = 'default', className, ...rest }: CardProps) {
  return (
    <div
      data-slot="card"
      className={cn('relative flex flex-col gap-3 rounded-3xl p-4', variantClass[variant], className)}
      {...rest}
    />
  );
}

export function CardHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="card-header" className={cn('flex flex-col', className)} {...rest} />;
}

export function CardTitle({ className, ...rest }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 data-slot="card-title" className={cn('text-sm leading-6 font-medium', className)} {...rest} />;
}

export function CardDescription({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p data-slot="card-description" className={cn('text-sm text-muted', className)} {...rest} />;
}

export function CardContent({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-slot="card-content" className={cn('flex flex-1 flex-col gap-1 text-sm', className)} {...rest} />
  );
}

export function CardFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div data-slot="card-footer" className={cn('flex flex-row items-center gap-2', className)} {...rest} />
  );
}
