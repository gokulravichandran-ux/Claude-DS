// Calendar dates as ISO strings ("2026-12-24") and times as "HH:mm" (24 h). No time zones: a date is a day on
// the wall calendar, not an instant. All maths runs in UTC so daylight-saving changes never shift a day.

export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number;
}

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function toISODate({ year, month, day }: DateParts): string {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

/** Parses "YYYY-MM-DD"; returns null for anything that is not a real date. */
export function parseISODate(value: string | null | undefined): DateParts | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

function toUTC(iso: string): Date {
  const p = parseISODate(iso);
  if (!p) throw new Error(`Invalid date "${iso}"`);
  return new Date(Date.UTC(p.year, p.month - 1, p.day));
}

function fromUTC(d: Date): string {
  return toISODate({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() });
}

export function addDays(iso: string, days: number): string {
  const d = toUTC(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return fromUTC(d);
}

/** Adds months, keeping the day where possible (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(iso: string, months: number): string {
  const p = parseISODate(iso)!;
  const total = p.year * 12 + (p.month - 1) + months;
  const year = Math.floor(total / 12);
  const month = (total % 12) + 1;
  return toISODate({ year, month, day: Math.min(p.day, daysInMonth(year, month)) });
}

/** 0 = Sunday … 6 = Saturday. */
export function dayOfWeek(iso: string): number {
  return toUTC(iso).getUTCDay();
}

export function startOfWeek(iso: string, weekStartsOn = 0): string {
  return addDays(iso, -((dayOfWeek(iso) - weekStartsOn + 7) % 7));
}

export function endOfWeek(iso: string, weekStartsOn = 0): string {
  return addDays(startOfWeek(iso, weekStartsOn), 6);
}

/** ISO strings compare correctly as text. */
export function compareDates(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function isSameMonth(a: string, b: string): boolean {
  return a.slice(0, 7) === b.slice(0, 7);
}

export function clampDate(iso: string, min?: string | null, max?: string | null): string {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}

export interface GridDay {
  date: string;
  inMonth: boolean;
}

/** Weeks of the month that contains `iso`, padded with days of the months around it. */
export function monthGrid(iso: string, weekStartsOn = 0): GridDay[][] {
  const p = parseISODate(iso)!;
  const first = toISODate({ year: p.year, month: p.month, day: 1 });
  const last = toISODate({ year: p.year, month: p.month, day: daysInMonth(p.year, p.month) });
  const weeks: GridDay[][] = [];
  for (let start = startOfWeek(first, weekStartsOn); start <= last; start = addDays(start, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, i) => {
        const date = addDays(start, i);
        return { date, inMonth: isSameMonth(date, first) };
      }),
    );
  }
  return weeks;
}

/** Today on this device, as an ISO date. */
export function todayISO(now = new Date()): string {
  return toISODate({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
}

function fmt(iso: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(toUTC(iso));
}

/** “December 2026”. */
export function formatMonth(iso: string, locale = 'en-US'): string {
  return fmt(iso, locale, { month: 'long', year: 'numeric' });
}

/** “Thursday, December 24, 2026” (locale order): the accessible name of a day. */
export function formatFullDate(iso: string, locale = 'en-US'): string {
  return fmt(iso, locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/** Short weekday and month names for a locale, Sunday and January first. */
export function weekdayNames(locale = 'en-US', width: 'short' | 'long' = 'short'): string[] {
  // 2023-01-01 is a Sunday.
  return Array.from({ length: 7 }, (_, i) => fmt(addDays('2023-01-01', i), locale, { weekday: width }));
}

export function monthNames(locale = 'en-US', width: 'short' | 'long' = 'short'): string[] {
  return Array.from({ length: 12 }, (_, i) =>
    fmt(toISODate({ year: 2023, month: i + 1, day: 1 }), locale, { month: width }),
  );
}

// Times -------------------------------------------------------------------------------------------------------

export interface TimeParts {
  hour: number; // 0-23
  minute: number;
}

export function parseTime(value: string | null | undefined): TimeParts | null {
  const m = /^(\d{2}):(\d{2})$/.exec(value ?? '');
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return hour < 24 && minute < 60 ? { hour, minute } : null;
}

export function toTime({ hour, minute }: TimeParts): string {
  return `${pad(hour)}:${pad(minute)}`;
}

/** 24 h hour to 12 h parts: 0 → 12 AM, 13 → 1 PM. */
export function to12Hour(hour: number): { hour12: number; period: 'AM' | 'PM' } {
  return { hour12: hour % 12 === 0 ? 12 : hour % 12, period: hour < 12 ? 'AM' : 'PM' };
}

export function from12Hour(hour12: number, period: 'AM' | 'PM'): number {
  return (hour12 % 12) + (period === 'PM' ? 12 : 0);
}
