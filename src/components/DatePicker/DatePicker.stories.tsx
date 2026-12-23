import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { DateField, DatePicker, TimeField } from './DatePicker';

const page = () => within(document.body);
const today = '2026-12-23';
// The pop-up renders outside the story root; the selected day is solid accent (known contrast issue).
const overlay = { a11y: { context: 'body', ...knownContrastIssue.a11y } };

const meta = preview.meta({
  title: 'Components/DatePicker',
  component: DatePicker,
  args: {
    label: 'Publish date',
    description: 'Times are in IST (UTC+5:30).',
    today,
    timeZoneLabel: 'IST (UTC+5:30)',
    onChange: fn(),
  },
  // Figma field width: 256.
  decorators: [(Story) => <div className="w-64">{Story()}</div>],
});

/** Figma `state=default, content=placeholder`. */
export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Publish date' })).toBeInTheDocument();
    await expect(canvas.getByText('Pick a date')).toBeInTheDocument();
  },
});

/** Figma `content=value`: “Thu, 24 Dec 2026”. */
export const WithValue = meta.story({
  args: { defaultValue: '2026-12-24' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('spinbutton', { name: 'Day' })).toHaveAttribute('aria-valuenow', '24');
    await expect(canvas.getByRole('spinbutton', { name: 'Month' })).toHaveTextContent('Dec');
    await expect(canvas.getByRole('spinbutton', { name: 'Year' })).toHaveTextContent('2026');
    await expect(canvas.getByText('Thu,')).toBeInTheDocument();
  },
});

export const Secondary = meta.story({
  args: { variant: 'secondary', defaultValue: '2026-12-24' },
  decorators: [(Story) => <div className="rounded-3xl bg-surface p-6">{Story()}</div>],
});

/** Figma `state=invalid`: the error replaces the description. */
export const Invalid = meta.story({
  args: { isInvalid: true, defaultValue: '2026-12-20', errorMessage: 'Pick today or a later date.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Publish date' })).toHaveAttribute('aria-invalid', 'true');
    await expect(canvas.getByText('Pick today or a later date.')).toBeInTheDocument();
    await expect(canvas.queryByText('Times are in IST (UTC+5:30).')).toBeNull();
  },
});

export const Disabled = meta.story({
  args: { isDisabled: true, defaultValue: '2026-12-24' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: 'Open calendar' })).toBeDisabled();
  },
});

/** Figma `state=open`: the Calendar with the “Today” shortcut and the time zone. Past dates are disabled. */
export const Open = meta.story({
  tags: ['overlay'],
  parameters: overlay,
  args: { defaultOpen: true, defaultValue: '2026-12-24', minValue: today },
  decorators: [(Story) => <div className="min-h-[26rem]">{Story()}</div>],
  play: async () => {
    const dialog = await page().findByRole('dialog', { name: 'Choose publish date' });
    await expect(within(dialog).getByRole('button', { name: 'Today' })).toBeEnabled();
    await expect(within(dialog).getByText('IST (UTC+5:30)')).toBeInTheDocument();
  },
});

/** Type the date in parts: digits move on when a part is complete; month letters work; Up/Down step. */
export const TypingTheDate = meta.story({
  tags: ['!visual'],
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    const day = canvas.getByRole('spinbutton', { name: 'Day' });
    await expect(day).toHaveFocus();
    await userEvent.keyboard('24');
    await expect(canvas.getByRole('spinbutton', { name: 'Month' })).toHaveFocus();
    await userEvent.keyboard('d');
    await expect(canvas.getByRole('spinbutton', { name: 'Month' })).toHaveTextContent('Dec');
    await userEvent.keyboard('{ArrowRight}2026');
    await expect(args.onChange).toHaveBeenLastCalledWith('2026-12-24');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowUp}');
    await expect(args.onChange).toHaveBeenLastCalledWith('2026-12-25');
    await userEvent.keyboard('{Backspace}');
    await expect(args.onChange).toHaveBeenLastCalledWith(null);
  },
});

/** Alt+↓ opens the Calendar on the selected day; arrows move; Enter picks, closes and returns focus. */
export const PickFromCalendar = meta.story({
  tags: ['!visual'],
  parameters: overlay,
  args: { defaultValue: '2026-12-24', minValue: today },
  play: async ({ canvas, args }) => {
    await userEvent.tab();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    const dialog = await page().findByRole('dialog', { name: 'Choose publish date' });
    await waitFor(() =>
      expect(within(dialog).getByRole('button', { name: 'Thursday, December 24, 2026' })).toHaveFocus(),
    );
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await expect(args.onChange).toHaveBeenLastCalledWith('2026-12-31');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(canvas.getByRole('button', { name: 'Open calendar' })).toHaveFocus();
    await expect(canvas.getByRole('spinbutton', { name: 'Day' })).toHaveAttribute('aria-valuenow', '31');
  },
});

/** The calendar button opens the pop-up; “Today” picks today; Esc closes and returns focus to the button. */
export const TodayAndEscape = meta.story({
  tags: ['!visual'],
  parameters: overlay,
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole('button', { name: 'Open calendar' });
    await userEvent.click(button);
    const dialog = await page().findByRole('dialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Today' }));
    await expect(args.onChange).toHaveBeenLastCalledWith(today);
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await userEvent.click(button);
    await page().findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(page().queryByRole('dialog')).toBeNull());
    await expect(button).toHaveFocus();
  },
});

/** Figma Date Field on its own (no pop-up). */
export const DateFieldOnly = meta.story({
  render: () => <DateField label="Start date" defaultValue="2026-12-24" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Start date' })).toBeInTheDocument();
  },
});

/** Figma Date Field with `icon=clock`: “6:30 PM”, value “18:30”. */
export const Time = meta.story({
  render: () => (
    <div className="flex w-[33rem] gap-4">
      <TimeField label="Time" defaultValue="18:30" description="Best time for your audience." />
      <TimeField label="Empty time" />
    </div>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'Time' });
    await expect(within(group).getByRole('spinbutton', { name: 'Hour' })).toHaveAttribute(
      'aria-valuenow',
      '6',
    );
    await expect(within(group).getByRole('spinbutton', { name: 'AM/PM' })).toHaveTextContent('PM');
    await expect(canvas.getByText('Pick a time')).toBeInTheDocument();
  },
});

/** Type a time: hour, minute, then A or P. */
export const TypingTheTime = meta.story({
  tags: ['!visual'],
  render: (args) => <TimeField label="Time" onChange={args.onChange as (t: string | null) => void} />,
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('spinbutton', { name: 'Hour' }));
    await userEvent.keyboard('630p');
    await expect(args.onChange).toHaveBeenLastCalledWith('18:30');
    await expect(canvas.getByRole('spinbutton', { name: 'AM/PM' })).toHaveFocus();
  },
});
