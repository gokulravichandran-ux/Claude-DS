import {
  Children,
  type HTMLAttributes,
  type ReactNode,
  createContext,
  isValidElement,
  useContext,
  useState,
} from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '../../icons';
import { cn } from '../../utils/cn';
import { Checkbox } from '../Checkbox/Checkbox';

/*
 * The table is laid out with CSS grid (rows use subgrid) and ARIA table roles, so the Figma primary style
 * (header on a tinted frame, body in a rounded card with a shadow) can be drawn while screen readers still read a
 * table with column headers. Interactive pieces (selection checkboxes, sort buttons, row actions) are native
 * controls in the tab order.
 */

export type TableVariant = 'primary' | 'secondary';
export type SortDirection = 'ascending' | 'descending';
export interface SortDescriptor {
  column: string;
  direction: SortDirection;
}

interface TableContextValue {
  variant: TableVariant;
  selectable: boolean;
  selected: Set<string>;
  toggleRow: (key: string) => void;
  toggleAll: () => void;
  allState: 'none' | 'some' | 'all';
  sortDescriptor?: SortDescriptor;
  onSortChange?: (d: SortDescriptor) => void;
  columnCount: number;
}
const TableContext = createContext<TableContextValue | null>(null);
function useTable(component: string) {
  const ctx = useContext(TableContext);
  if (!ctx) throw new Error(`<${component}> must be inside <Table>.`);
  return ctx;
}

const RowContext = createContext<{ index: number; last: boolean } | null>(null);

/* ---------- reading the structure from children ---------- */

interface ColumnInfo {
  width?: string;
}

function findChildren<P>(node: ReactNode, type: unknown): React.ReactElement<P>[] {
  const out: React.ReactElement<P>[] = [];
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{ children?: ReactNode }>(child)) continue;
    if (child.type === type) out.push(child as React.ReactElement<P>);
    else out.push(...findChildren<P>(child.props.children, type));
  }
  return out;
}

/* ---------- Table ---------- */

export interface TableProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Names the table. Required unless `aria-labelledby` is set. */
  'aria-label'?: string;
  /** Figma `variant`: `primary` (tinted frame, body card) or `secondary` (no frame, rows with separators). */
  variant?: TableVariant;
  /** `multiple` adds a checkbox column (Figma `type=checkbox`) with select-all in the header. */
  selectionMode?: 'none' | 'multiple';
  /** Controlled selected row ids. */
  selectedKeys?: Iterable<string>;
  defaultSelectedKeys?: Iterable<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  /** Which column is sorted, and how. The data itself is sorted by you. */
  sortDescriptor?: SortDescriptor;
  onSortChange?: (descriptor: SortDescriptor) => void;
  /** Figma footer (shown when `showFooter`): e.g. "1 of 4 selected · Page 1 of 6" and pagination buttons. */
  footer?: ReactNode;
  /** A TableHeader and a TableBody. */
  children: ReactNode;
}

/** Displays rows of structured data, with optional row selection and sortable columns. */
export function Table({
  variant = 'primary',
  selectionMode = 'none',
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  sortDescriptor,
  onSortChange,
  footer,
  className,
  children,
  ...rest
}: TableProps) {
  const [inner, setInner] = useState(() => new Set(defaultSelectedKeys ?? []));
  const selected = selectedKeys ? new Set(selectedKeys) : inner;
  const selectable = selectionMode === 'multiple';

  const columns = findChildren<TableColumnProps>(children, TableColumn).map<ColumnInfo>((c) => ({
    width: c.props.width,
  }));
  const rowKeys = findChildren<TableRowProps>(children, TableRow)
    .filter((r) => !r.props.isDisabled)
    .map((r) => r.props.id);

  const commit = (next: Set<string>) => {
    if (!selectedKeys) setInner(next);
    onSelectionChange?.(next);
  };
  const toggleRow = (key: string) => {
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    commit(next);
  };
  const count = rowKeys.filter((k) => selected.has(k)).length;
  const allState = count === 0 ? 'none' : count === rowKeys.length ? 'all' : 'some';
  const toggleAll = () => commit(allState === 'all' ? new Set() : new Set(rowKeys));

  const template = [selectable ? 'auto' : null, ...columns.map((c) => c.width ?? 'minmax(0, 1fr)')]
    .filter(Boolean)
    .join(' ');

  return (
    <TableContext.Provider
      value={{
        variant,
        selectable,
        selected,
        toggleRow,
        toggleAll,
        allState,
        sortDescriptor,
        onSortChange,
        columnCount: columns.length + (selectable ? 1 : 0),
      }}
    >
      <div
        className={cn(
          'flex flex-col overflow-x-auto',
          variant === 'primary' && 'rounded-(--table-radius) bg-surface-secondary px-1 pb-1',
          className,
        )}
      >
        <div role="table" className="grid min-w-fit" style={{ gridTemplateColumns: template }} {...rest}>
          {children}
        </div>
        {footer ? (
          <div className="flex items-center justify-between gap-4 ps-4 pe-2 pt-2 pb-1 text-sm text-muted">
            {footer}
          </div>
        ) : null}
      </div>
    </TableContext.Provider>
  );
}

