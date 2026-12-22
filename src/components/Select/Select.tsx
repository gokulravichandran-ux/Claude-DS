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
  selectionMode: SelectionMode;
  isSelected: (id: string) => boolean;
  onSelect: (id: string) => void;
}
/** Figma List Box Item `selection`: one option (check at the end) or several (checkbox at the start). */
export type SelectionMode = 'single' | 'multiple';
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
  /** Figma `showAvatar`: an Avatar before the label, for people or accounts. */
  avatar?: ReactNode;
  /** Figma `showEndChip`: a Chip at the end, for example “Reconnect”. */
  endChip?: ReactNode;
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
  avatar,
  endChip,
}: ListBoxItemProps) {
  const ctx = useContext(SelectContext);
  const selected = ctx?.isSelected(id) ?? false;
  const multiple = ctx?.selectionMode === 'multiple';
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
      {multiple ? (
        // Visual checkbox only: the option itself carries the state (aria-selected).
        <span
          aria-hidden="true"
          data-slot="list-box-item-checkbox"
          className={cn(
            'inline-flex size-4 shrink-0 items-center justify-center rounded-md text-accent-foreground transition-colors duration-200 motion-reduce:transition-none',
            selected ? 'bg-accent' : 'bg-field-background shadow-field',
          )}
        >
          {selected ? <CheckIcon /> : null}
        </span>
      ) : null}
      {icon ? (
        <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center">
          {icon}
        </span>
      ) : null}
      {avatar ? (
        // Decorative here: the label already names the account; avoids “Acme Flow, X X”.
        <span aria-hidden="true" className="flex shrink-0">
          {avatar}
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
      {endChip ? <span className="flex shrink-0">{endChip}</span> : null}
      {multiple ? null : <CheckIcon className={cn('shrink-0', !selected && 'opacity-0')} />}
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

/** Text of several selected options, in list order: “Instagram, LinkedIn, X”. */
function labelsOf(children: ReactNode, keys: Set<string>): ReactNode {
  const out: string[] = [];
  for (const child of Children.toArray(children)) {
    if (isValidElement<ListBoxItemProps>(child) && keys.has(child.props.id)) {
      const text = child.props.textValue ?? child.props.children;
      out.push(typeof text === 'string' ? text : child.props.id);
    }
  }
  return out.length ? out.join(', ') : null;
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
  /** Figma List Box Item `selection`. `multiple` keeps the list open and shows a checkbox per option. */
  selectionMode?: SelectionMode;
  /** Controlled selection when `selectionMode="multiple"`. */
  selectedKeys?: Iterable<string>;
  defaultSelectedKeys?: Iterable<string>;
  onSelectedKeysChange?: (keys: Set<string>) => void;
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
  selectionMode = 'single',
  selectedKeys,
  defaultSelectedKeys,
  onSelectedKeysChange,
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
  const multiple = selectionMode === 'multiple';
  const [innerKeys, setInnerKeys] = useState<Set<string>>(() => new Set(defaultSelectedKeys));
  const keys = selectedKeys === undefined ? innerKeys : new Set(selectedKeys);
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

  const display = multiple ? labelsOf(children, keys) : labelOf(children, value);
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
            openWith(e.key === 'ArrowUp' ? (display ? 'selected' : 'last') : 'selected');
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
      {name && !multiple ? <input type="hidden" name={name} value={value ?? ''} /> : null}
      {name && multiple ? [...keys].map((k) => <input key={k} type="hidden" name={name} value={k} />) : null}
      {open ? (
        <Portal>
          <SelectContext.Provider
            value={{
              selectionMode,
              isSelected: (key) => (multiple ? keys.has(key) : value === key),
              onSelect: (key) => {
                if (multiple) {
                  const next = new Set(keys);
                  if (next.has(key)) next.delete(key);
                  else next.add(key);
                  if (selectedKeys === undefined) setInnerKeys(next);
                  onSelectedKeysChange?.(next);
                  return;
                }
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
              aria-multiselectable={multiple || undefined}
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

export interface ListBoxProps {
  /** Accessible name; required when there is no visible label pointing at the list. */
  'aria-label'?: string;
  'aria-labelledby'?: string;
  /** Figma List Box Item `selection`. */
  selectionMode?: SelectionMode;
  selectedKeys?: Iterable<string>;
  defaultSelectedKeys?: Iterable<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  /** ListBoxItem elements. */
  children: ReactNode;
  /** Layout of the options, for example `grid grid-cols-2 gap-2`. */
  className?: string;
}

/**
 * A list of options that is always visible (no trigger), for example the accounts a post goes to.
 * Tab moves into the list (to the first selected option), arrow keys and Home/End move, typing jumps,
 * Space or Enter toggles (multiple) or selects (single).
 */
export function ListBox({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  selectionMode = 'single',
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  children,
  className,
}: ListBoxProps) {
  const [inner, setInner] = useState<Set<string>>(() => new Set(defaultSelectedKeys));
  const keys = selectedKeys === undefined ? inner : new Set(selectedKeys);
  const listRef = useRef<HTMLDivElement>(null);
  const nav = useListNavigation(listRef, '[role=option]:not([aria-disabled=true])');
  const multiple = selectionMode === 'multiple';
  // While focus is on an option the list itself leaves the tab order, so Shift+Tab leaves the list.
  const [inside, setInside] = useState(false);
  return (
    <SelectContext.Provider
      value={{
        selectionMode,
        isSelected: (key) => keys.has(key),
        onSelect: (key) => {
          const next = multiple ? new Set(keys) : new Set<string>();
          if (multiple && keys.has(key)) next.delete(key);
          else next.add(key);
          if (selectedKeys === undefined) setInner(next);
          onSelectionChange?.(next);
        },
      }}
    >
      <div
        ref={listRef}
        role="listbox"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-multiselectable={multiple || undefined}
        tabIndex={inside ? -1 : 0}
        data-slot="list-box"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setInside(false);
        }}
        onFocus={(e) => {
          setInside(true);
          // Entering the list moves focus to the first selected option, or the first option.
          if (e.target !== e.currentTarget) return;
          const all = nav.items();
          nav.focusItem(all.find((el) => el.getAttribute('aria-selected') === 'true') ?? 'first');
        }}
        onKeyDown={nav.onKeyDown}
        className={cn('flex flex-col outline-none', className)}
      >
        {children}
      </div>
    </SelectContext.Provider>
  );
}
