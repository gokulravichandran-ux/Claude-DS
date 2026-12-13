# @gokulravichandran-ux/claude-ds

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
