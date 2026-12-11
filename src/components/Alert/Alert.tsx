import type { HTMLAttributes, ReactNode } from 'react';
import { DangerIcon, InfoIcon, SuccessIcon, WarningIcon } from '../../icons/icons.generated';
import { cn } from '../../utils/cn';

export type AlertStatus = 'default' | 'accent' | 'success' | 'warning' | 'danger';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma `status`: sets the icon and title colour. */
  status?: AlertStatus;
  /** Figma `title`. */
  title: ReactNode;
  /** Figma `description` (shown when `showDescription`). */
  description?: ReactNode;
  /** Replace the default status icon. */
  icon?: ReactNode;
  /** Optional actions shown under the text (e.g. a Button). */
  children?: ReactNode;
}

const colorClass: Record<AlertStatus, string> = {
  default: 'text-foreground',
  accent: 'text-accent-soft-foreground',
  success: 'text-success-soft-foreground',
  warning: 'text-warning-soft-foreground',
  danger: 'text-danger-soft-foreground',
};
const defaultIcon: Record<AlertStatus, ReactNode> = {
  default: <InfoIcon />,
  accent: <InfoIcon />,
  success: <SuccessIcon />,
  warning: <WarningIcon />,
  danger: <DangerIcon />,
};

/** A message on the page about something people should know: information, success, a warning or an error. */
export function Alert({
  status = 'default',
  title,
  description,
  icon,
  className,
  children,
  ...rest
}: AlertProps) {
  return (
    <div
      role={status === 'danger' || status === 'warning' ? 'alert' : 'status'}
      data-slot="alert"
      data-status={status}
      className={cn(
        'flex w-full flex-row items-start gap-4 rounded-3xl bg-surface px-4 py-3 text-surface-foreground shadow-surface',
        className,
      )}
      {...rest}
    >
      <span className={cn('flex items-center justify-center p-1', colorClass[status])} aria-hidden="true">
        {icon ?? defaultIcon[status]}
      </span>
      <div className="flex grow flex-col items-start">
        <p className={cn('text-sm leading-6 font-medium', colorClass[status])}>{title}</p>
        {description ? <p className="text-sm text-muted">{description}</p> : null}
        {children ? <div className="mt-2 flex gap-2">{children}</div> : null}
      </div>
    </div>
  );
}
