import {
  Children,
  type ReactNode,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { CheckIcon, ChevronDownIcon } from '../../icons';
import { cn } from '../../utils/cn';
import { Portal, panelBase, useAnchorPosition, useDismiss, useListNavigation } from '../../utils/overlay';
import { itemClass } from '../Dropdown/Dropdown';
import { FieldFrame } from '../Field/Field';

interface SelectContextValue {
  selectedKey: string | null;
  onSelect: (id: string) => void;
}
const SelectContext = createContext<SelectContextValue | null>(null);

export interface ListBoxItemProps {
  /** The value of the option. */
  id: string;
  /** Figma `label`. */
  children: ReactNode;
  /** Figma `description` (shown when `showDescription`). */
  description?: ReactNode;
  /** Figma `startIcon` (shown when `showStartIcon`). */
  icon?: ReactNode;
  /** Figma `variant`. */
  variant?: 'default' | 'danger';
  /** Figma `state=disabled`. Skipped by the keyboard. */
  isDisabled?: boolean;
  /** Text shown in the trigger and used for typeahead when the label is not plain text. */
  textValue?: string;
}

/** An option in a list box or Select. A check marks the selected option. */
export function ListBoxItem({
  id,
  children,
  description,
  icon,
  variant = 'default',
  isDisabled = false,
  textValue,
}: ListBoxItemProps) {
  const ctx = useContext(SelectContext);
  const selected = ctx?.selectedKey === id;
  const descId = useId();
  const choose = () => {
    if (!isDisabled) ctx?.onSelect(id);
  };
  return (
    <div
      role="option"
      aria-selected={selected}
      aria-disabled={isDisabled || undefined}
      aria-describedby={description ? descId : undefined}
      tabIndex={isDisabled ? undefined : -1}
      data-key={id}
      data-text-value={textValue}
      className={itemClass(variant, isDisabled)}
      onPointerMove={(e) => {
        if (!isDisabled && document.activeElement !== e.currentTarget)
          e.currentTarget.focus({ preventScroll: true });
      }}
      onClick={choose}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          choose();
        }
      }}
    >
      {icon ? (
        <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center">
          {icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{children}</span>
        {description ? (
          <span id={descId} className="text-xs text-muted">
            {description}
          </span>
        ) : null}
      </span>
      <CheckIcon className={cn('shrink-0', !selected && 'opacity-0')} />
    </div>
  );
}

/** Finds the text of the option with this id among the Select's children. */
function labelOf(children: ReactNode, key: string | null): ReactNode {
  if (key === null) return null;
  for (const child of Children.toArray(children)) {
    if (isValidElement<ListBoxItemProps>(child) && child.props.id === key) {
      return child.props.textValue ?? child.props.children;
    }
  }
  return null;
}

export interface SelectProps {
  /** Figma `label`. */
  label?: ReactNode;
  /** Figma `description` (shown when `showDescription`). Hidden while invalid. */
  description?: ReactNode;
  /** Figma `errorMessage`, shown when `isInvalid`. */
  errorMessage?: ReactNode;
  /** Figma `placeholder`. */
  placeholder?: ReactNode;
  /** Controlled selection. */
  selectedKey?: string | null;
  defaultSelectedKey?: string | null;
  onSelectionChange?: (key: string) => void;
  /** Figma `variant`: primary on the page, secondary on surfaces. */
  variant?: 'primary' | 'secondary';
  /** Figma `startIcon` (shown when `showStartIcon`). */
  startIcon?: ReactNode;
  isRequired?: boolean;
  /** Figma `state=invalid`. */
  isInvalid?: boolean;
  /** Figma `state=disabled`. */
  isDisabled?: boolean;
  /** Open the list on first render. */
  defaultOpen?: boolean;
  /** Form field name: the selected key is submitted with forms. */
  name?: string;
  /** Accessible name when there is no visible label. */
  'aria-label'?: string;
  /** ListBoxItem elements. */
  children: ReactNode;
  className?: string;
}

/**
 * Choose one option from a list. The trigger opens on press, Enter, Space, ↓ or ↑; arrow keys, Home/End and
 * typing move through options; Enter or Space selects; Esc or Tab closes; focus returns to the trigger.
 */
export function Select({
  label,
  description,
  errorMessage,
  placeholder = 'Select an option',
  selectedKey,
  defaultSelectedKey = null,
  onSelectionChange,
  variant = 'primary',
  startIcon,
  isRequired,
  isInvalid,
  isDisabled,
  name,
  defaultOpen = false,
  'aria-label': ariaLabel,
  children,
  className,
}: SelectProps) {
  const [innerKey, setInnerKey] = useState<string | null>(defaultSelectedKey);
  const value = selectedKey === undefined ? innerKey : selectedKey;
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  const ids = {
    label: `${id}-label`,
    value: `${id}-value`,
    desc: `${id}-desc`,
    error: `${id}-error`,
    list: `${id}-list`,
  };
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef<'selected' | 'first' | 'last'>('selected');
  const nav = useListNavigation(listRef, '[role=option]:not([aria-disabled=true])');

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };
  const openWith = (which: 'selected' | 'first' | 'last') => {
    focusOnOpen.current = which;
    setOpen(true);
  };

  useAnchorPosition(open, triggerRef, listRef, {
    placement: 'bottom',
    offset: 4,
    align: 'start',
    matchWidth: true,
  });
  useDismiss(open, [triggerRef, listRef], (reason) => close(reason === 'escape'));

  // Focus an option when a person opens the list (not when it starts open).
  const startedOpen = useRef(open);
  useEffect(() => {
    if (!open) return;
    if (startedOpen.current) {
      startedOpen.current = false;
      return;
    }
    const all = nav.items();
    const selected = all.find((el) => el.getAttribute('aria-selected') === 'true');
    const w = focusOnOpen.current;
    nav.focusItem(w === 'last' ? 'last' : w === 'selected' && selected ? selected : 'first');
  }, [open, nav]);

  const display = labelOf(children, value);
  const describedBy = isInvalid && errorMessage ? ids.error : description ? ids.desc : undefined;

  return (
    <FieldFrame
      label={label}
      labelFor={`${id}-trigger`}
      labelId={ids.label}
      isRequired={isRequired}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      description={description}
      descriptionId={ids.desc}
      errorMessage={errorMessage}
      errorId={ids.error}
      className={className}
    >
      {!label && ariaLabel ? (
        // Hidden label for a Select without a visible one; outside the button so it is not read as its text.
        <span id={ids.label} className="sr-only">
          {ariaLabel}
        </span>
      ) : null}
      <button
        ref={triggerRef}
        id={`${id}-trigger`}
        type="button"
        disabled={isDisabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? ids.list : undefined}
        // The name always includes the visible value (WCAG 2.5.3): "Country Argentina" or "Period Last 12 months".
        aria-labelledby={cn(label || ariaLabel ? ids.label : undefined, ids.value)}
        aria-describedby={describedBy}
        aria-invalid={isInvalid || undefined}
        onClick={() => (open ? close(false) : openWith('selected'))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            openWith(e.key === 'ArrowUp' ? (value ? 'selected' : 'last') : 'selected');
          }
        }}
        className={cn(
          'flex h-9 w-full items-center gap-2 rounded-(--field-radius) ps-3 pe-2 text-start text-sm outline-none',
          'transition-[background-color,box-shadow] duration-150 motion-reduce:transition-none focus-visible:focus-ring',
          variant === 'primary'
            ? 'bg-field-background shadow-field hover:bg-field-hover'
            : 'bg-fill hover:bg-fill-hover',
          isInvalid && 'invalid-field',
          isDisabled && 'status-disabled',
        )}
      >
        {startIcon ? (
          <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center text-muted">
            {startIcon}
          </span>
        ) : null}
        <span
          id={ids.value}
          className={cn(
            'min-w-0 flex-1 truncate',
            display ? 'text-field-foreground' : 'text-field-placeholder',
          )}
        >
          {display ?? placeholder}
        </span>
        <ChevronDownIcon
          className={cn(
            'shrink-0 text-field-foreground transition-transform duration-150 motion-reduce:transition-none',
            open && 'rotate-180',
          )}
        />
      </button>
      {name ? <input type="hidden" name={name} value={value ?? ''} /> : null}
      {open ? (
        <Portal>
          <SelectContext.Provider
            value={{
              selectedKey: value,
              onSelect: (key) => {
                if (selectedKey === undefined) setInnerKey(key);
                onSelectionChange?.(key);
                close();
              },
            }}
          >
            <div
              ref={listRef}
              id={ids.list}
              role="listbox"
              aria-labelledby={label ? ids.label : undefined}
              aria-label={label ? undefined : ariaLabel}
              tabIndex={-1}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  close();
                  return;
                }
                nav.onKeyDown(e);
              }}
              className={cn(
                panelBase,
                'flex max-h-80 flex-col overflow-y-auto rounded-3xl bg-overlay p-1.5 shadow-overlay outline-none',
              )}
            >
              {children}
            </div>
          </SelectContext.Provider>
        </Portal>
      ) : null}
    </FieldFrame>
  );
}
