import {
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  cloneElement,
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { cn } from '../../utils/cn';
import {
  Portal,
  mergeRefs,
  useTriggerRef,
  panelBase,
  useAnchorPosition,
  useDismiss,
  useListNavigation,
} from '../../utils/overlay';
import { Separator } from '../Separator/Separator';

/** Item look shared by Menu Item and List Box Item (Figma: 36px min height, radius-2xl, hover fills with default). */
export function itemClass(variant: 'default' | 'danger', isDisabled?: boolean) {
  return cn(
    'flex min-h-9 w-full cursor-default items-center gap-3 rounded-2xl px-2 py-1.5 text-start text-sm outline-none select-none',
    'focus-visible:focus-ring',
    variant === 'danger' ? 'text-danger hover:bg-danger-soft' : 'text-overlay-foreground hover:bg-default',
    isDisabled && 'status-disabled',
  );
}

interface MenuContextValue {
  onAction: (id: string) => void;
}
const MenuContext = createContext<MenuContextValue | null>(null);

export interface MenuItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
  /** Key passed to `onAction`. */
  id: string;
  /** Figma `label`. */
  children: ReactNode;
  /** Figma `icon` (shown when `showIcon`). */
  icon?: ReactNode;
  /** Figma `shortcut` (shown when `showShortcut`), e.g. "⌘E". Visual hint only. */
  shortcut?: ReactNode;
  /** Figma `variant`. `danger` for destructive actions; put them last, after a separator. */
  variant?: 'default' | 'danger';
  /** Figma `state=disabled`. Skipped by the keyboard. */
  isDisabled?: boolean;
  /** Text used for typeahead when the label is not plain text. */
  textValue?: string;
}

/** An action in a menu or dropdown. */
export function MenuItem({
  id,
  children,
  icon,
  shortcut,
  variant = 'default',
  isDisabled = false,
  textValue,
  className,
  onClick,
  ...rest
}: MenuItemProps) {
  const ctx = useContext(MenuContext);
  const activate = () => {
    if (!isDisabled) ctx?.onAction(id);
  };
  return (
    <div
      role="menuitem"
      tabIndex={isDisabled ? undefined : -1}
      aria-disabled={isDisabled || undefined}
      data-key={id}
      data-text-value={textValue}
      className={cn(itemClass(variant, isDisabled), className)}
      // Pointer movement moves focus, so the keyboard continues from the hovered item.
      onPointerMove={(e) => {
        if (!isDisabled && document.activeElement !== e.currentTarget)
          e.currentTarget.focus({ preventScroll: true });
      }}
      onClick={(e) => {
        onClick?.(e);
        activate();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate();
        }
      }}
      {...rest}
    >
      {icon ? (
        <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut ? (
        <kbd aria-hidden="true" className="font-sans text-xs text-muted">
          {shortcut}
        </kbd>
      ) : null}
    </div>
  );
}

export interface MenuSectionProps {
  /** Figma `section-heading`. */
  title?: ReactNode;
  children: ReactNode;
}

/** A group of related items with an optional heading. */
export function MenuSection({ title, children }: MenuSectionProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={title ? id : undefined} className="flex flex-col gap-0.5">
      {title ? (
        <div id={id} className="px-2 pt-1.5 pb-1 text-xs font-medium text-muted">
          {title}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/** A line between groups of items. */
export function MenuSeparator() {
  return (
    <div className="px-2 py-1">
      <Separator />
    </div>
  );
}

export interface DropdownMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onKeyDown'> {
  /** Called with the item's `id` when an item is chosen. */
  onAction?: (id: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  ref?: React.Ref<HTMLDivElement>;
}

/** The menu panel (Figma "Dropdown Menu"): overlay background, shadow-overlay, 220px minimum width. */
export function DropdownMenu({ onAction, className, children, onKeyDown, ref, ...rest }: DropdownMenuProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const nav = useListNavigation(listRef, '[role=menuitem]:not([aria-disabled=true])');
  return (
    <MenuContext.Provider value={{ onAction: (id) => onAction?.(id) }}>
      <div
        ref={mergeRefs(ref, listRef)}
        role="menu"
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented) nav.onKeyDown(e);
        }}
        className={cn(
          'flex min-w-55 flex-col gap-0.5 rounded-(--dropdown-radius) bg-overlay p-1.5 shadow-overlay outline-none',
          className,
        )}
        {...rest}
      >
        {children}
      </div>
    </MenuContext.Provider>
  );
}

