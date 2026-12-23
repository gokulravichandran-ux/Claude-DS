import { type ReactNode, useId, useRef, useState } from 'react';
import { CalendarIcon, ClockIcon } from '../../icons';
import { cn } from '../../utils/cn';
import {
  compareDates,
  daysInMonth,
  from12Hour,
  monthNames,
  parseISODate,
  parseTime,
  to12Hour,
  toISODate,
  todayISO,
  toTime,
  weekdayNames,
  dayOfWeek,
} from '../../utils/date';
import { Portal, containTab, panelBase, useAnchorPosition, useDismiss } from '../../utils/overlay';
import { Button, IconButton } from '../Button/Button';
import { Calendar } from '../Calendar/Calendar';
import { FieldFrame, fieldSurface } from '../Field/Field';

// Segments ----------------------------------------------------------------------------------------------------

interface SegmentProps {
  label: string;
  value: number | null;
  min: number;
  max: number;
  /** Text when empty, for example “dd”. */
  placeholder: string;
  /** Text for a value, for example 12 → “Dec”. */
  format?: (v: number) => string;
  /** Number of digits that completes the segment when typed. */
  digits: number;
  /** Letters typed: return a value (month names, AM/PM) or null. */
  fromLetters?: (text: string) => number | null;
  onChange: (v: number | null) => void;
  isDisabled?: boolean;
  describedBy?: string;
  onKeyDownExtra?: (e: React.KeyboardEvent) => boolean;
}

/** Moves focus to the next or previous segment in the same field. */
function focusSibling(el: HTMLElement, step: 1 | -1) {
  const all = [
    ...(el.closest('[data-slot=date-segments]')?.querySelectorAll<HTMLElement>('[role=spinbutton]') ?? []),
  ];
  all[all.indexOf(el) + step]?.focus();
}

/**
 * One editable part of a date or time (role="spinbutton"): Up/Down step and wrap, digits type the value and move
 * on when complete, Backspace clears, Left/Right move between parts.
 */
function Segment({
  label,
  value,
  min,
  max,
  placeholder,
  format = (v) => String(v).padStart(digits, '0'),
  digits,
  fromLetters,
  onChange,
  isDisabled,
  describedBy,
  onKeyDownExtra,
}: SegmentProps) {
  const typed = useRef('');
  return (
    <span
      role="spinbutton"
      tabIndex={isDisabled ? undefined : 0}
      aria-label={label}
      aria-describedby={describedBy}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value ?? undefined}
      aria-valuetext={value == null ? 'Empty' : format(value)}
      aria-disabled={isDisabled || undefined}
      data-placeholder={value == null || undefined}
      onFocus={() => (typed.current = '')}
      onKeyDown={(e) => {
        if (isDisabled) return;
        if (onKeyDownExtra?.(e)) return;
        const el = e.currentTarget;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const up = e.key === 'ArrowUp';
          onChange(
            value == null
              ? up
                ? min
                : max
              : up
                ? value >= max
                  ? min
                  : value + 1
                : value <= min
                  ? max
                  : value - 1,
          );
          typed.current = '';
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          focusSibling(el, e.key === 'ArrowRight' ? 1 : -1);
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
          e.preventDefault();
          typed.current = '';
          onChange(null);
        } else if (/^\d$/.test(e.key)) {
          e.preventDefault();
          let text = typed.current + e.key;
          if (Number(text) > max) text = e.key;
          typed.current = text;
          const n = Number(text);
          if (n >= min) onChange(n);
          if (text.length >= digits || n * 10 > max) {
            typed.current = '';
            if (n >= min) focusSibling(el, 1);
          }
        } else if (fromLetters && /^\p{L}$/u.test(e.key)) {
          e.preventDefault();
          const text = typed.current + e.key.toLowerCase();
          const hit = fromLetters(text) ?? fromLetters(e.key.toLowerCase());
          typed.current = fromLetters(text) != null ? text : e.key.toLowerCase();
          if (hit != null) onChange(hit);
        }
      }}
      className={cn(
        'rounded-md px-0.5 tabular-nums outline-none focus:bg-accent focus:text-accent-foreground',
        value == null && 'text-field-placeholder',
      )}
    >
      {value == null ? placeholder : format(value)}
    </span>
  );
}

const surfaceFocus =
  'has-[[role=spinbutton]:focus]:focus-field-ring has-[[role=spinbutton]:focus]:bg-field-focus';

