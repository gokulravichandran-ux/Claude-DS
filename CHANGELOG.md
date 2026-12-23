# @gokulravichandran-ux/claude-ds

## 0.3.1

### Patch Changes

- 53e0117: Match Figma sizes:
  
  - `IconButton` (and `Button isIconOnly`) is square again: 32, 36 and 40px wide. It was 8 to 12px too wide.
  - `NavSectionLabel` is 24px high and the workspace switcher has 14px below it, so `Sidebar` items line up with Figma.

## 0.3.0

### Minor Changes

- 5e6b335: New components from Figma:
  
  - `Dropzone`: add files by dragging, browsing or pasting. Sizes `md` and `sm`; default, drag-over and error states; `accept`, `maxSize`, `maxFiles` checks with `onDrop` and `onReject`.
  - `MediaThumbnail`: one added photo or video. Image and video (duration pill); default, hover, uploading (progress bar) and error states; remove with a button or Delete, reorder with Alt+arrows.
  
  New helpers in `utils/files`: `validateFiles`, `matchesAccept`, `formatBytes`, `formatDuration`.
- da04e62: New component from Figma: `PostPreview`, showing how a post will look on Instagram, LinkedIn or X (order of caption and media, crop, “… more” truncation, and X's over-limit warning). Also exports `truncateCaption`.

## 0.2.0

### Minor Changes

- 0933951: Sync the Create Post additions from Figma:
  
  - 7 icons: face-smile, hashtag, at, comment, paper-plane, bookmark, thumbs-up.
  - Avatar `badge` and `badgeLabel` (Figma `showBadge` / `badgeIcon`).
  - Select `selectionMode="multiple"` with `selectedKeys`, `defaultSelectedKeys` and `onSelectedKeysChange`; ListBoxItem `avatar` and `endChip` (Figma `showAvatar` / `showEndChip`); new always-visible `ListBox`.
  - Modal `size="full"` with `showHeader`, `status`, `headerActions` and `footerMeta`; new `ModalHeader` and `ModalFooter` parts.
- 68dd98d: New components from Figma:
  
  - `Calendar`: month grid with the Figma day states (default, today, selected, disabled, outside-month), `minValue` / `maxValue` / `isDateUnavailable`, and the full grid keyboard (arrows, Page Up/Down, Home/End, Enter).
  - `DateField` and `TimeField`: dates and times typed in parts (spin buttons), showing “Thu, 24 Dec 2026” and “6:30 PM”.
  - `DatePicker`: `DateField` with a Calendar pop-up, a “Today” shortcut and an optional time zone label.
  
  Dates are `"YYYY-MM-DD"` strings and times `"HH:mm"`; no date library is needed.

## 0.1.0

### Minor Changes

- 439fada: Add Button (with IconButton), ButtonGroup, Spinner, Link, Chip, Badge (with BadgeAnchor) and Separator, built from the Figma components.
- 951b946: Add Avatar, AvatarGroup, Skeleton (with SkeletonCard), Card (with header, title, description, content and footer), Alert, EmptyState and StatCard.
- f34e92f: Add TextField (with multiline), Input (with prefix/suffix, the Figma Input Group), Textarea, SearchField, and the Label, Description and FieldError primitives.
- 5e4545c: Add Checkbox (with indeterminate), RadioGroup and Radio, Switch, and Tag with TagGroup (single, multiple and removable).
- 3c3e32c: Add Modal, Toast (with `toast()` and ToastProvider), Tabs (TabList, Tab, TabPanel) and Breadcrumbs (BreadcrumbsItem).
- 03f6ed8: Add Tooltip, Popover, Dropdown (DropdownMenu, MenuItem, MenuSection, MenuSeparator) and Select (ListBoxItem), with
  shared positioning (flip, arrow), dismissal and keyboard navigation written from scratch.
- a5633d5: Add charts: BarChart (ChartBar), DonutChart, ChartLegend (ChartLegendItem) and ChartCard. Fix: a Select with only
  `aria-label` now includes its shown value in its accessible name (WCAG 2.5.3).
- c832aeb: Add Table (TableHeader, TableColumn, TableBody, TableRow, TableCell) with row selection and sorting, and Sidebar
  (NavItem, NavSection, NavSectionLabel, WorkspaceSwitcher).
- 83d7a20: First release on GitHub Packages. Package fixes: the type files no longer import the stylesheet and now resolve
  under every TypeScript module mode (including `nodenext`); credits (`NOTICE.md`) ship with the package; story
  sample data is no longer included.
