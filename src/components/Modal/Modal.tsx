import { type ReactElement, type ReactNode, cloneElement, useEffect, useId, useRef, useState } from 'react';
import { CloseIcon } from '../../icons';
import { cn } from '../../utils/cn';
import { Portal, containTab, focusables, useTriggerRef } from '../../utils/overlay';

type TriggerProps = {
  ref?: React.Ref<HTMLElement>;
  onClick?: (e: React.MouseEvent) => void;
  'aria-haspopup'?: 'dialog';
  'aria-expanded'?: boolean;
};

export type ModalSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ModalProps {
  /** Optional button that opens the modal. Must accept a `ref`. Without it, control the modal with `isOpen`. */
  trigger?: ReactElement<TriggerProps>;
  /** Figma `heading`. Names the dialog. */
  heading: ReactNode;
  /** Figma `body`. */
  children?: ReactNode;
  /** Figma footer (shown when `showFooter`). Pass a function to get `close`. */
  footer?: ReactNode | ((close: () => void) => ReactNode);
  /** Figma `size`: xs 320, sm 384, md 448, lg 512 px wide. */
  size?: ModalSize;
  /** Figma `showCloseButton`. */
  showCloseButton?: boolean;
  /** A press on the backdrop closes the modal. Esc always closes it. */
  isDismissable?: boolean;
  /** `alertdialog` for confirmations that interrupt the user (e.g. "Delete project?"). */
  role?: 'dialog' | 'alertdialog';
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const sizeClass: Record<ModalSize, string> = {
  xs: 'max-w-80',
  sm: 'max-w-96',
  md: 'max-w-112',
  lg: 'max-w-128',
};

/**
 * A focused dialog that blocks the page until dismissed. Focus moves into the dialog and stays there; the rest of
 * the page is inert and does not scroll; Esc (and a backdrop press, when dismissable) closes it and focus returns
 * to where it was.
 */
export function Modal({
  trigger,
  heading,
  children,
  footer,
  size = 'md',
  showCloseButton = true,
  isDismissable = true,
  role = 'dialog',
  isOpen,
  defaultOpen = false,
  onOpenChange,
  className,
}: ModalProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = isOpen ?? inner;
  const id = useId();
  const [, setTriggerRef] = useTriggerRef(trigger?.props.ref);
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const setOpen = (next: boolean) => {
    if (isOpen === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const close = () => setOpen(false);

  // While open: remember focus, move it in, make the rest of the page inert and stop it scrolling.
  const startedOpen = useRef(open);
  useEffect(() => {
    if (!open) return;
    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;
    if (!backdrop || !dialog) return;
    if (startedOpen.current) startedOpen.current = false;
    else {
      returnTo.current = document.activeElement as HTMLElement | null;
      (focusables(dialog)[0] ?? dialog).focus({ preventScroll: true });
    }
    const madeInert = [...document.body.children].filter(
      (el): el is HTMLElement => el !== backdrop && el instanceof HTMLElement && !el.inert,
    );
    for (const el of madeInert) el.inert = true;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      for (const el of madeInert) el.inert = false;
      root.style.overflow = overflow;
      returnTo.current?.focus({ preventScroll: true });
      returnTo.current = null;
    };
  }, [open]);

  const triggerEl = trigger
    ? cloneElement(trigger, {
        ref: setTriggerRef,
        'aria-haspopup': 'dialog',
        'aria-expanded': open,
        onClick: (e: React.MouseEvent) => {
          trigger.props.onClick?.(e);
          setOpen(true);
        },
      })
    : null;

  return (
    <>
      {triggerEl}
      {open ? (
        <Portal>
          <div
            ref={backdropRef}
            className="fixed inset-0 z-50 flex items-center justify-center bg-backdrop p-4"
            onPointerDown={(e) => {
              if (e.target !== e.currentTarget) return;
              // Keep focus in the dialog (so Esc still works) when the backdrop is pressed.
              e.preventDefault();
              if (isDismissable) close();
            }}
            onKeyDown={(e) => {
              // Only keys from inside the dialog itself: a menu or list opened from the dialog handles its own Esc.
              if (!dialogRef.current?.contains(e.target as Node)) return;
              if (e.key === 'Escape') {
                e.stopPropagation();
                close();
              } else containTab(e, dialogRef.current);
            }}
          >
            <div
              ref={dialogRef}
              role={role}
              aria-modal="true"
              aria-labelledby={`${id}-heading`}
              aria-describedby={children ? `${id}-body` : undefined}
              tabIndex={-1}
              className={cn(
                'relative flex max-h-full w-full flex-col overflow-y-auto rounded-3xl bg-overlay p-6 shadow-overlay outline-none',
                sizeClass[size],
                className,
              )}
            >
              <h2
                id={`${id}-heading`}
                className={cn('text-base font-medium text-overlay-foreground', showCloseButton && 'pe-8')}
              >
                {heading}
              </h2>
              {children ? (
                <div id={`${id}-body`} className="pt-2 text-sm text-muted">
                  {children}
                </div>
              ) : null}
              {footer ? (
                <div className="flex justify-end gap-2 pt-5">
                  {typeof footer === 'function' ? footer(close) : footer}
                </div>
              ) : null}
              {showCloseButton ? (
                <button
                  type="button"
                  aria-label="Close"
                  onClick={close}
                  className="absolute end-5.5 top-4 flex size-7 items-center justify-center rounded-full text-muted outline-none focus-visible:focus-ring"
                >
                  <CloseIcon />
                </button>
              ) : null}
            </div>
          </div>
        </Portal>
      ) : null}
    </>
  );
}
