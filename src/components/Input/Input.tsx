import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import { fieldSurface } from '../Field/Field';

export type FieldVariant = 'primary' | 'secondary';

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'prefix' | 'disabled'
> {
  /** Figma `variant`: primary on the page, secondary on cards and surfaces. */
  variant?: FieldVariant;
  /** Figma `state=invalid`. */
  isInvalid?: boolean;
  /** Figma `state=disabled`. */
  isDisabled?: boolean;
  /** Figma `startIcon` (shown when `showStartIcon`). */
  startIcon?: ReactNode;
  /** Figma `endIcon` (shown when `showEndIcon`), e.g. a show/hide password IconButton. */
  endIcon?: ReactNode;
  /** Fixed text before the value (Figma Input Group `prefix`), e.g. "https://". */
  prefix?: ReactNode;
  /** Fixed text after the value (Figma Input Group `suffix`), e.g. ".com" or "kg". */
  suffix?: ReactNode;
  ref?: React.Ref<HTMLInputElement>;
}

const inner =
  'min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-field-placeholder disabled:cursor-not-allowed';

/** Single-line text input (Figma "Input"; with prefix/suffix it is the Figma "Input Group"). */
export function Input({
  variant = 'primary',
  isInvalid,
  isDisabled,
  startIcon,
  endIcon,
  prefix,
  suffix,
  className,
  ref,
  ...rest
}: InputProps) {
  return (
    <div
      data-slot="input"
      data-disabled={isDisabled || undefined}
      className={cn(
        'flex h-9 w-full items-center',
        Boolean(prefix) || Boolean(suffix) ? 'gap-0' : 'gap-2',
        prefix ? 'ps-0' : 'ps-3',
        suffix ? 'pe-0' : 'pe-3',
        fieldSurface(variant, isInvalid),
        isDisabled && 'status-disabled',
        className,
      )}
    >
      {startIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 text-muted">
          {startIcon}
        </span>
      ) : null}
      {prefix ? (
        <span data-slot="input-prefix" className="shrink-0 px-3 text-field-placeholder">
          {prefix}
        </span>
      ) : null}
      <input
        ref={ref}
        disabled={isDisabled}
        aria-invalid={isInvalid || undefined}
        className={cn(inner, Boolean(prefix) && 'ps-0', Boolean(suffix) && 'pe-0')}
        {...rest}
      />
      {suffix ? (
        <span data-slot="input-suffix" className="shrink-0 px-3 text-field-placeholder">
          {suffix}
        </span>
      ) : null}
      {endIcon ? <span className="inline-flex shrink-0 text-muted">{endIcon}</span> : null}
    </div>
  );
}

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'disabled'> {
  variant?: FieldVariant;
  isInvalid?: boolean;
  isDisabled?: boolean;
  ref?: React.Ref<HTMLTextAreaElement>;
}

/** Multi-line text input (Figma "Textarea"). Min height 38px; set rows for the expected length. */
export function Textarea({
  variant = 'primary',
  isInvalid,
  isDisabled,
  className,
  rows = 4,
  ref,
  ...rest
}: TextareaProps) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      disabled={isDisabled}
      aria-invalid={isInvalid || undefined}
      data-slot="textarea"
      className={cn(
        'block min-h-[38px] w-full resize-y px-3 py-2 outline-none placeholder:text-field-placeholder',
        fieldSurface(variant, isInvalid, true),
        isDisabled && 'status-disabled',
        className,
      )}
      {...rest}
    />
  );
}
