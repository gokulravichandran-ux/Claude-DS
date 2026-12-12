import {
  createContext,
  useContext,
  useId,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../utils/cn';

interface GroupContext {
  name: string;
  value: string | undefined;
  setValue: (v: string) => void;
  isDisabled: boolean;
  isInvalid: boolean;
  variant: 'primary' | 'secondary';
}
const RadioGroupContext = createContext<GroupContext | null>(null);

export interface RadioGroupProps {
  /** Group label (Figma Radio Group `label`). */
  label: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  variant?: 'primary' | 'secondary';
  isRequired?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  className?: string;
  children: ReactNode;
}

/** A set of Radios where exactly one option can be chosen. Arrow keys move between options. */
export function RadioGroup({
  label,
  description,
  errorMessage,
  value: valueProp,
  defaultValue,
  onChange,
  name,
  orientation = 'vertical',
  variant = 'primary',
  isRequired,
  isDisabled = false,
  isInvalid = false,
  className,
  children,
}: RadioGroupProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const setValue = (v: string) => {
    if (valueProp === undefined) setInner(v);
    onChange?.(v);
  };
  const help = isInvalid && errorMessage ? errorMessage : description;
  return (
    <RadioGroupContext
      value={{ name: name ?? `radio-${id}`, value, setValue, isDisabled, isInvalid, variant }}
    >
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={help ? `${id}-help` : undefined}
        aria-required={isRequired || undefined}
        aria-invalid={isInvalid || undefined}
        aria-disabled={isDisabled || undefined}
        data-slot="radio-group"
        className={cn('flex flex-col gap-2', className)}
      >
        <span
          id={`${id}-label`}
          className={cn(
            'text-sm font-medium',
            isInvalid ? 'text-danger' : 'text-foreground',
            isRequired && "after:ms-0.5 after:text-danger after:content-['*']",
          )}
        >
          {label}
        </span>
        <div
          className={cn('flex', orientation === 'vertical' ? 'flex-col gap-3' : 'flex-row flex-wrap gap-4')}
        >
          {children}
        </div>
        {help ? (
          <p
            id={`${id}-help`}
            className={cn('text-xs', isInvalid && errorMessage ? 'text-danger' : 'text-muted')}
          >
            {help}
          </p>
        ) : null}
      </div>
    </RadioGroupContext>
  );
}

export interface RadioProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'children'
> {
  /** The value this option stands for. */
  value: string;
  /** Figma `label`. */
  children: ReactNode;
  /** Figma `description`. */
  description?: ReactNode;
  isDisabled?: boolean;
}

/** One option in a RadioGroup. */
export function Radio({
  value,
  children,
  description,
  isDisabled,
  className,
  id: idProp,
  ...rest
}: RadioProps) {
  const group = useContext(RadioGroupContext);
  if (!group) throw new Error('Radio must be used inside a RadioGroup');
  const auto = useId();
  const id = idProp ?? `radio-${auto}`;
  const disabled = group.isDisabled || isDisabled;
  const checked = group.value === value;
  return (
    <div
      data-slot="radio"
      className={cn('flex flex-col items-start gap-1', disabled && 'status-disabled', className)}
    >
      <label htmlFor={id} className="group/radio inline-flex cursor-pointer items-center gap-3 select-none">
        <input
          id={id}
          type="radio"
          name={group.name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={(e: ChangeEvent<HTMLInputElement>) => e.target.checked && group.setValue(value)}
          aria-describedby={description ? `${id}-description` : undefined}
          className="peer sr-only"
          {...rest}
        />
        <span
          aria-hidden="true"
          className={cn(
            'relative inline-flex size-4 shrink-0 items-center justify-center rounded-full transition-[background-color,transform] duration-200 group-active/radio:scale-95 motion-reduce:transition-none',
            group.variant === 'primary'
              ? 'bg-field-background shadow-field group-hover/radio:bg-field-hover'
              : 'bg-default group-hover/radio:bg-default-hover',
            'peer-checked:bg-accent peer-checked:group-hover/radio:bg-accent-hover',
            'peer-focus-visible:focus-ring',
            group.isInvalid && 'outline outline-(length:--border-width) -outline-offset-1 outline-danger',
            'after:size-1.5 after:scale-0 after:rounded-full after:bg-accent-foreground after:transition-transform after:content-[""] peer-checked:after:scale-100',
          )}
        />
        <span className="text-sm font-medium text-foreground">{children}</span>
      </label>
      {description ? (
        <p id={`${id}-description`} className="ps-7 text-xs text-muted">
          {description}
        </p>
      ) : null}
    </div>
  );
}