interface FieldBaseProps {
  /** Figma `label`. */
  label?: ReactNode;
  /** Figma `description` (shown when `showDescription`). Hidden while invalid. */
  description?: ReactNode;
  /** Figma `errorMessage`, shown when `isInvalid`. */
  errorMessage?: ReactNode;
  /** Figma `placeholder`: shown while the field is empty and not focused. */
  placeholder?: string;
  /** Figma `variant`: primary on the page, secondary on surfaces. */
  variant?: 'primary' | 'secondary';
  isRequired?: boolean;
  /** Figma `state=invalid`. */
  isInvalid?: boolean;
  /** Figma `state=disabled`. */
  isDisabled?: boolean;
  /** Form field name: the value is submitted with forms. */
  name?: string;
  /** Accessible name when there is no visible label. */
  'aria-label'?: string;
  /** Locale for month and weekday names. */
  locale?: string;
  className?: string;
}

// Date field --------------------------------------------------------------------------------------------------

interface DateParts {
  day: number | null;
  month: number | null;
  year: number | null;
}

function partsOf(iso: string | null | undefined): DateParts {
  const p = parseISODate(iso);
  return p ? { day: p.day, month: p.month, year: p.year } : { day: null, month: null, year: null };
}

function useDateSegments(
  value: string | null | undefined,
  defaultValue: string | null | undefined,
  onChange: ((d: string | null) => void) | undefined,
) {
  const [inner, setInner] = useState<string | null>(defaultValue ?? null);
  const current = value === undefined ? inner : value;
  const [parts, setParts] = useState<DateParts>(() => partsOf(current));
  const [last, setLast] = useState(current);
  if (current !== last) {
    setLast(current);
    setParts(partsOf(current));
  }
  const update = (patch: Partial<DateParts>) => {
    const next = { ...parts, ...patch };
    if (next.day != null && next.month != null && next.year != null && next.year >= 1000) {
      next.day = Math.min(next.day, daysInMonth(next.year, next.month));
    }
    setParts(next);
    const complete = next.day != null && next.month != null && next.year != null && next.year >= 1000;
    const iso = complete ? toISODate({ year: next.year!, month: next.month!, day: next.day! }) : null;
    if (iso !== current) {
      if (value === undefined) setInner(iso);
      setLast(iso);
      onChange?.(iso);
    }
  };
  const set = (iso: string) => {
    if (value === undefined) setInner(iso);
    setLast(iso);
    setParts(partsOf(iso));
    onChange?.(iso);
  };
  return { current, parts, update, set };
}

function DateSegmentsView({
  parts,
  update,
  locale,
  isDisabled,
  describedBy,
  placeholder,
  onAltDown,
}: {
  parts: DateParts;
  update: (patch: Partial<DateParts>) => void;
  locale: string;
  isDisabled?: boolean;
  describedBy?: string;
  placeholder: string;
  onAltDown?: () => void;
}) {
  const [focusedInside, setFocusedInside] = useState(false);
  const months = monthNames(locale, 'short');
  const monthsLong = monthNames(locale, 'long').map((m) => m.toLowerCase());
  const empty = parts.day == null && parts.month == null && parts.year == null;
  const complete = parts.day != null && parts.month != null && parts.year != null && parts.year >= 1000;
  const iso = complete ? toISODate({ year: parts.year!, month: parts.month!, day: parts.day! }) : null;
  const extra = (e: React.KeyboardEvent) => {
    if (e.altKey && e.key === 'ArrowDown' && onAltDown) {
      e.preventDefault();
      onAltDown();
      return true;
    }
    return false;
  };
  return (
    <span
      data-slot="date-segments"
      className="flex min-w-0 flex-1 items-center"
      onFocus={() => setFocusedInside(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusedInside(false);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget)
          e.currentTarget.querySelector<HTMLElement>('[role=spinbutton]')?.focus();
      }}
    >
      {empty && !focusedInside ? (
        <span aria-hidden="true" className="pointer-events-none absolute text-field-placeholder">
          {placeholder}
        </span>
      ) : null}
      <span className={cn('flex items-center', empty && !focusedInside && 'opacity-0')}>
        {iso ? (
          <span aria-hidden="true" className="me-1">
            {weekdayNames(locale, 'short')[dayOfWeek(iso)]},
          </span>
        ) : null}
        <Segment
          label="Day"
          value={parts.day}
          min={1}
          max={parts.month && parts.year ? daysInMonth(parts.year, parts.month) : 31}
          placeholder="dd"
          digits={2}
          format={(v) => String(v)}
          onChange={(day) => update({ day })}
          isDisabled={isDisabled}
          describedBy={describedBy}
          onKeyDownExtra={extra}
        />
        <span aria-hidden="true" className="w-0.5" />
        <Segment
          label="Month"
          value={parts.month}
          min={1}
          max={12}
          placeholder="mmm"
          digits={2}
          format={(v) => months[v - 1]!}
          fromLetters={(t) => {
            const i = monthsLong.findIndex((m) => m.startsWith(t));
            return i < 0 ? null : i + 1;
          }}
          onChange={(month) => update({ month })}
          isDisabled={isDisabled}
          describedBy={describedBy}
          onKeyDownExtra={extra}
        />
        <span aria-hidden="true" className="w-0.5" />
        <Segment
          label="Year"
          value={parts.year}
          min={1}
          max={9999}
          placeholder="yyyy"
          digits={4}
          format={(v) => String(v)}
          onChange={(year) => update({ year })}
          isDisabled={isDisabled}
          describedBy={describedBy}
          onKeyDownExtra={extra}
        />
      </span>
    </span>
  );
}

