import { type ButtonHTMLAttributes, type MouseEvent, type ReactNode, useContext } from 'react';
import { cn } from '../../utils/cn';
import { ButtonGroupContext } from '../ButtonGroup/context';
import { Spinner } from '../Spinner/Spinner';

export type ButtonVariant =
  'primary' | 'secondary' | 'tertiary' | 'outline' | 'ghost' | 'danger' | 'danger-soft';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled'> {
  /** Figma `variant`. One primary button per view. */
  variant?: ButtonVariant;
  /** Figma `size`: sm 32px, md 36px, lg 40px. */
  size?: ButtonSize;
  /** Figma `state=disabled`. */
  isDisabled?: boolean;
  /** Figma `state=pending`: shows a spinner, stays focusable, ignores presses. */
  isPending?: boolean;
  /** Figma `iconStart` (shown when `showIconStart`). */
  iconStart?: ReactNode;
  /** Figma `iconEnd` (shown when `showIconEnd`). */
  iconEnd?: ReactNode;
  /** Square button for a single icon (Figma "Icon Button"). Requires `aria-label`. */
  isIconOnly?: boolean;
  /** Stretch to the container width. */
  fullWidth?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}

const variantClass: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-foreground hover:bg-accent-hover active:bg-accent-hover',
  secondary: 'bg-default text-accent-soft-foreground hover:bg-default-hover active:bg-default-hover',
  tertiary: 'bg-default text-default-foreground hover:bg-default-hover active:bg-default-hover',
  outline:
    'border border-border bg-transparent text-default-foreground hover:bg-default-soft-hover active:bg-default-soft-hover',
  ghost: 'bg-transparent text-default-foreground hover:bg-default active:bg-default',
  danger: 'bg-danger text-danger-foreground hover:bg-danger-hover active:bg-danger-hover',
  'danger-soft':
    'bg-danger-soft text-danger-soft-foreground hover:bg-danger-soft-hover active:bg-danger-soft-hover',
};
const sizeClass: Record<ButtonSize, string> = {
  sm: 'h-8 text-sm active:scale-[0.98]',
  md: 'h-9 text-sm active:scale-[0.97]',
  lg: 'h-10 text-base active:scale-[0.96]',
};
// Width and padding are set in one place each: two utilities for the same property would compete, and the winner
// depends on their order in the stylesheet, not here.
const labelClass: Record<ButtonSize, string> = { sm: 'px-3', md: 'px-4', lg: 'px-4' };
const iconOnlyClass: Record<ButtonSize, string> = { sm: 'w-8', md: 'w-9', lg: 'w-10' };

/** Starts an action or confirms a decision. Buttons do things; links go places. */
export function Button({
  variant: variantProp,
  size: sizeProp,
  isDisabled = false,
  isPending = false,
  iconStart,
  iconEnd,
  isIconOnly = false,
  fullWidth = false,
  type = 'button',
  className,
  children,
  onClick,
  ref,
  ...rest
}: ButtonProps) {
  const group = useContext(ButtonGroupContext);
  const variant = variantProp ?? group?.variant ?? 'primary';
  const size = sizeProp ?? group?.size ?? 'md';
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isPending) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={isPending || undefined}
      data-slot="button"
      data-variant={variant}
      data-pending={isPending || undefined}
      onClick={handleClick}
      className={cn(
        'relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-3xl font-medium whitespace-nowrap outline-none select-none',
        'transition-[background-color,box-shadow,transform] duration-100 motion-reduce:transition-none',
        'focus-visible:focus-ring disabled:status-disabled data-pending:pointer-events-none',
        '[&_svg:not([data-slot=spinner]_svg)]:size-4 [&_svg:not([data-slot=spinner]_svg)]:shrink-0',
        variantClass[variant],
        sizeClass[size],
        !isIconOnly && labelClass[size],
        fullWidth ? 'w-full' : isIconOnly ? iconOnlyClass[size] : 'w-fit',
        className,
      )}
      {...rest}
    >
      {isPending ? <Spinner color="current" size="sm" label="Pending" /> : iconStart}
      {children}
      {!isPending && iconEnd}
    </button>
  );
}

export interface IconButtonProps extends Omit<
  ButtonProps,
  'isIconOnly' | 'iconStart' | 'iconEnd' | 'children'
> {
  /** Figma `icon`: the glyph to show. */
  icon: ReactNode;
  /** Required: names the action for screen readers ("Edit invoice", not "Pencil"). */
  'aria-label': string;
}

/** A square Button with a single icon (Figma "Icon Button"). */
export function IconButton({ icon, ...rest }: IconButtonProps) {
  return (
    <Button isIconOnly {...rest}>
      {icon}
    </Button>
  );
}
