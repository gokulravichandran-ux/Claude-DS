import {
  type ReactNode,
  type Ref,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';
import { createPortal } from 'react-dom';

/*
 * Shared behaviour for floating panels (Tooltip, Popover, Dropdown, Select). Written from scratch:
 * positioning next to a trigger with flipping, dismissal (Esc, outside press), focus helpers and list keyboard
 * navigation with typeahead.
 */

export type Placement = 'top' | 'bottom' | 'left' | 'right';

const opposite: Record<Placement, Placement> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
/** Keep panels this far from the viewport edge. */
const EDGE = 8;

/** Renders children at the end of <body>, outside clipping and stacking contexts. */
export function Portal({ children }: { children: ReactNode }) {
  if (typeof document === 'undefined') return null;
  return createPortal(children, document.body);
}

/** Combines several refs into one callback ref. */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as { current: T | null }).current = node;
    }
  };
}

/**
 * A ref for a trigger element passed in by the user: our own ref object plus a stable callback ref that also
 * forwards the node to the user's ref.
 */
export function useTriggerRef<T extends HTMLElement>(userRef: Ref<T> | undefined) {
  const ref = useRef<T | null>(null);
  const userRefLatest = useRef(userRef);
  useLayoutEffect(() => {
    userRefLatest.current = userRef;
  });
  const setRef = useCallback((node: T | null) => {
    ref.current = node;
    const r = userRefLatest.current;
    if (typeof r === 'function') r(node);
    else if (r) (r as { current: T | null }).current = node;
  }, []);
  return [ref, setRef] as const;
}

interface Point {
  x: number;
  y: number;
}

function origin(
  a: DOMRect,
  w: number,
  h: number,
  p: Placement,
  offset: number,
  align: 'center' | 'start',
): Point {
  if (p === 'top' || p === 'bottom') {
    return {
      x: align === 'start' ? a.left : a.left + a.width / 2 - w / 2,
      y: p === 'top' ? a.top - offset - h : a.bottom + offset,
    };
  }
  return {
    x: p === 'left' ? a.left - offset - w : a.right + offset,
    y: align === 'start' ? a.top : a.top + a.height / 2 - h / 2,
  };
}

function fitsMainAxis(pt: Point, w: number, h: number, p: Placement, vw: number, vh: number): boolean {
  if (p === 'top') return pt.y >= EDGE;
  if (p === 'bottom') return pt.y + h <= vh - EDGE;
  if (p === 'left') return pt.x >= EDGE;
  return pt.x + w <= vw - EDGE;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

export interface AnchorOptions {
  placement: Placement;
  /** Gap between trigger and panel in px (arrow included). */
  offset: number;
  /** `center` on the trigger, or `start` (left/top edges aligned). */
  align?: 'center' | 'start';
  /** Panel is at least as wide as the trigger (Select). */
  matchWidth?: boolean;
}

/**
 * Positions an open panel (`position: fixed`) next to its anchor, flipping to the opposite side when there is no
 * room and shifting to stay on screen. Writes styles directly, so it causes no re-renders. A child marked
 * `data-arrow` is moved to point at the anchor's centre; the panel gets `data-placement` with the final side.
 */
export function useAnchorPosition(
  open: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  { placement, offset, align = 'center', matchWidth = false }: AnchorOptions,
) {
  useLayoutEffect(() => {
    if (!open) return;
    const anchor = anchorRef.current;
    const panel = panelRef.current;
    if (!anchor || !panel) return;

    const update = () => {
      const a = anchor.getBoundingClientRect();
      if (matchWidth) panel.style.minWidth = `${a.width}px`;
      const w = panel.offsetWidth;
      const h = panel.offsetHeight;
      const vw = document.documentElement.clientWidth;
      const vh = document.documentElement.clientHeight;
      let side = placement;
      let pt = origin(a, w, h, side, offset, align);
      if (!fitsMainAxis(pt, w, h, side, vw, vh)) {
        const alt = origin(a, w, h, opposite[side], offset, align);
        if (fitsMainAxis(alt, w, h, opposite[side], vw, vh)) {
          side = opposite[side];
          pt = alt;
        }
      }
      if (side === 'top' || side === 'bottom') pt.x = clamp(pt.x, EDGE, vw - EDGE - w);
      else pt.y = clamp(pt.y, EDGE, vh - EDGE - h);

      panel.style.transform = `translate(${Math.round(pt.x)}px, ${Math.round(pt.y)}px)`;
      panel.style.visibility = 'visible';
      panel.dataset.placement = side;

      const arrow = panel.querySelector<SVGSVGElement>('[data-arrow]');
      if (arrow) {
        // SVG elements have no offsetWidth: read the drawn size from the attributes.
        const aw = Number(arrow.getAttribute('width'));
        const ah = Number(arrow.getAttribute('height'));
        const inset = 12 + aw / 2;
        // Centre of the arrow box, in panel coordinates; the SVG points down and is rotated per side.
        let cx: number;
        let cy: number;
        let rotate: number;
        if (side === 'top' || side === 'bottom') {
          cx = clamp(a.left + a.width / 2 - pt.x, inset, w - inset);
          cy = side === 'top' ? h + ah / 2 : -ah / 2;
          rotate = side === 'top' ? 0 : 180;
        } else {
          cy = clamp(a.top + a.height / 2 - pt.y, inset, h - inset);
          cx = side === 'left' ? w + ah / 2 : -ah / 2;
          rotate = side === 'left' ? -90 : 90;
        }
        arrow.style.left = `${cx - aw / 2}px`;
        arrow.style.top = `${cy - ah / 2}px`;
        arrow.style.transform = `rotate(${rotate}deg)`;
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(anchor);
    ro.observe(panel);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open, anchorRef, panelRef, placement, offset, align, matchWidth]);
}

/** Classes every positioned panel starts with (hidden until placed). */
export const panelBase = 'fixed top-0 left-0 z-50 invisible';

/** Closes on Esc (anywhere) and on a press outside the given elements. */
export function useDismiss(
  open: boolean,
  refs: RefObject<HTMLElement | null>[],
  onDismiss: (reason: 'escape' | 'outside') => void,
) {
  const latest = useRef(onDismiss);
  useLayoutEffect(() => {
    latest.current = onDismiss;
  });
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        latest.current('escape');
      }
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (refs.some((r) => r.current?.contains(t))) return;
      latest.current('outside');
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer, true);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer, true);
    };
    // refs are stable ref objects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function focusables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)];
}