export interface DateFieldProps extends FieldBaseProps {
  /** Date, "YYYY-MM-DD" (controlled). Null while the field is empty or incomplete. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (date: string | null) => void;
}

/**
 * A date typed in parts (Figma Date Field): day, month and year are spin buttons. Type digits (or month letters),
 * or use Up/Down; Left/Right move between parts; Backspace clears a part. Shows “Thu, 24 Dec 2026”.
 */
export function DateField({
  label,
  description,
  errorMessage,
  placeholder = 'Pick a date',
  value,
  defaultValue,
  onChange,
  variant = 'primary',
  isRequired,
  isInvalid,
  isDisabled,
  name,
  locale = 'en-US',
  'aria-label': ariaLabel,
  className,
}: DateFieldProps) {
  const id = useId();
  const { current, parts, update } = useDateSegments(value, defaultValue, onChange);
  const describedBy = isInvalid && errorMessage ? `${id}-error` : description ? `${id}-desc` : undefined;
  return (
    <FieldFrame
      label={label}
      labelId={`${id}-label`}
      isRequired={isRequired}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      description={description}
      descriptionId={`${id}-desc`}
      errorMessage={errorMessage}
      errorId={`${id}-error`}
      className={className}
    >
      <div
        role="group"
        aria-labelledby={label ? `${id}-label` : undefined}
        aria-label={label ? undefined : ariaLabel}
        aria-invalid={isInvalid || undefined}
        className={cn(
          fieldSurface(variant, isInvalid),
          !isInvalid && surfaceFocus,
          'relative flex h-9 items-center gap-2 ps-3 pe-3',
          isDisabled && 'status-disabled',
        )}
      >
        <DateSegmentsView
          parts={parts}
          update={update}
          locale={locale}
          isDisabled={isDisabled}
          describedBy={describedBy}
          placeholder={placeholder}
        />
        <CalendarIcon className="shrink-0 text-field-foreground" />
      </div>
      {name ? <input type="hidden" name={name} value={current ?? ''} /> : null}
    </FieldFrame>
  );
}

// Time field --------------------------------------------------------------------------------------------------

export interface TimeFieldProps extends FieldBaseProps {
  /** Time, "HH:mm" 24 h (controlled). Null while empty or incomplete. */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (time: string | null) => void;
}

/**
 * A time typed in parts (Figma Date Field with `icon=clock`): hour, minute and AM/PM are spin buttons.
 * Shows “6:30 PM”; the value is 24 h (“18:30”).
 */
export function TimeField({
  label,
  description,
  errorMessage,
  placeholder = 'Pick a time',
  value,
  defaultValue = null,
  onChange,
  variant = 'primary',
  isRequired,
  isInvalid,
  isDisabled,
  name,
  'aria-label': ariaLabel,
  className,
}: TimeFieldProps) {
  const id = useId();
  const [inner, setInner] = useState<string | null>(defaultValue);
  const current = value === undefined ? inner : value;
  const fromValue = (t: string | null) => {
    const p = parseTime(t);
    if (!p) return { hour: null, minute: null, period: null } as const;
    const { hour12, period } = to12Hour(p.hour);
    return { hour: hour12, minute: p.minute, period: period === 'AM' ? 0 : 1 };
  };
  const [parts, setParts] = useState<{ hour: number | null; minute: number | null; period: number | null }>(
    () => fromValue(current),
  );
  const [last, setLast] = useState(current);
  if (current !== last) {
    setLast(current);
    setParts(fromValue(current));
  }
  const [focusedInside, setFocusedInside] = useState(false);
  const update = (patch: Partial<typeof parts>) => {
    const next = { ...parts, ...patch };
    setParts(next);
    const t =
      next.hour != null && next.minute != null && next.period != null
        ? toTime({ hour: from12Hour(next.hour, next.period === 0 ? 'AM' : 'PM'), minute: next.minute })
        : null;
    if (t !== current) {
      if (value === undefined) setInner(t);
      setLast(t);
      onChange?.(t);
    }
  };
  const empty = parts.hour == null && parts.minute == null && parts.period == null;
  const describedBy = isInvalid && errorMessage ? `${id}-error` : description ? `${id}-desc` : undefined;
  return (
    <FieldFrame
      label={label}
      labelId={`${id}-label`}
      isRequired={isRequired}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      description={description}
      descriptionId={`${id}-desc`}
      errorMessage={errorMessage}
      errorId={`${id}-error`}
      className={className}
    >
      <div
        role="group"
        aria-labelledby={label ? `${id}-label` : undefined}
        aria-label={label ? undefined : ariaLabel}
        aria-invalid={isInvalid || undefined}
        className={cn(
          fieldSurface(variant, isInvalid),
          !isInvalid && surfaceFocus,
          'relative flex h-9 items-center gap-2 ps-3 pe-3',
          isDisabled && 'status-disabled',
        )}
      >
        <span
          data-slot="date-segments"
          className="flex min-w-0 flex-1 items-center"
          onFocus={() => setFocusedInside(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusedInside(false);
          }}
        >
          {empty && !focusedInside ? (
            <span aria-hidden="true" className="pointer-events-none absolute text-field-placeholder">
              {placeholder}
            </span>
          ) : null}
          <span className={cn('flex items-center', empty && !focusedInside && 'opacity-0')}>
            <Segment
              label="Hour"
              value={parts.hour}
              min={1}
              max={12}
              placeholder="hh"
              digits={2}
              format={(v) => String(v)}
              onChange={(hour) => update({ hour })}
              isDisabled={isDisabled}
              describedBy={describedBy}
            />
            <span aria-hidden="true">:</span>
            <Segment
              label="Minute"
              value={parts.minute}
              min={0}
              max={59}
              placeholder="mm"
              digits={2}
              onChange={(minute) => update({ minute })}
              isDisabled={isDisabled}
              describedBy={describedBy}
            />
            <span aria-hidden="true" className="w-0.5" />
            <Segment
              label="AM/PM"
              value={parts.period}
              min={0}
              max={1}
              placeholder="--"
              digits={1}
              format={(v) => (v === 0 ? 'AM' : 'PM')}
              fromLetters={(t) => (t.startsWith('a') ? 0 : t.startsWith('p') ? 1 : null)}
              onChange={(period) => update({ period })}
              isDisabled={isDisabled}
              describedBy={describedBy}
            />
          </span>
        </span>
        <ClockIcon className="shrink-0 text-field-foreground" />
      </div>
      {name ? <input type="hidden" name={name} value={current ?? ''} /> : null}
    </FieldFrame>
  );
}

// Date picker -------------------------------------------------------------------------------------------------

export interface DatePickerProps extends FieldBaseProps {
  /** Date, "YYYY-MM-DD" (controlled). */
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (date: string | null) => void;
  /** Earliest date, for example today when scheduling. Earlier days are disabled in the Calendar. */
  minValue?: string | null;
  maxValue?: string | null;
  isDateUnavailable?: (date: string) => boolean;
  /** Today's date. Defaults to today on this device; set it for fixed screenshots and tests. */
  today?: string;
  /** First day of the week: 0 Sunday (Figma), 1 Monday. */
  weekStartsOn?: number;
  /** Figma pop-up footer: the time zone the date is in, for example “IST (UTC+5:30)”. */
  timeZoneLabel?: ReactNode;
  /** Figma “Today” shortcut in the pop-up footer. */
  showTodayButton?: boolean;
  /** Figma `state=open` on first render. */
  defaultOpen?: boolean;
}

/**
 * A date field with a Calendar in a pop-up (Figma Date Picker). Type the date, or press the calendar button
 * (or Alt+↓ in the field): focus moves to the selected day; picking a day or “Today” closes the pop-up and
 * returns focus; Esc closes it.
 */
export function DatePicker({
  label,
  description,
  errorMessage,
  placeholder = 'Pick a date',
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  isDateUnavailable,
  today = todayISO(),
  weekStartsOn = 0,
  timeZoneLabel,
  showTodayButton = true,
  defaultOpen = false,
  variant = 'primary',
  isRequired,
  isInvalid,
  isDisabled,
  name,
  locale = 'en-US',
  'aria-label': ariaLabel,
  className,
}: DatePickerProps) {
  const id = useId();
  const { current, parts, update, set } = useDateSegments(value, defaultValue, onChange);
  const [open, setOpen] = useState(defaultOpen);
  const groupRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Focus moves into the Calendar when a person opens it, not when it starts open.
  const [focusCalendar, setFocusCalendar] = useState(false);
  const openPopup = () => {
    setFocusCalendar(true);
    setOpen(true);
  };
  const describedBy = isInvalid && errorMessage ? `${id}-error` : description ? `${id}-desc` : undefined;

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  };
  useAnchorPosition(open, groupRef, panelRef, { placement: 'bottom', offset: 4, align: 'start' });
  useDismiss(open, [buttonRef, panelRef], (reason) => close(reason === 'escape'));

