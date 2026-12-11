import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';
import type { ButtonSize, ButtonVariant } from '../Button/Button';
import { ButtonGroupContext } from './context';

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma `variant`: applied to every Button inside unless a Button sets its own. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  orientation?: 'horizontal' | 'vertical';
  /** Accessible name for the group, e.g. "Text alignment". */
  'aria-label'?: string;
}

/** Joins related buttons into one control: pill outer corners, square inner corners, a thin divider. */
export function ButtonGroup({
  variant = 'tertiary',
  size,
  orientation = 'horizontal',
  className,
  children,
  ...rest
}: ButtonGroupProps) {
  return (
    <ButtonGroupContext value={{ variant, ...(size ? { size } : {}) }}>
      <div
        role="group"
        data-orientation={orientation}
        className={cn('cds-button-group', className)}
        {...rest}
      >
        {children}
      </div>
    </ButtonGroupContext>
  );
}
