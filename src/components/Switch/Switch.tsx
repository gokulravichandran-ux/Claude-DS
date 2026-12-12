import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type SwitchSize = 'sm' | 'md' | 'lg';

export interface SwitchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'disabled' | 'children'
> {
  /** Figma `label` (shown when `showLabel`). Without a visible label, pass `aria-label`. */
  children?: ReactNode;
  description?: ReactNode;
  /** Figma `size`: sm 32×16, md 40×20, lg 48×24. */
  size?: SwitchSize;
  /** Figma `state=disabled`. */
  isDisabled?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

const track: Record<SwitchSize, string> = {
  sm: 'h-4 w-8 rounded-lg',
  md: 'h-5 w-10 rounded-xl',
  lg: 'h-6 w-12 rounded-xl',
};
// Thumb sizes from Figma (16.5×12, 22×16, 27.5×20). Checked, it slides to the end of the track (2px inset):
// distance = track width − 2 × 2px − thumb width. The thumb uses the `white` primitive, as in Figma (spec deviation).
const thumb: Record<SwitchSize, string> = {
  sm: 'h-3 w-[16.5px] rounded-md',
  md: 'h-4 w-5.5 rounded-lg',
  lg: 'h-5 w-[27.5px] rounded-lg',
};
const slide: Record<SwitchSize, string> = {
  sm: 'group-has-[input:checked]/switch:translate-x-[11.5px]',
  md: 'group-has-[input:checked]/switch:translate-x-[14px]',
  lg: 'group-has-[input:checked]/switch:translate-x-[16.5px]',
};

/** Turns a setting on or off immediately, like a light switch. */
export function Switch({
  children,
  description,
  size = 'md',
  isDisabled = false,
  className,
  id: idProp,
  ...rest
}: SwitchProps) {
  const auto = useId();
  const id = idProp ?? `switch-${auto}`;
  return (
    <div
      data-slot="switch"
      className={cn('flex flex-col items-start gap-1', isDisabled && 'status-disabled', className)}
    >
      <label htmlFor={id} className="group/switch inline-flex cursor-pointer items-center gap-3 select-none">
        <input
          id={id}
          type="checkbox"
          role="switch"
          disabled={isDisabled}
          aria-describedby={description ? `${id}-description` : undefined}
          className="peer sr-only"
          {...rest}
        />
        <span
          aria-hidden="true"
          className={cn(
            'relative flex shrink-0 items-center bg-default ps-0.5 transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none',
            'group-hover/switch:bg-default-hover peer-checked:bg-accent peer-checked:group-hover/switch:bg-accent-hover',
            'peer-focus-visible:focus-ring',
            track[size],
          )}
        >
          <span
            className={cn(
              'block bg-(--white) shadow-field transition-transform duration-300 ease-out motion-reduce:transition-none',
              'group-has-[input:checked]/switch:bg-accent-foreground',
              thumb[size],
              slide[size],
            )}
          />
        </span>
        {children ? <span className="text-sm font-medium text-foreground">{children}</span> : null}
      </label>
      {description ? (
        <p
          id={`${id}-description`}
          className={cn('text-xs text-muted', size === 'sm' ? 'ps-11' : size === 'md' ? 'ps-13' : 'ps-15')}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