/* ---------- Header ---------- */

export interface TableHeaderProps {
  /** TableColumn elements. */
  children: ReactNode;
}

/** The header row. */
export function TableHeader({ children }: TableHeaderProps) {
  const { variant, selectable, toggleAll, allState } = useTable('TableHeader');
  return (
    <div role="rowgroup" className="col-span-full grid grid-cols-subgrid">
      <div
        role="row"
        className={cn(
          'col-span-full grid grid-cols-subgrid',
          variant === 'secondary' &&
            '[&>*]:bg-surface-secondary [&>*:first-child]:rounded-s-lg [&>*:last-child]:rounded-e-lg',
        )}
      >
        {selectable ? (
          <div role="columnheader" className="flex items-center px-4 py-2.5">
            <Checkbox
              aria-label="Select all rows"
              checked={allState === 'all'}
              isIndeterminate={allState === 'some'}
              onChange={toggleAll}
            />
          </div>
        ) : null}
        {children}
      </div>
    </div>
  );
}

export interface TableColumnProps {
  /** Key for sorting. */
  id: string;
  /** Figma `label`. Leave empty for an actions column. */
  children?: ReactNode;
  /** Text for screen readers when the visible label is empty (e.g. "Actions"). */
  'aria-label'?: string;
  /** CSS grid track, e.g. "220px" or "2fr". Default: an equal share. */
  width?: string;
  /** The column header becomes a sort button. */
  allowsSorting?: boolean;
  /** Figma `showDivider`: the 16px line at the end of the header cell. */
  showDivider?: boolean;
  /** Align the column's header to the end (for numbers and actions). */
  align?: 'start' | 'end';
}

/** A column heading (Figma "Table Column Header"). */
export function TableColumn({
  id,
  children,
  'aria-label': ariaLabel,
  allowsSorting = false,
  showDivider = true,
  align = 'start',
}: TableColumnProps) {
  const { sortDescriptor, onSortChange } = useTable('TableColumn');
  const sorted = sortDescriptor?.column === id ? sortDescriptor.direction : undefined;
  const label = (
    <span className={cn('text-xs font-medium', sorted ? 'text-foreground' : 'text-muted')}>{children}</span>
  );
  const indicator = sorted ? (
    sorted === 'ascending' ? (
      <ChevronUpIcon size={12} aria-hidden="true" className="text-foreground" />
    ) : (
      <ChevronDownIcon size={12} aria-hidden="true" className="text-foreground" />
    )
  ) : null;
  return (
    <div
      role="columnheader"
      aria-sort={allowsSorting ? (sorted ?? 'none') : undefined}
      className={cn('flex min-w-0 items-center gap-4 px-4 py-2.5', align === 'end' && 'justify-end')}
    >
      {allowsSorting ? (
        <button
          type="button"
          onClick={() =>
            onSortChange?.({ column: id, direction: sorted === 'ascending' ? 'descending' : 'ascending' })
          }
          className="-mx-1 flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md px-1 text-start outline-none focus-visible:focus-ring"
        >
          {label}
          {indicator}
        </button>
      ) : (
        <span className="flex min-w-0 flex-1 items-center">{label}</span>
      )}
      {ariaLabel && !children ? <span className="sr-only">{ariaLabel}</span> : null}
      {showDivider ? <span aria-hidden="true" className="h-4 w-px shrink-0 bg-separator" /> : null}
    </div>
  );
}