/** Keeps Tab and Shift+Tab inside `root` (for dialogs). */
export function containTab(e: React.KeyboardEvent, root: HTMLElement | null) {
  if (e.key !== 'Tab' || !root) return;
  const items = focusables(root);
  if (items.length === 0) {
    e.preventDefault();
    return;
  }
  const first = items[0]!;
  const last = items[items.length - 1]!;
  if (e.shiftKey && (document.activeElement === first || document.activeElement === root)) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

/**
 * Keyboard navigation for a list of items that take real focus (menu items, list box options):
 * ↑ ↓ wrap, Home/End, and typeahead (type the first letters of an item).
 * Returns a keydown handler for the list and a helper to focus the first, last or a given item.
 */
export function useListNavigation(listRef: RefObject<HTMLElement | null>, itemSelector: string) {
  const typed = useRef({ text: '', time: 0 });

  const items = useCallback(
    () => [...(listRef.current?.querySelectorAll<HTMLElement>(itemSelector) ?? [])],
    [listRef, itemSelector],
  );

  const focusItem = useCallback(
    (which: 'first' | 'last' | HTMLElement | null) => {
      const all = items();
      const el = which === 'first' ? all[0] : which === 'last' ? all[all.length - 1] : which;
      el?.focus();
    },
    [items],
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      const all = items();
      if (all.length === 0) return;
      const i = all.indexOf(document.activeElement as HTMLElement);
      let next: HTMLElement | undefined;
      if (e.key === 'ArrowDown') next = all[(i + 1) % all.length];
      else if (e.key === 'ArrowUp') next = all[(i - 1 + all.length) % all.length];
      else if (e.key === 'Home' || e.key === 'PageUp') next = all[0];
      else if (e.key === 'End' || e.key === 'PageDown') next = all[all.length - 1];
      else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const now = Date.now();
        const t = typed.current;
        t.text = now - t.time > 500 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
        t.time = now;
        const label = (el: HTMLElement) =>
          (el.dataset.textValue ?? el.textContent ?? '').trim().toLowerCase();
        const ordered = [...all.slice(i + 1), ...all.slice(0, i + 1)];
        // Repeating one letter cycles through items starting with it.
        const repeat = t.text.length > 1 && [...t.text].every((c) => c === t.text[0]);
        next = repeat
          ? ordered.find((el) => label(el).startsWith(t.text[0]!))
          : (all.slice(i).find((el) => label(el).startsWith(t.text)) ??
            ordered.find((el) => label(el).startsWith(t.text)));
      } else return;
      e.preventDefault();
      next?.focus();
    },
    [items],
  );

  return { onKeyDown, focusItem, items };
}

/** The small triangle pointing from a panel to its trigger (Figma `arrow`). Positioned by useAnchorPosition. */
export function Arrow({ width, height }: { width: number; height: number }) {
  return (
    <svg
      data-arrow=""
      aria-hidden="true"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="pointer-events-none absolute fill-overlay"
    >
      <path d={`M0 0 L${width / 2} ${height} L${width} 0 Z`} />
    </svg>
  );
}
