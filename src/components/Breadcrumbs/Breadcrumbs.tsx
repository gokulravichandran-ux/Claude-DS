import {
  Children,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  isValidElement,
} from 'react';
import { ChevronRightIcon } from '../../icons';
import { cn } from '../../utils/cn';

export interface BreadcrumbsProps extends HTMLAttributes<HTMLElement> {
  /** Names the navigation landmark. */
  'aria-label'?: string;
  /** BreadcrumbsItem elements, from the top level to the current page. */
  children: ReactNode;
}

/** Shows where the current page sits in the hierarchy. The last item is the current page. */
export function Breadcrumbs({
  'aria-label': ariaLabel = 'Breadcrumbs',
  className,
  children,
  ...rest
}: BreadcrumbsProps) {
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <nav aria-label={ariaLabel} className={className} {...rest}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.key ?? i} className="flex items-center gap-1">
              {last ? <CurrentContext item={item} /> : item}
              {last ? null : (
                <ChevronRightIcon size={12} aria-hidden="true" className="shrink-0 text-muted" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// The last item renders as the current page, whatever props it was given.
function CurrentContext({ item }: { item: React.ReactElement }) {
  const props = item.props as BreadcrumbsItemProps;
  return <BreadcrumbsItem {...props} isCurrent />;
}

export interface BreadcrumbsItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Figma `label`. */
  children: ReactNode;
  /** Link to the page. */
  href?: string;
  /** Figma `icon` (shown when `showIcon`), e.g. a house for the home step. */
  icon?: ReactNode;
  /** Figma `state=current`. Set automatically on the last item. */
  isCurrent?: boolean;
}

/** One step in a breadcrumb trail (Figma "Breadcrumbs Item"). */
export function BreadcrumbsItem({
  children,
  href,
  icon,
  isCurrent = false,
  className,
  ...rest
}: BreadcrumbsItemProps) {
  const content = (
    <>
      {icon ? (
        <span aria-hidden="true" className="flex shrink-0">
          {icon}
        </span>
      ) : null}
      <span
        className={cn(
          !isCurrent && 'decoration-muted decoration-[1.5px] underline-offset-4 group-hover/crumb:underline',
        )}
      >
        {children}
      </span>
    </>
  );
  if (isCurrent) {
    return (
      <span
        aria-current="page"
        className={cn('flex items-center gap-1 text-sm font-medium text-link', className)}
      >
        {content}
      </span>
    );
  }
  return (
    <a
      href={href}
      className={cn(
        'group/crumb flex items-center gap-1 rounded-xl text-sm font-medium text-muted outline-none focus-visible:focus-ring',
        className,
      )}
      {...rest}
    >
      {content}
    </a>
  );
}
