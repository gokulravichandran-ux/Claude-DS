import type { HTMLAttributes, LabelHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  isRequired?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
}

/** Field label: text-sm medium. Required adds a danger asterisk; invalid turns it danger (Figma Text Field). */
export function Label({ isRequired, isInvalid, isDisabled, className, children, ...rest }: LabelProps) {
  return (
    <label
      data-slot="label"
      className={cn(
        'w-fit text-sm font-medium',
        isInvalid ? 'text-danger' : 'text-foreground',
        isRequired && "after:ms-0.5 after:text-danger after:content-['*']",
        isDisabled && 'status-disabled',
        className,
      )}
      {...rest}
    >
      {children}
    </label>
  );
}

/** Helper text under a field: text-xs, muted. */
export function Description({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p data-slot="description" className={cn('text-xs break-words text-muted', className)} {...rest} />;
}

/** Error text under an invalid field: text-xs, danger. */
export function FieldError({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p data-slot="field-error" className={cn('px-1 text-xs break-words text-danger', className)} {...rest} />
  );
}

/**
 * Shared field surface classes (Figma Input): radius, fills per variant, shadow, focus and invalid rings.
 * `self`: the element itself is the control (textarea). Otherwise the surface wraps an <input>, and only focus
 * on that input (not on a button inside, such as "Show password") shows the field focus ring.
 */
export function fieldSurface(variant: 'primary' | 'secondary', isInvalid?: boolean, self = false): string {
  const ring = self ? 'focus:focus-field-ring' : 'has-[input:focus]:focus-field-ring';
  const focusBg =
    variant === 'primary'
      ? self
        ? 'focus:bg-field-focus'
        : 'has-[input:focus]:bg-field-focus'
      : self
        ? 'focus:bg-fill'
        : 'has-[input:focus]:bg-fill';
  return cn(
    'rounded-(--field-radius) text-sm text-field-foreground transition-[background-color,box-shadow] duration-150 motion-reduce:transition-none',
    variant === 'primary'
      ? 'bg-field-background shadow-field hover:bg-field-hover'
      : 'bg-fill shadow-none hover:bg-fill-hover',
    isInvalid
      ? cn(
          'invalid-field',
          variant === 'primary' ? 'bg-field-focus hover:bg-field-focus' : 'bg-fill hover:bg-fill',
        )
      : cn(ring, focusBg),
  );
}

/** Field layout: label, control, then description or error (the description hides while invalid). */
export function FieldFrame({
  label,
  labelFor,
  labelId,
  isRequired,
  isInvalid,
  isDisabled,
  description,
  descriptionId,
  errorMessage,
  errorId,
  className,
  children,
}: {
  label?: ReactNode;
  labelFor?: string;
  labelId?: string;
  isRequired?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
  description?: ReactNode;
  descriptionId?: string;
  errorMessage?: ReactNode;
  errorId?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-slot="field"
      data-invalid={isInvalid || undefined}
      className={cn('flex flex-col gap-1', className)}
    >
      {label ? (
        <Label
          htmlFor={labelFor}
          id={labelId}
          isRequired={isRequired}
          isInvalid={isInvalid}
          isDisabled={isDisabled}
        >
          {label}
        </Label>
      ) : null}
      {children}
      {isInvalid && errorMessage ? (
        <FieldError id={errorId}>{errorMessage}</FieldError>
      ) : description ? (
        <Description id={descriptionId}>{description}</Description>
      ) : null}
    </div>
  );
}
