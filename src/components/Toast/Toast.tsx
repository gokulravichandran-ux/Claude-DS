import { type ReactNode, useEffect, useRef, useSyncExternalStore } from 'react';
import { CloseIcon, DangerIcon, InfoIcon, SuccessIcon, WarningIcon } from '../../icons';
import { cn } from '../../utils/cn';
import { Portal } from '../../utils/overlay';
import { Button } from '../Button/Button';

export type ToastStatus = 'default' | 'accent' | 'success' | 'warning' | 'danger';

const colorClass: Record<ToastStatus, string> = {
  default: 'text-overlay-foreground',
  accent: 'text-accent-soft-foreground',
  success: 'text-success-soft-foreground',
  warning: 'text-warning-soft-foreground',
  danger: 'text-danger-soft-foreground',
};
const defaultIcon: Record<ToastStatus, ReactNode> = {
  default: <InfoIcon />,
  accent: <InfoIcon />,
  success: <SuccessIcon />,
  warning: <WarningIcon />,
  danger: <DangerIcon />,
};

export interface ToastAction {
  label: ReactNode;
  onAction: () => void;
}

export interface ToastProps {
  /** Figma `status`: colours the icon and title. */
  status?: ToastStatus;
  /** Figma `title`. */
  title: ReactNode;
  /** Figma `description` (shown when `showDescription`). */
  description?: ReactNode;
  /** Figma `action` (shown when `showAction`): a small tertiary Button. */
  action?: ToastAction;
  /** Figma `showIndicator`. */
  showIndicator?: boolean;
  /** Replace the status icon. */
  icon?: ReactNode;
  /** Shows the close button (Figma `showClose`; in code it appears on hover and keyboard focus). */
  onClose?: () => void;
  className?: string;
}

/** One notification card (Figma "Toast"). Usually shown with `toast()` and a `ToastProvider`. */
export function Toast({
  status = 'default',
  title,
  description,
  action,
  showIndicator = true,
  icon,
  onClose,
  className,
}: ToastProps) {
  return (
    <div
      role={status === 'danger' ? 'alert' : 'status'}
      className={cn(
        'group/toast relative flex w-90 max-w-full items-start gap-1.5 rounded-3xl bg-surface px-4 py-3 shadow-overlay',
        className,
      )}
    >
      {showIndicator ? (
        <span aria-hidden="true" className={cn('flex shrink-0 p-1', colorClass[status])}>
          {icon ?? defaultIcon[status]}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col pt-0.5 text-sm">
        <p className={cn('font-medium', colorClass[status])}>{title}</p>
        {description ? <p className="text-muted">{description}</p> : null}
      </div>
      {action ? (
        <Button size="sm" variant="tertiary" className="shrink-0" onClick={action.onAction}>
          {action.label}
        </Button>
      ) : null}
      {onClose ? (
        <button
          type="button"
          aria-label="Close notification"
          onClick={onClose}
          className={cn(
            'absolute -end-1 -top-1 flex size-5 items-center justify-center rounded-full border border-border bg-overlay text-overlay-foreground outline-none',
            'opacity-0 group-hover/toast:opacity-100 group-focus-within/toast:opacity-100 focus-visible:focus-ring',
          )}
        >
          <CloseIcon size={12} />
        </button>
      ) : null}
    </div>
  );
}

/* ---------- toast() queue ---------- */

export interface ToastOptions extends Omit<ToastProps, 'onClose' | 'className'> {
  /** Auto-dismiss after this many ms (default 4000). 0 keeps it until closed. Paused on hover and focus. */
  timeout?: number;
}

interface QueuedToast extends ToastOptions {
  id: string;
}

let queue: QueuedToast[] = [];
const listeners = new Set<() => void>();
let counter = 0;
const emit = () => {
  for (const l of listeners) l();
};

/** Shows a toast in the mounted `ToastProvider`. Returns its id. */
export function toast(options: ToastOptions): string {
  const id = `toast-${++counter}`;
  queue = [...queue, { ...options, id }];
  emit();
  return id;
}
/** Closes a toast by id. */
toast.dismiss = (id: string) => {
  queue = queue.filter((t) => t.id !== id);
  emit();
};
/** Closes every toast. */
toast.clear = () => {
  queue = [];
  emit();
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};
const getQueue = () => queue;

function QueuedItem({ item }: { item: QueuedToast }) {
  const { id, timeout = 4000, action, ...rest } = item;
  const paused = useRef(false);
  const remaining = useRef(timeout);
  const started = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const start = () => {
    if (timeout <= 0 || paused.current) return;
    started.current = Date.now();
    timer.current = setTimeout(() => toast.dismiss(id), remaining.current);
  };
  const pause = () => {
    if (paused.current) return;
    paused.current = true;
    clearTimeout(timer.current);
    if (started.current) remaining.current -= Date.now() - started.current;
  };
  const resume = (e: React.SyntheticEvent) => {
    // Stay paused while focus is still inside the toast.
    if (e.currentTarget.contains(document.activeElement) && e.type !== 'blur') return;
    paused.current = false;
    start();
  };

  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
    // start once per toast
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <li
      onPointerEnter={pause}
      onPointerLeave={resume}
      onFocus={pause}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) resume(e);
      }}
    >
      <Toast
        {...rest}
        action={
          action
            ? {
                label: action.label,
                onAction: () => {
                  action.onAction();
                  toast.dismiss(id);
                },
              }
            : undefined
        }
        onClose={() => toast.dismiss(id)}
      />
    </li>
  );
}

export type ToastPlacement = 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';

const placementClass: Record<ToastPlacement, string> = {
  'top-start': 'top-0 start-0 items-start',
  top: 'top-0 inset-x-0 items-center',
  'top-end': 'top-0 end-0 items-end',
  'bottom-start': 'bottom-0 start-0 items-start',
  bottom: 'bottom-0 inset-x-0 items-center',
  'bottom-end': 'bottom-0 end-0 items-end',
};

export interface ToastProviderProps {
  /** Figma `placement`: the corner or edge where toasts appear. Newest toasts sit closest to the edge. */
  placement?: ToastPlacement;
}

/** Renders toasts queued with `toast()`. Mount once, near the root of the app. */
export function ToastProvider({ placement = 'bottom-end' }: ToastProviderProps) {
  const items = useSyncExternalStore(subscribe, getQueue, getQueue);
  const top = placement.startsWith('top');
  return (
    <Portal>
      <section
        aria-label="Notifications"
        className={cn('pointer-events-none fixed z-50 flex flex-col p-4', placementClass[placement])}
      >
        <ol
          aria-live="polite"
          className={cn('flex flex-col gap-2 [&>li]:pointer-events-auto', top && 'flex-col-reverse')}
        >
          {items.map((item) => (
            <QueuedItem key={item.id} item={item} />
          ))}
        </ol>
      </section>
    </Portal>
  );
}
