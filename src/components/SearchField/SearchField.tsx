import { useId, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from 'react';
import { CloseIcon, SearchIcon } from '../../icons/icons.generated';
import { cn } from '../../utils/cn';
import { Description, Label, fieldSurface } from '../Field/Field';
import type { FieldVariant } from '../Input/Input';

export interface SearchFieldProps {
  /** Visible label. If omitted, `aria-label` is required. */
  label?: ReactNode;
  'aria-label'?: string;
  description?: ReactNode;
  placeholder?: string;
  /** Figma `variant`. */
  variant?: FieldVariant;
  isDisabled?: boolean;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Enter key. */
  onSubmit?: (value: string) => void;
  /** Clear button or Esc. */
  onClear?: () => void;
  name?: string;
  className?: string;
}

/** A text field for searching or filtering, with a search icon and a clear button (Figma "Search Field"). */
export function SearchField({
  label,
  'aria-label': ariaLabel,
  description,
  placeholder,
  variant = 'primary',
  isDisabled,
  value: valueProp,
  defaultValue = '',
  onChange,
  onSubmit,
  onClear,
  name,
  className,
}: SearchFieldProps) {
  const id = `search-${useId()}`;
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const set = (v: string) => {
    if (valueProp === undefined) setInner(v);
    onChange?.(v);
  };
  const clear = () => {
    set('');
    onClear?.();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') onSubmit?.(value);
    if (e.key === 'Escape' && value) {
      e.preventDefault();
      clear();
    }
  };
  return (
    <div data-slot="search-field" className={cn('flex flex-col gap-1', className)}>
      {label ? (
        <Label htmlFor={id} isDisabled={isDisabled}>
          {label}
        </Label>
      ) : null}
      <div
        className={cn(
          'flex h-9 items-center gap-2 ps-3 pe-2',
          fieldSurface(variant),
          isDisabled && 'status-disabled',
        )}
      >
        <SearchIcon aria-hidden className="shrink-0 text-muted" />
        <input
          id={id}
          type="search"
          name={name}
          value={value}
          placeholder={placeholder}
          disabled={isDisabled}
          aria-label={label ? undefined : ariaLabel}
          aria-describedby={description ? `${id}-description` : undefined}
          onChange={(e: ChangeEvent<HTMLInputElement>) => set(e.target.value)}
          onKeyDown={onKeyDown}
          className="min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-field-placeholder [&::-webkit-search-cancel-button]:appearance-none"
        />
        {value ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={clear}
            className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted outline-none hover:bg-default focus-visible:focus-ring"
          >
            <CloseIcon size={12} />
          </button>
        ) : null}
      </div>
      {description ? <Description id={`${id}-description`}>{description}</Description> : null}
    </div>
  );
}
