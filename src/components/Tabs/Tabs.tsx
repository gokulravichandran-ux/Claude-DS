import {
  Children,
  type HTMLAttributes,
  type ReactNode,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useRef,
  useState,
} from 'react';
import { cn } from '../../utils/cn';

export type TabsVariant = 'primary' | 'secondary';

interface TabsContextValue {
  id: string;
  variant: TabsVariant;
  selectedKey: string | null;
  select: (key: string) => void;
  /** The tab list element, read when the arrow keys are used. */
  listRef: React.RefObject<HTMLDivElement | null>;
}
const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(component: string) {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`<${component}> must be inside <Tabs>.`);
  return ctx;
}

const tabId = (id: string, key: string) => `${id}-tab-${key}`;
const panelId = (id: string, key: string) => `${id}-panel-${key}`;

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Figma `variant`: `primary` segmented pill, `secondary` underline. */
  variant?: TabsVariant;
  /** Controlled selected tab id. */
  selectedKey?: string;
  /** Initially selected tab id (defaults to the first tab). */
  defaultSelectedKey?: string;
  onSelectionChange?: (key: string) => void;
  children: ReactNode;
}

/** Switches between views in the same context. Contains a TabList and one TabPanel per Tab. */
export function Tabs({
  variant = 'primary',
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  className,
  children,
  ...rest
}: TabsProps) {
  const id = useId();
  const [inner, setInner] = useState<string | null>(defaultSelectedKey ?? null);
  const listRef = useRef<HTMLDivElement>(null);
  // Without a selection, the first enabled Tab is selected.
  const current = selectedKey ?? inner ?? firstTabKey(children);
  const select = useCallback(
    (key: string) => {
      if (selectedKey === undefined) setInner(key);
      onSelectionChange?.(key);
    },
    [selectedKey, onSelectionChange],
  );
  return (
    <TabsContext.Provider value={{ id, variant, selectedKey: current, select, listRef }}>
      <div className={cn('flex flex-col gap-4', className)} {...rest}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

export interface TabListProps extends HTMLAttributes<HTMLDivElement> {
  /** Names the set of tabs ("Report sections"). Required unless `aria-labelledby` is set. */
  'aria-label'?: string;
  children: ReactNode;
}

/** The row of tabs. ← → move and select (Home/End jump); disabled tabs are skipped. */
export function TabList({ className, children, ...rest }: TabListProps) {
  const { variant, select, listRef } = useTabs('TabList');
  const onKeyDown = (e: React.KeyboardEvent) => {
    const tabs = [
      ...(listRef.current?.querySelectorAll<HTMLElement>('[role=tab]:not([aria-disabled=true])') ?? []),
    ];
    const i = tabs.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    let next: HTMLElement | undefined;
    if (e.key === forward) next = tabs[(i + 1) % tabs.length];
    else if (e.key === back) next = tabs[(i - 1 + tabs.length) % tabs.length];
    else if (e.key === 'Home') next = tabs[0];
    else if (e.key === 'End') next = tabs[tabs.length - 1];
    if (!next) return;
    e.preventDefault();
    next.focus();
    // Automatic activation: moving focus selects the tab.
    if (next.dataset.key) select(next.dataset.key);
  };
  return (
    <div
      ref={listRef}
      role="tablist"
      aria-orientation="horizontal"
      onKeyDown={onKeyDown}
      className={cn(
        'flex w-fit',
        variant === 'primary' ? 'rounded-3xl bg-fill p-1' : 'border-b border-border',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface TabProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'id'> {
  /** Matches the TabPanel `id`. */
  id: string;
  /** Figma `label`. */
  children: ReactNode;
  /** Figma `state=disabled`. */
  isDisabled?: boolean;
}

/** One tab trigger (Figma "Tab"). */
export function Tab({ id: key, isDisabled = false, className, children, onClick, ...rest }: TabProps) {
  const { id, variant, selectedKey, select } = useTabs('Tab');
  const selected = selectedKey === key;
  return (
    <button
      type="button"
      role="tab"
      id={tabId(id, key)}
      data-key={key}
      aria-selected={selected}
      aria-controls={selected ? panelId(id, key) : undefined}
      aria-disabled={isDisabled || undefined}
      tabIndex={selected ? 0 : -1}
      onClick={(e) => {
        onClick?.(e);
        if (!isDisabled) select(key);
      }}
      className={cn(
        'group/tab relative flex h-8 shrink-0 items-center justify-center px-4 text-sm font-medium outline-none',
        'focus-visible:focus-ring',
        variant === 'primary'
          ? cn('rounded-3xl', selected ? 'bg-segment text-segment-foreground shadow-surface' : 'text-muted')
          : cn(
              selected
                ? 'text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-accent'
                : 'text-muted',
            ),
        isDisabled && 'status-disabled',
        className,
      )}
      {...rest}
    >
      {/* Hover lowers an unselected label to 70% opacity (Figma, as in HeroUI). */}
      <span className={cn(!selected && 'group-hover/tab:opacity-70')}>{children}</span>
    </button>
  );
}

/** The id of the first enabled Tab among the children (searched through TabList). */
function firstTabKey(node: ReactNode): string | null {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{ id?: string; isDisabled?: boolean; children?: ReactNode }>(child)) continue;
    if (child.type === Tab && !child.props.isDisabled && child.props.id) return child.props.id;
    const found = firstTabKey(child.props.children);
    if (found) return found;
  }
  return null;
}

export interface TabPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
  /** Matches the Tab `id`. */
  id: string;
  children: ReactNode;
}

/** The content shown for the selected Tab. Only the selected panel is rendered. */
export function TabPanel({ id: key, className, children, ...rest }: TabPanelProps) {
  const { id, selectedKey } = useTabs('TabPanel');
  if (selectedKey !== key) return null;
  return (
    <div
      role="tabpanel"
      id={panelId(id, key)}
      aria-labelledby={tabId(id, key)}
      tabIndex={0}
      className={cn('rounded-xl outline-none focus-visible:focus-ring', className)}
      {...rest}
    >
      {children}
    </div>
  );
}
