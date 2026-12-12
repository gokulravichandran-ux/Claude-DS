import { useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { CheckIcon, IndeterminateIcon } from '../../icons/icons.generated';
import { cn } from '../../utils/cn';

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'disabled' | 'children'
> {
  /** Figma `label`. */
  children?: ReactNode;
  /** Figma `description` (shown when `showDescription`). */
  description?: ReactNode;
  /** Figma `variant`: primary on the page, secondary on surfaces. */
  variant?: 'primary' | 'secondary';
  /** Figma `selection=indeterminate`: some, not all, children are checked. */
  isIndeterminate?: boolean;
  /** Figma `state=invalid`. */
  isInvalid?: boolean;
  /** Figma `state=disabled`. */
  isDisabled?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

/** Lets people turn one option on or off, or pick several options from a list. */
export function Checkbox({
  children,
  description,
  variant = 'primary',
  isIndeterminate = false,
  isInvalid = false,
  isDisabled = false,
  className,
  id: idProp,
  ...rest
}: CheckboxProps) {
  const auto = useId();
  const id = idProp ?? `checkbox-${auto}`;
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = isIndeterminate;
  }, [isIndeterminate]);
  return (
    <div
      data-slot="checkbox"
      className={cn('flex flex-col items-start gap-1', isDisabled && 'status-disabled', className)}
    >
      <label
        htmlFor={id}
        className="group/checkbox inline-flex cursor-pointer items-center gap-3 select-none"
      >
        <input
          ref={inputRef}
          id={id}
          type="checkbox"
          disabled={isDisabled}
          aria-invalid={isInvalid || undefined}
          aria-describedby={description ? `${id}-description` : undefined}
          className="peer sr-only"
          {...rest}
        />
        <span
          aria-hidden="true"
          className={cn(
            'relative inline-flex size-4 shrink-0 items-center justify-center rounded-md text-accent-foreground transition-colors duration-200 motion-reduce:transition-none',
            variant === 'primary'
              ? 'bg-field-background shadow-field group-hover/checkbox:bg-field-hover'
              : 'bg-default group-hover/checkbox:bg-default-hover',
            'peer-checked:bg-accent peer-checked:shadow-none peer-indeterminate:bg-accent peer-indeterminate:shadow-none',
            'peer-checked:group-hover/checkbox:bg-accent-hover peer-indeterminate:group-hover/checkbox:bg-accent-hover',
            'peer-focus-visible:focus-ring',
            isInvalid && 'outline outline-(length:--border-width) -outline-offset-1 outline-danger',
            '[&>svg]:hidden peer-checked:[&>[data-icon=check]]:block peer-indeterminate:[&>[data-icon=check]]:hidden peer-indeterminate:[&>[data-icon=indeterminate]]:block',
          )}
        >
          <CheckIcon />
          <IndeterminateIcon />
        </span>
        {children ? <span className="text-sm font-medium text-foreground">{children}</span> : null}
      </label>
      {description ? (
        <p id={`${id}-description`} className="ps-7 text-xs text-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}