/* ---------- Body ---------- */

export interface TableBodyProps {
  /** TableRow elements. */
  children?: ReactNode;
  /** Shown across the table when there are no rows (e.g. an EmptyState). */
  emptyState?: ReactNode;
}

/** The rows of the table. */
export function TableBody({ children, emptyState }: TableBodyProps) {
  const { variant } = useTable('TableBody');
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <div
      role="rowgroup"
      className={cn(
        'col-span-full grid grid-cols-subgrid',
        variant === 'primary' && 'overflow-hidden rounded-2xl bg-surface shadow-surface',
      )}
    >
      {rows.length === 0 && emptyState ? (
        <div role="row" className="col-span-full grid grid-cols-subgrid">
          <div role="cell" className="col-span-full px-4 py-6">
            {emptyState}
          </div>
        </div>
      ) : (
        rows.map((row, i) => (
          <RowContext.Provider key={row.key ?? i} value={{ index: i, last: i === rows.length - 1 }}>
            {row}
          </RowContext.Provider>
        ))
      )}
    </div>
  );
}

export interface TableRowProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id'> {
  /** Row key for selection. */
  id: string;
  /** Text naming the row for its selection checkbox ("Select Jane Cooper"). */
  textValue?: string;
  isDisabled?: boolean;
  /** TableCell elements. */
  children: ReactNode;
}

/** One row. Hover tints it (surface-hover); selected rows use accent-soft. */
export function TableRow({
  id,
  textValue,
  isDisabled,
  className,
  children,
  onClick,
  ...rest
}: TableRowProps) {
  const { variant, selectable, selected, toggleRow } = useTable('TableRow');
  const row = useContext(RowContext);
  const isSelected = selected.has(id);
  const separator = variant === 'secondary' || !row?.last;
  return (
    <div
      role="row"
      data-selected={isSelected || undefined}
      onClick={(e) => {
        onClick?.(e);
        // A press anywhere on a selectable row (outside its controls) toggles it.
        if (!selectable || isDisabled || e.defaultPrevented) return;
        if ((e.target as HTMLElement).closest('button, a, input, label, [role=button]')) return;
        toggleRow(id);
      }}
      className={cn(
        'col-span-full grid grid-cols-subgrid',
        variant === 'primary' ? 'bg-surface hover:bg-surface-hover' : 'hover:bg-surface-hover',
        // accent-soft is translucent: layer it over the row's surface.
        isSelected && 'bg-linear-to-r from-accent-soft to-accent-soft',
        separator && '[&>*]:border-b [&>*]:border-separator',
        isDisabled && 'status-disabled',
        className,
      )}
      {...rest}
    >
      {selectable ? (
        <div role="cell" className="flex items-center px-4 py-3">
          <Checkbox
            aria-label={`Select ${textValue ?? 'row'}`}
            checked={isSelected}
            isDisabled={isDisabled}
            onChange={() => toggleRow(id)}
          />
        </div>
      ) : null}
      {children}
    </div>
  );
}

export interface TableCellProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Figma `type`: `text` (foreground), `muted`, or `actions` (aligned to the end, e.g. a ghost IconButton).
   * For `user` and `chip`, put an Avatar with the name, or a Chip, inside a `text` cell.
   */
  type?: 'text' | 'muted' | 'actions';
}

/** A body cell (Figma "Table Cell"): 16 × 12 px padding, text-sm, 56px tall with a 32px avatar. */
export function TableCell({ type = 'text', className, children, ...rest }: TableCellProps) {
  return (
    <div
      role="cell"
      className={cn(
        'flex min-h-14 min-w-0 items-center gap-3 px-4 py-3 text-sm',
        type === 'muted' ? 'text-muted' : 'text-foreground',
        type === 'actions' && 'justify-end pe-3',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