  const todayAllowed =
    !(minValue && compareDates(today, minValue) < 0) &&
    !(maxValue && compareDates(today, maxValue) > 0) &&
    !isDateUnavailable?.(today);

  return (
    <FieldFrame
      label={label}
      labelId={`${id}-label`}
      isRequired={isRequired}
      isInvalid={isInvalid}
      isDisabled={isDisabled}
      description={description}
      descriptionId={`${id}-desc`}
      errorMessage={errorMessage}
      errorId={`${id}-error`}
      className={className}
    >
      <div
        ref={groupRef}
        role="group"
        aria-labelledby={label ? `${id}-label` : undefined}
        aria-label={label ? undefined : ariaLabel}
        aria-invalid={isInvalid || undefined}
        className={cn(
          fieldSurface(variant, isInvalid),
          !isInvalid && surfaceFocus,
          'relative flex h-9 items-center gap-1 ps-3 pe-1',
          isDisabled && 'status-disabled',
        )}
      >
        <DateSegmentsView
          parts={parts}
          update={update}
          locale={locale}
          isDisabled={isDisabled}
          describedBy={describedBy}
          placeholder={placeholder}
          onAltDown={openPopup}
        />
        <IconButton
          ref={buttonRef}
          variant="ghost"
          size="sm"
          aria-label="Open calendar"
          aria-haspopup="dialog"
          aria-expanded={open}
          icon={<CalendarIcon />}
          isDisabled={isDisabled}
          onClick={() => (open ? close(false) : openPopup())}
        />
      </div>
      {name ? <input type="hidden" name={name} value={current ?? ''} /> : null}
      {open ? (
        <Portal>
          <div
            ref={panelRef}
            role="dialog"
            aria-label={`Choose ${typeof label === 'string' ? label.toLowerCase() : 'date'}`}
            onKeyDown={(e) => {
              if (e.key === 'Tab') containTab(e, panelRef.current);
            }}
            className={cn(
              panelBase,
              'flex flex-col gap-3 rounded-3xl bg-overlay p-3 shadow-overlay outline-none',
            )}
          >
            <Calendar
              value={current}
              onChange={(d) => {
                set(d);
                close();
              }}
              minValue={minValue}
              maxValue={maxValue}
              isDateUnavailable={isDateUnavailable}
              today={today}
              locale={locale}
              weekStartsOn={weekStartsOn}
              autoFocus={focusCalendar}
            />
            {showTodayButton || timeZoneLabel ? (
              <div className="flex items-center justify-between border-t border-separator pt-3">
                {showTodayButton ? (
                  <Button
                    variant="tertiary"
                    size="sm"
                    isDisabled={!todayAllowed}
                    onClick={() => {
                      set(today);
                      close();
                    }}
                  >
                    Today
                  </Button>
                ) : (
                  <span />
                )}
                {timeZoneLabel ? <span className="text-xs text-muted">{timeZoneLabel}</span> : null}
              </div>
            ) : null}
          </div>
        </Portal>
      ) : null}
    </FieldFrame>
  );
}
