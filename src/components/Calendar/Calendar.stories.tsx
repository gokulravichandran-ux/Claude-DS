import { expect, fn, userEvent, waitFor } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Calendar } from './Calendar';

// Fixed “today” so screenshots and tests do not change with the date.
const today = '2026-12-23';

const meta = preview.meta({
  title: 'Components/Calendar',
  component: Calendar,
  // The selected day is white on solid accent (known contrast issue, fixed in the token step).
  parameters: knownContrastIssue,
  args: { today, defaultValue: '2026-12-24', onChange: fn() },
});

/** Figma Calendar: December 2026, today the 23rd (accent text and dot), the 24th selected. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
    const selected = canvas.getByRole('button', { name: 'Thursday, December 24, 2026' });
    await expect(selected.closest('[role=gridcell]')).toHaveAttribute('aria-selected', 'true');
    await expect(selected).toHaveAttribute('tabindex', '0');
    await expect(canvas.getByRole('button', { name: 'Wednesday, December 23, 2026, today' })).toHaveAttribute(
      'aria-current',
      'date',
    );
  },
});

/** Scheduling: dates before today are disabled (dimmed and struck through) and cannot be picked. */
export const Scheduling = meta.story({
  args: { minValue: today },
  play: async ({ canvas, args }) => {
    const past = canvas.getByRole('button', { name: 'Monday, December 21, 2026' });
    await expect(past).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(past);
    await expect(args.onChange).not.toHaveBeenCalled();
    await expect(canvas.getByRole('button', { name: 'Previous month' })).toBeDisabled();
  },
});

/** Figma Calendar Day states side by side: default, today, selected, disabled and outside-month days. */
export const DayStates = meta.story({
  args: { minValue: '2026-12-10', defaultValue: '2026-12-24' },
});

export const MondayStart = meta.story({
  args: { weekStartsOn: 1 },
  play: async ({ canvas }) => {
    const headers = canvas.getAllByRole('columnheader');
    await expect(headers[0]).toHaveAccessibleName('Monday');
  },
});

/** Arrows move by day and week, Page Down by month, Home/End to the week edges, Enter selects. */
export const Keyboard = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    const day = (name: string) => canvas.getByRole('button', { name });
    await expect(day('Thursday, December 24, 2026')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(day('Friday, December 25, 2026')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(day('Friday, January 1, 2027')).toHaveFocus();
    await expect(canvas.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument();
    await userEvent.keyboard('{Home}');
    await expect(day('Sunday, December 27, 2026')).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(day('Saturday, January 2, 2027')).toHaveFocus();
    await userEvent.keyboard('{PageUp}');
    await waitFor(() => expect(day('Wednesday, December 2, 2026')).toHaveFocus());
    await userEvent.keyboard('{Enter}');
    await expect(args.onChange).toHaveBeenCalledWith('2026-12-02');
    await expect(day('Wednesday, December 2, 2026').closest('[role=gridcell]')).toHaveAttribute(
      'aria-selected',
      'true',
    );
  },
});

/** The month buttons change the month shown without moving focus. */
export const MonthButtons = meta.story({
  tags: ['!visual'],
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Next month' }));
    await expect(canvas.getByRole('heading', { name: 'January 2027' })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Previous month' }));
    await expect(canvas.getByRole('heading', { name: 'November 2026' })).toBeInTheDocument();
  },
});
