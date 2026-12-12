import { type ReactElement, type ReactNode, cloneElement, useEffect, useId, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import {
  Arrow,
  Portal,
  containTab,
  focusables,
  useTriggerRef,
  panelBase,
  useAnchorPosition,
  useDismiss,
} from '../../utils/overlay';

type TriggerProps = {
  ref?: React.Ref<HTMLElement>;
  onClick?: (e: React.MouseEvent) => void;
  'aria-expanded'?: boolean;
  'aria-haspopup'?: 'dialog';
  'aria-controls'?: string;
};

export interface PopoverProps {
  /** The button that opens the popover. Must accept a `ref`. */
  trigger: ReactElement<TriggerProps>;
  /** Figma `heading` (shown when `showHeading`). Names the dialog. */
  heading?: ReactNode;
  /** Figma `body`. */
  children?: ReactNode;
  /** Figma footer (shown when `showFooter`): usually a tertiary and a primary small Button. Pass a function to get `close`. */
  footer?: ReactNode | ((close: () => void) => ReactNode);
  /** Figma `placement`. Flips when there is no room. */
  placement?: 'top' | 'bottom';
  /** Figma `showArrow`. */
  showArrow?: boolean;
  /** Controlled open state. */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Accessible name when there is no heading. */
  'aria-label'?: string;
  className?: string;
}

/**
 * A small floating panel anchored to a trigger, for extra details or a quick task. Opens on press; Esc or a press
 * outside closes it. Focus moves into the panel, stays inside while open, and returns to the trigger.
 */
export function Popover({
  trigger,
  heading,
  children,
  footer,
  placement = 'bottom',
  showArrow = true,
  isOpen,
  defaultOpen = false,
  onOpenChange,
  'aria-label': ariaLabel,
  className,
}: PopoverProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = isOpen ?? inner;
  const id = useId();
  const headingId = `${id}-heading`;
  const [triggerRef, setTriggerRef] = useTriggerRef(trigger.props.ref);
  const panelRef = useRef<HTMLDivElement>(null);

  const setOpen = (next: boolean) => {
    if (isOpen === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  };

  useAnchorPosition(open, triggerRef, panelRef, { placement, offset: showArrow ? 12 : 4 });
  useDismiss(open, [triggerRef, panelRef], (reason) => close(reason === 'escape'));

  // Move focus into the panel when a person opens it (not when it starts open).
  const startedOpen = useRef(open);
  useEffect(() => {
    if (!open || !panelRef.current) return;
    if (startedOpen.current) {
      startedOpen.current = false;
      return;
    }
    const first = focusables(panelRef.current)[0];
    (first ?? panelRef.current).focus({ preventScroll: true });
  }, [open]);

  const p = trigger.props;
  const triggerEl = cloneElement(trigger, {
    ref: setTriggerRef,
    'aria-expanded': open,
    'aria-haspopup': 'dialog',
    'aria-controls': open ? id : undefined,
    onClick: (e: React.MouseEvent) => {
      p.onClick?.(e);
      setOpen(!open);
    },
  });

  return (
    <>
      {triggerEl}
      {open ? (
        <Portal>
          <div
            ref={panelRef}
            id={id}
            role="dialog"
            aria-labelledby={heading ? headingId : undefined}
            aria-label={heading ? undefined : ariaLabel}
            tabIndex={-1}
            onKeyDown={(e) => containTab(e, panelRef.current)}
            className={cn(
              panelBase,
              'flex w-72 flex-col gap-2 rounded-3xl bg-overlay p-4 text-sm shadow-overlay outline-none',
              className,
            )}
          >
            {heading ? (
              <h2 id={headingId} className="text-sm font-medium text-overlay-foreground">
                {heading}
              </h2>
            ) : null}
            {children ? <div className="text-muted">{children}</div> : null}
            {footer ? (
              <div className="flex justify-end gap-2 pt-2">
                {/* eslint-disable-next-line react-hooks/refs -- close() reads refs only when called from an event */}
                {typeof footer === 'function' ? footer(() => close()) : footer}
              </div>
            ) : null}
            {showArrow ? <Arrow width={16} height={8} /> : null}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
