import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { ArrowUpRightFromSquareIcon } from '../../icons/icons.generated';
import { cn } from '../../utils/cn';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Opens in a new tab and shows the external icon (Figma `showExternalIcon`). */
  isExternal?: boolean;
  /** Show the external icon without opening a new tab. */
  showExternalIcon?: boolean;
  /** Figma `state=disabled`: stays in the text flow but cannot be followed. */
  isDisabled?: boolean;
  ref?: React.Ref<HTMLAnchorElement>;
}

/** Takes people to another page, section or resource. Links go places; buttons do things. */
export function Link({
  isExternal = false,
  showExternalIcon,
  isDisabled = false,
  className,
  children,
  href,
  onClick,
  target,
  rel,
  ref,
  ...rest
}: LinkProps) {
  const external = showExternalIcon ?? isExternal;
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  return (
    <a
      ref={ref}
      href={isDisabled ? undefined : href}
      target={isExternal ? '_blank' : target}
      rel={isExternal ? 'noopener noreferrer' : rel}
      aria-disabled={isDisabled || undefined}
      data-slot="link"
      onClick={handleClick}
      className={cn(
        'group/link relative inline-flex w-fit items-center rounded-xl font-medium text-link no-underline outline-none',
        'decoration-muted/50 decoration-[1.5px] underline-offset-4 hover:underline active:underline active:decoration-muted',
        'transition-[color,box-shadow,opacity] duration-100 motion-reduce:transition-none',
        'focus-visible:focus-ring aria-disabled:status-disabled',
        className,
      )}
      {...rest}
    >
      {children}
      {external ? (
        <ArrowUpRightFromSquareIcon
          size="0.75em"
          className="ms-1 shrink-0 opacity-60 transition-opacity group-hover/link:opacity-100 group-focus-visible/link:opacity-100"
          data-slot="link-icon"
        />
      ) : null}
      {isExternal ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </a>
  );
}
