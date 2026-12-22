import { type ReactElement, type ReactNode, cloneElement, useEffect, useId, useRef, useState } from 'react';
import { CloseIcon } from '../../icons';
import { cn } from '../../utils/cn';
import { IconButton } from '../Button/Button';
import { Portal, containTab, focusables, useTriggerRef } from '../../utils/overlay';

type TriggerProps = {
  ref?: React.Ref<HTMLElement>;
  onClick?: (e: React.MouseEvent) => void;
  'aria-haspopup'?: 'dialog';
  'aria-expanded'?: boolean;
};

export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'full';

export interface ModalProps {
  /** Optional button that opens the modal. Must accept a `ref`. Without it, control the modal with `isOpen`. */
  trigger?: ReactElement<TriggerProps>;
  /** Figma `heading`. Names the dialog. */
  heading: ReactNode;
  /** Figma `body`. */
  children?: ReactNode;
  /** Figma footer (shown when `showFooter`). Pass a function to get `close`. */
  footer?: ReactNode | ((close: () => void) => ReactNode);
  /**
   * Figma `size`: xs 320, sm 384, md 448, lg 512 px wide, or `full`: the whole screen with a
   * Modal Header bar (close, heading, `status`, `headerActions`) and, with `footer`, a Modal Footer bar.
   */
  size?: ModalSize;
  /** Figma `showHeader` (size `full` only). */
  showHeader?: boolean;
  /** Figma Modal Header `status` (size `full`): for example a Chip “Draft · saved 2 min ago”. */
  status?: ReactNode;
  /** Figma Modal Header `actions` (size `full`): buttons at the right of the header bar. */
  headerActions?: ReactNode;
  /** Figma Modal Footer `meta` (size `full`): summary at the left of the footer bar. */
  footerMeta?: ReactNode;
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
  full: '',
};

export interface ModalHeaderProps {
  /** Figma `title`. */
  children: ReactNode;
  /** Figma `showStatus`: a Chip after the title. */
  status?: ReactNode;
  /** Figma `showActions`: buttons at the end. */
  actions?: ReactNode;
  /** Called by the close (✕) button. Without it there is no close button. */
  onClose?: () => void;
  /** Label of the close button. */
  closeLabel?: string;
  /** Id for the heading, so a dialog can be labelled by it. */
  headingId?: string;
  className?: string;
}

/** Top bar of a full-screen Modal (Figma “Modal Header”): close, title, status and actions. */
export function ModalHeader({
  children,
  status,
  actions,
  onClose,
  closeLabel = 'Close',
  headingId,
  className,
}: ModalHeaderProps) {
  return (
    <div
      data-slot="modal-header"
      className={cn(
        'flex shrink-0 items-center gap-3 border-b border-separator bg-surface px-6 py-3',
        className,
      )}
    >
      {onClose ? (
        <IconButton
          variant="ghost"
          size="sm"
          aria-label={closeLabel}
          icon={<CloseIcon />}
          onClick={onClose}
        />
      ) : null}
      <h2 id={headingId} className="text-lg font-semibold text-surface-foreground">
        {children}
      </h2>
      {status}
      <span className="flex-1" />
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export interface ModalFooterProps {
  /** Figma `meta` (shown when `showMeta`): summary at the start, for example the scheduled time. */
  meta?: ReactNode;
  /** Figma tertiary, secondary and primary actions, in that order. */
  children?: ReactNode;
  className?: string;
}

/** Bottom action bar of a full-screen Modal (Figma “Modal Footer”). Stays visible while the body scrolls. */
export function ModalFooter({ meta, children, className }: ModalFooterProps) {
  return (
    <div
      data-slot="modal-footer"
      className={cn(
        'flex shrink-0 items-center gap-2 border-t border-separator bg-surface px-6 py-4',
        className,
      )}
    >
      {meta ? <p className="text-sm text-muted">{meta}</p> : null}
      <span className="flex-1" />
      {children}
    </div>
  );
}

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
  showHeader = true,
  status,
  headerActions,
  footerMeta,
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
            className={cn(
              'fixed inset-0 z-50 flex items-center justify-center bg-backdrop',
              size !== 'full' && 'p-4',
            )}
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
            {size === 'full' ? (
              <div
                ref={dialogRef}
                role={role}
                aria-modal="true"
                aria-labelledby={`${id}-heading`}
                tabIndex={-1}
                data-size="full"
                className={cn('flex size-full flex-col bg-background outline-none', className)}
              >
                {showHeader ? (
                  <ModalHeader
                    headingId={`${id}-heading`}
                    status={status}
                    actions={headerActions}
                    onClose={showCloseButton ? close : undefined}
                  >
                    {heading}
                  </ModalHeader>
                ) : (
                  <h2 id={`${id}-heading`} className="sr-only">
                    {heading}
                  </h2>
                )}
                <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
                {footer || footerMeta ? (
                  <ModalFooter meta={footerMeta}>
                    {typeof footer === 'function' ? footer(close) : footer}
                  </ModalFooter>
                ) : null}
              </div>
            ) : (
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
            )}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
