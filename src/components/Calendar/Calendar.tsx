import { useEffect, useId, useRef, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons';
import { cn } from '../../utils/cn';
import {
  addDays,
  addMonths,
  clampDate,
  compareDates,
  endOfWeek,
  formatFullDate,
  formatMonth,
  monthGrid,
  startOfWeek,
  todayISO,
  weekdayNames,
} from '../../utils/date';
import { IconButton } from '../Button/Button';

/** Figma Calendar Day `state`. */
export type CalendarDayState = 'default' | 'today' | 'selected' | 'disabled' | 'outside-month';

export interface CalendarProps {
  /** Selected date, "YYYY-MM-DD" (controlled). */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (date: string) => void;
  /** Earliest date that can be picked, for example today when scheduling. */
  minValue?: string | null;
  maxValue?: string | null;
  /** Other dates that cannot be picked. They stay reachable with the keyboard. */
  isDateUnavailable?: (date: string) => boolean;
  /** Today's date. Defaults to today on this device; set it for fixed screenshots and tests. */
  today?: string;
  /** Locale for month and weekday names and the accessible names of days. */
  locale?: string;
  /** First day of the week: 0 Sunday (Figma), 1 Monday. */
  weekStartsOn?: number;
  /** Move focus to the selected day (or today) when the calendar appears, for example in a pop-up. */
  autoFocus?: boolean;
  /** Accessible name of the grid. Defaults to the month name. */
  'aria-label'?: string;
  className?: string;
}

const dayBase =
  'relative flex size-9 items-center justify-center rounded-full text-sm outline-none select-none transition-colors duration-150 motion-reduce:transition-none focus-visible:focus-ring';

const dayClass: Record<CalendarDayState, string> = {
  default: 'cursor-pointer text-foreground hover:bg-default',
  today: 'cursor-pointer font-medium text-accent-soft-foreground hover:bg-default',
  selected: 'cursor-pointer bg-accent font-medium text-accent-foreground hover:bg-accent-hover',
  disabled: 'cursor-default text-muted status-disabled',
  'outside-month': 'text-muted',
};

/**
 * A month grid for choosing one date (Figma Calendar). Tab reaches one day; arrows move by day and week,
 * Page Up/Down by month (with Shift by year), Home/End to the start or end of the week, Enter or Space selects.
 */
export function Calendar({
  value,
  defaultValue = null,
  onChange,
  minValue,
  maxValue,
  isDateUnavailable,
  today = todayISO(),
  locale = 'en-US',
  weekStartsOn = 0,
  autoFocus = false,
  'aria-label': ariaLabel,
  className,
}: CalendarProps) {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = value === undefined ? inner : value;
  const [focused, setFocused] = useState(() => clampDate(selected ?? today, minValue, maxValue));
  const headingId = useId();
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(autoFocus);

  // A new value from outside shows its month.
  const [lastSelected, setLastSelected] = useState(selected);
  if (selected !== lastSelected) {
    setLastSelected(selected);
    if (selected) setFocused(selected);
  }

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
  }, [focused]);

  const unavailable = (date: string) =>
    (minValue != null && compareDates(date, minValue) < 0) ||
    (maxValue != null && compareDates(date, maxValue) > 0) ||
    (isDateUnavailable?.(date) ?? false);

  const select = (date: string) => {
    if (unavailable(date)) return;
    if (value === undefined) setInner(date);
    onChange?.(date);
  };

  const focusDate = (date: string) => {
    moveFocus.current = true;
    setFocused(clampDate(date, minValue, maxValue));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const next: Record<string, () => string> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => startOfWeek(focused, weekStartsOn),
      End: () => endOfWeek(focused, weekStartsOn),
      PageUp: () => addMonths(focused, e.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, e.shiftKey ? 12 : 1),
    };
    if (next[e.key]) {
      e.preventDefault();
      focusDate(next[e.key]!());
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      select(focused);
    }
  };

  const weekdays = weekdayNames(locale, 'short');
  const weekdaysLong = weekdayNames(locale, 'long');
  const order = Array.from({ length: 7 }, (_, i) => (i + weekStartsOn) % 7);
  const month = formatMonth(focused, locale);
  const prevMonth = addMonths(focused, -1);
  const nextMonth = addMonths(focused, 1);
  const canPrev = !minValue || compareDates(endOfMonthOf(prevMonth), minValue) >= 0;
  const canNext = !maxValue || compareDates(startOfMonthOf(nextMonth), maxValue) <= 0;

  return (
    <div data-slot="calendar" className={cn('flex w-fit flex-col gap-2', className)}>
      <div className="flex items-center justify-between">
        <IconButton
          variant="ghost"
          size="sm"
          aria-label="Previous month"
          icon={<ChevronLeftIcon />}
          isDisabled={!canPrev}
          onClick={() => setFocused(clampDate(prevMonth, minValue, maxValue))}
        />
        <h2 id={headingId} aria-live="polite" className="text-sm font-semibold text-foreground">
          {month}
        </h2>
        <IconButton
          variant="ghost"
          size="sm"
          aria-label="Next month"
          icon={<ChevronRightIcon />}
          isDisabled={!canNext}
          onClick={() => setFocused(clampDate(nextMonth, minValue, maxValue))}
        />
      </div>
      <div
        ref={gridRef}
        role="grid"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabel ? undefined : headingId}
        onKeyDown={onKeyDown}
        className="flex flex-col gap-1"
      >
        <div role="row" className="flex gap-1">
          {order.map((d) => (
            <div
              key={d}
              role="columnheader"
              className="flex h-6 w-9 items-center justify-center text-xs font-medium text-muted"
            >
              <span className="sr-only">{weekdaysLong[d]}</span>
              <span aria-hidden="true">{weekdays[d]!.slice(0, 2)}</span>
            </div>
          ))}
        </div>
        {monthGrid(focused, weekStartsOn).map((week) => (
          <div key={week[0]!.date} role="row" className="flex gap-1">
            {week.map(({ date, inMonth }) => {
              if (!inMonth) {
                return (
                  <div
                    key={date}
                    role="gridcell"
                    aria-hidden="true"
                    className={cn(dayBase, dayClass['outside-month'])}
                  >
                    {Number(date.slice(8))}
                  </div>
                );
              }
              const isSelected = selected === date;
              const isToday = date === today;
              const isUnavailable = unavailable(date);
              const state: CalendarDayState = isUnavailable
                ? 'disabled'
                : isSelected
                  ? 'selected'
                  : isToday
                    ? 'today'
                    : 'default';
              return (
                <div key={date} role="gridcell" aria-selected={isSelected}>
                  <span
                    role="button"
                    tabIndex={date === focused ? 0 : -1}
                    aria-label={formatFullDate(date, locale) + (isToday ? ', today' : '')}
                    aria-current={isToday ? 'date' : undefined}
                    aria-disabled={isUnavailable || undefined}
                    data-date={date}
                    data-state={state}
                    className={cn(dayBase, dayClass[state])}
                    onClick={() => {
                      setFocused(date);
                      select(date);
                    }}
                  >
                    {Number(date.slice(8))}
                    {state === 'today' ? (
                      <span aria-hidden="true" className="absolute bottom-1 size-1 rounded-full bg-accent" />
                    ) : null}
                    {state === 'disabled' ? (
                      <span aria-hidden="true" className="absolute h-px w-4 bg-muted" />
                    ) : null}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function startOfMonthOf(iso: string) {
  return iso.slice(0, 8) + '01';
}
function endOfMonthOf(iso: string) {
  return addDays(addMonths(startOfMonthOf(iso), 1), -1);
}
