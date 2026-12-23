import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  clampDate,
  dayOfWeek,
  daysInMonth,
  endOfWeek,
  formatFullDate,
  formatMonth,
  from12Hour,
  monthGrid,
  monthNames,
  parseISODate,
  parseTime,
  startOfWeek,
  to12Hour,
  todayISO,
  weekdayNames,
} from './date';

describe('dates', () => {
  it('parses only real dates', () => {
    expect(parseISODate('2026-12-24')).toEqual({ year: 2026, month: 12, day: 24 });
    expect(parseISODate('2026-02-29')).toBeNull();
    expect(parseISODate('2028-02-29')).toEqual({ year: 2028, month: 2, day: 29 });
    expect(parseISODate('24/12/2026')).toBeNull();
    expect(parseISODate(null)).toBeNull();
  });

  it('counts days in a month, leap years included', () => {
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2026, 12)).toBe(31);
  });

  it('adds days and months across boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-12-24', 1)).toBe('2027-01-24');
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
    expect(addMonths('2026-12-24', -12)).toBe('2025-12-24');
  });

  it('knows weekdays and week bounds', () => {
    expect(dayOfWeek('2026-12-24')).toBe(4); // Thursday
    expect(startOfWeek('2026-12-24')).toBe('2026-12-20');
    expect(endOfWeek('2026-12-24')).toBe('2026-12-26');
    expect(startOfWeek('2026-12-24', 1)).toBe('2026-12-21');
  });

  it('clamps to min and max', () => {
    expect(clampDate('2026-12-01', '2026-12-23')).toBe('2026-12-23');
    expect(clampDate('2027-02-01', null, '2027-01-31')).toBe('2027-01-31');
    expect(clampDate('2026-12-24', '2026-12-23', '2027-01-31')).toBe('2026-12-24');
  });

  it('builds the month grid of December 2026 (Sunday start)', () => {
    const grid = monthGrid('2026-12-24');
    expect(grid).toHaveLength(5);
    expect(grid[0]![0]).toEqual({ date: '2026-11-29', inMonth: false });
    expect(grid[0]![2]).toEqual({ date: '2026-12-01', inMonth: true });
    expect(grid[4]![6]).toEqual({ date: '2027-01-02', inMonth: false });
    expect(grid.flat().filter((d) => d.inMonth)).toHaveLength(31);
  });

  it('builds a six-week month', () => {
    expect(monthGrid('2026-08-10')).toHaveLength(6);
  });

  it('formats names', () => {
    expect(formatMonth('2026-12-24')).toBe('December 2026');
    expect(formatFullDate('2026-12-24')).toBe('Thursday, December 24, 2026');
    expect(weekdayNames()[0]).toBe('Sun');
    expect(monthNames()[11]).toBe('Dec');
  });

  it('gives today as an ISO date', () => {
    expect(todayISO(new Date(2026, 11, 23, 23, 59))).toBe('2026-12-23');
  });
});

describe('times', () => {
  it('parses and converts 12 h', () => {
    expect(parseTime('18:30')).toEqual({ hour: 18, minute: 30 });
    expect(parseTime('24:00')).toBeNull();
    expect(to12Hour(0)).toEqual({ hour12: 12, period: 'AM' });
    expect(to12Hour(18)).toEqual({ hour12: 6, period: 'PM' });
    expect(from12Hour(12, 'AM')).toBe(0);
    expect(from12Hour(6, 'PM')).toBe(18);
    expect(from12Hour(12, 'PM')).toBe(12);
  });
});