type TriggerProps = {
  ref?: React.Ref<HTMLElement>;
  onClick?: (e: React.MouseEvent) => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  'aria-expanded'?: boolean;
  'aria-haspopup'?: 'menu';
  'aria-controls'?: string;
  id?: string;
};

export interface DropdownProps {
  /** The button that opens the menu (Figma: a tertiary Button with a chevron). Must accept a `ref`. */
  trigger: ReactElement<TriggerProps>;
  /** MenuItem, MenuSection and MenuSeparator elements. */
  children: ReactNode;
  /** Called with the chosen item's `id`. The menu then closes. */
  onAction?: (id: string) => void;
  /** Panel side. Flips when there is no room. */
  placement?: 'bottom' | 'top';
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Accessible name of the menu; defaults to the trigger's label. */
  'aria-label'?: string;
}

/**
 * A button that opens a menu of actions. Opens on press, Enter, Space or ↓ (↑ focuses the last item); arrow keys,
 * Home/End and typing move through items; Enter chooses; Esc or Tab closes and focus returns to the trigger.
 */
export function Dropdown({
  trigger,
  children,
  onAction,
  placement = 'bottom',
  isOpen,
  defaultOpen = false,
  onOpenChange,
  'aria-label': ariaLabel,
}: DropdownProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = isOpen ?? inner;
  const id = useId();
  const triggerId = trigger.props.id ?? `${id}-trigger`;
  const [triggerRef, setTriggerRef] = useTriggerRef(trigger.props.ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef<'first' | 'last'>('first');

  const setOpen = (next: boolean) => {
    if (isOpen === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  useAnchorPosition(open, triggerRef, panelRef, { placement, offset: 4, align: 'start' });
  useDismiss(open, [triggerRef, panelRef], (reason) => close(reason === 'escape'));

  // Focus an item when a person opens the menu (not when it starts open).
  const startedOpen = useRef(open);
  useEffect(() => {
    if (!open || !panelRef.current) return;
    if (startedOpen.current) {
      startedOpen.current = false;
      return;
    }
    const items = [
      ...panelRef.current.querySelectorAll<HTMLElement>('[role=menuitem]:not([aria-disabled=true])'),
    ];
    const target = focusOnOpen.current === 'last' ? items[items.length - 1] : items[0];
    (target ?? panelRef.current).focus({ preventScroll: true });
  }, [open]);

  const openWith = (which: 'first' | 'last') => {
    focusOnOpen.current = which;
    setOpen(true);
  };

  const p = trigger.props;
  // eslint-disable-next-line react-hooks/refs -- the handlers read refs only when events fire, never during render
  const triggerEl = cloneElement(trigger, {
    ref: setTriggerRef,
    id: triggerId,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? id : undefined,
    onClick: (e: React.MouseEvent) => {
      p.onClick?.(e);
      if (open) close(false);
      else openWith('first');
    },
    onKeyDown: (e: React.KeyboardEvent) => {
      p.onKeyDown?.(e);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        openWith(e.key === 'ArrowUp' ? 'last' : 'first');
      }
    },
  });

  return (
    <>
      {triggerEl}
      {open ? (
        <Portal>
          <DropdownMenu
            ref={panelRef}
            id={id}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabel ? undefined : triggerId}
            tabIndex={-1}
            className={panelBase}
            onAction={(key) => {
              onAction?.(key);
              close();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Tab') close();
            }}
          >
            {children}
          </DropdownMenu>
        </Portal>
      ) : null}
    </>
  );
}
