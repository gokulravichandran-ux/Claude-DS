---
'@gokulravichandran-ux/claude-ds': minor
---

New components from Figma:

- `Calendar`: month grid with the Figma day states (default, today, selected, disabled, outside-month), `minValue` / `maxValue` / `isDateUnavailable`, and the full grid keyboard (arrows, Page Up/Down, Home/End, Enter).
- `DateField` and `TimeField`: dates and times typed in parts (spin buttons), showing “Thu, 24 Dec 2026” and “6:30 PM”.
- `DatePicker`: `DateField` with a Calendar pop-up, a “Today” shortcut and an optional time zone label.

Dates are `"YYYY-MM-DD"` strings and times `"HH:mm"`; no date library is needed.
