import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  useId,
} from 'react';
import { BriefcaseIcon, ChevronsExpandVerticalIcon } from '../../icons';
import { cn } from '../../utils/cn';
import { Chip } from '../Chip/Chip';

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /** Top area: logo, app name and a collapse button. */
  header?: ReactNode;
  /** Shown under the header, e.g. a WorkspaceSwitcher. */
  workspace?: ReactNode;
  /** NavItem and NavSection elements. */
  children: ReactNode;
  /** A group pinned to the bottom (e.g. Support). */
  footer?: ReactNode;
  /** Names the navigation landmark. */
  'aria-label'?: string;
}

/** App navigation (Claude DS pattern): 260px wide, stretches to the page height. */
export function Sidebar({
  header,
  workspace,
  children,
  footer,
  'aria-label': ariaLabel = 'Main',
  className,
  ...rest
}: SidebarProps) {
  return (
    <aside
      className={cn(
        'flex h-full w-65 shrink-0 flex-col gap-0.5 overflow-y-auto border-e border-separator bg-background p-3',
        className,
      )}
      {...rest}
    >
      {header ? <div className="flex items-center gap-2 px-1 pb-3">{header}</div> : null}
      {workspace ? <div className="pb-3.5">{workspace}</div> : null}
      <nav aria-label={ariaLabel} className="flex flex-1 flex-col gap-0.5">
        <div className="flex flex-col gap-0.5">{children}</div>
        {footer ? <div className="mt-auto flex flex-col gap-0.5 pt-3">{footer}</div> : null}
      </nav>
    </aside>
  );
}

export interface NavSectionLabelProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Figma `label`. */
  children: ReactNode;
}

/** Heading for a group of Nav Items (Figma "Nav Section Label"). */
export function NavSectionLabel({ className, children, ...rest }: NavSectionLabelProps) {
  return (
    <h2 className={cn('h-6 px-2.5 pt-3 pb-1 text-xs font-medium text-muted', className)} {...rest}>
      {children}
    </h2>
  );
}

export interface NavSectionProps {
  /** The group's heading (rendered as a Nav Section Label). */
  label: ReactNode;
  /** NavItem elements. */
  children: ReactNode;
}

/** A labelled group of Nav Items. */
export function NavSection({ label, children }: NavSectionProps) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-0.5">
      <NavSectionLabel id={id}>{label}</NavSectionLabel>
      {children}
    </div>
  );
}

export interface NavItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Figma `label`. */
  children: ReactNode;
  /** Figma `icon`: a 16px icon. */
  icon?: ReactNode;
  /** Figma `state=active`: the current page (sets `aria-current="page"`). */
  isActive?: boolean;
  /** Figma `state=disabled`. */
  isDisabled?: boolean;
  /** Figma `badge` (shown when `showBadge`): a count, shown as a soft accent Chip. */
  badge?: ReactNode;
  /** Accessible text for the badge, e.g. "3 unread". */
  badgeLabel?: string;
}

/** One destination in the sidebar (Figma "Nav Item"). Renders a link. */
export function NavItem({
  children,
  icon,
  isActive = false,
  isDisabled = false,
  badge,
  badgeLabel,
  href,
  className,
  ...rest
}: NavItemProps) {
  return (
    <a
      href={isDisabled ? undefined : href}
      aria-current={isActive ? 'page' : undefined}
      aria-disabled={isDisabled || undefined}
      className={cn(
        'flex h-9 items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-medium outline-none focus-visible:focus-ring',
        isActive ? 'bg-accent-soft text-accent-soft-foreground' : 'text-foreground hover:bg-default',
        isDisabled && 'status-disabled',
        className,
      )}
      {...rest}
    >
      {icon ? (
        <span aria-hidden="true" className={cn('flex shrink-0', !isActive && 'text-muted')}>
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">
        {children}
        {badge !== undefined ? (
          // Screen readers hear "Inbox 3 unread": the visible Chip below is hidden from them.
          <>
            {' '}
            <span className="sr-only">{badgeLabel ?? badge}</span>
          </>
        ) : null}
      </span>
      {badge !== undefined ? (
        <Chip color="accent" variant="soft" size="sm" aria-hidden="true">
          {badge}
        </Chip>
      ) : null}
    </a>
  );
}

export interface WorkspaceSwitcherProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma `title`: the current workspace. */
  title: string;
  /** Figma `subtitle`. */
  subtitle?: ReactNode;
  /** Figma `icon`. Defaults to a briefcase. */
  icon?: ReactNode;
  ref?: React.Ref<HTMLButtonElement>;
}

/**
 * Shows the current workspace and opens a list to switch (Figma "Workspace Switcher"). It is a button: use it as
 * the `trigger` of a Dropdown.
 */
export function WorkspaceSwitcher({ title, subtitle, icon, className, ...rest }: WorkspaceSwitcherProps) {
  return (
    <button
      type="button"
      className={cn(
        'flex w-full items-center gap-3 rounded-2xl bg-surface p-2 text-start shadow-surface outline-none',
        'hover:bg-surface-hover focus-visible:focus-ring',
        className,
      )}
      {...rest}
    >
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-default"
      >
        {icon ?? <BriefcaseIcon />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium text-foreground">{title}</span>
        {subtitle ? <span className="truncate text-xs text-muted">{subtitle}</span> : null}
      </span>
      <ChevronsExpandVerticalIcon aria-hidden="true" className="shrink-0 text-foreground" />
    </button>
  );
}
