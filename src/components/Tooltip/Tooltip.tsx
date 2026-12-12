import { type ReactElement, type ReactNode, cloneElement, useEffect, useId, useRef, useState } from 'react';
import { cn } from '../../utils/cn';
import {
  Arrow,
  type Placement,
  Portal,
  useTriggerRef,
  panelBase,
  useAnchorPosition,
  useDismiss,
} from '../../utils/overlay';

type TriggerProps = {
  ref?: React.Ref<HTMLElement>;
  'aria-describedby'?: string;
  onPointerEnter?: (e: React.PointerEvent) => void;
  onPointerLeave?: (e: React.PointerEvent) => void;
  onFocus?: (e: React.FocusEvent) => void;
  onBlur?: (e: React.FocusEvent) => void;
};

export interface TooltipProps {
  /** Figma `content`: a short label, one line where possible. */
  content: ReactNode;
  /** The control the tooltip explains. Must be a focusable element that accepts a `ref`. */
  children: ReactElement<TriggerProps>;
  /** Figma `placement`. Flips to the opposite side when there is no room. */
  placement?: Placement;
  /** Figma `showArrow`. */
  showArrow?: boolean;
  /** Hover delay before opening, in ms (Figma: 1500). Keyboard focus opens immediately. */
  delay?: number;
  /** Delay before closing after the pointer leaves, in ms (Figma: 500). */
  closeDelay?: number;
  isDisabled?: boolean;
  /** Controlled open state. */
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** A short label that appears on hover or keyboard focus to explain a control. */
export function Tooltip({
  content,
  children,
  placement = 'top',
  showArrow = true,
  delay = 1500,
  closeDelay = 500,
  isDisabled = false,
  isOpen,
  defaultOpen = false,
  onOpenChange,
}: TooltipProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = isOpen ?? inner;
  const setOpen = (next: boolean) => {
    if (isOpen === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const id = useId();
  const [triggerRef, setTriggerRef] = useTriggerRef(children.props.ref);
  const panelRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const schedule = (next: boolean, ms: number) => {
    clearTimeout(timer.current);
    if (ms <= 0) setOpen(next);
    else timer.current = setTimeout(() => setOpen(next), ms);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  useAnchorPosition(open, triggerRef, panelRef, { placement, offset: showArrow ? 10 : 4 });
  useDismiss(open, [triggerRef, panelRef], (reason) => {
    if (reason === 'escape') schedule(false, 0);
  });

  const p = children.props;
  // eslint-disable-next-line react-hooks/refs -- the handlers read refs only when events fire, never during render
  const trigger = cloneElement(children, {
    ref: setTriggerRef,
    'aria-describedby': cn(p['aria-describedby'], open && id) || undefined,
    onPointerEnter: (e: React.PointerEvent) => {
      p.onPointerEnter?.(e);
      if (!isDisabled && e.pointerType !== 'touch') schedule(true, open ? 0 : delay);
    },
    onPointerLeave: (e: React.PointerEvent) => {
      p.onPointerLeave?.(e);
      schedule(false, closeDelay);
    },
    onFocus: (e: React.FocusEvent) => {
      p.onFocus?.(e);
      if (!isDisabled && (e.target as HTMLElement).matches(':focus-visible')) schedule(true, 0);
    },
    onBlur: (e: React.FocusEvent) => {
      p.onBlur?.(e);
      schedule(false, 0);
    },
  });

  return (
    <>
      {trigger}
      {open ? (
        <Portal>
          <div
            ref={panelRef}
            id={id}
            role="tooltip"
            // Moving onto the tooltip keeps it open, so it can be read (WCAG 1.4.13).
            onPointerEnter={() => schedule(true, 0)}
            onPointerLeave={() => schedule(false, closeDelay)}
            className={cn(
              panelBase,
              'max-w-80 rounded-xl bg-overlay p-2 text-xs text-overlay-foreground shadow-overlay',
            )}
          >
            {content}
            {showArrow ? <Arrow width={12} height={6} /> : null}
          </div>
        </Portal>
      ) : null}
    </>
  );
}
