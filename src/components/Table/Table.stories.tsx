import { useState } from 'react';
import { expect, fn, userEvent, within } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { ChevronLeftIcon, ChevronRightIcon, EllipsisVerticalIcon } from '../../icons';
import { Avatar } from '../Avatar/Avatar';
import { IconButton } from '../Button/Button';
import { Chip } from '../Chip/Chip';
import { EmptyState } from '../EmptyState/EmptyState';
import {
  type SortDescriptor,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  type TableVariant,
} from './Table';

type Status = 'Active' | 'Invited' | 'Suspended';
const people: { id: string; name: string; email: string; role: string; status: Status }[] = [
  { id: 'jane', name: 'Jane Cooper', email: 'jane@acme.com', role: 'Admin', status: 'Active' },
  { id: 'wade', name: 'Wade Warren', email: 'wade@acme.com', role: 'Editor', status: 'Active' },
  { id: 'esther', name: 'Esther Howard', email: 'esther@acme.com', role: 'Viewer', status: 'Invited' },
  {
    id: 'cameron',
    name: 'Cameron Williamson',
    email: 'cameron@acme.com',
    role: 'Editor',
    status: 'Suspended',
  },
];
const statusColor = { Active: 'success', Invited: 'warning', Suspended: 'danger' } as const;

function Members({
  variant = 'primary',
  initialSelection = ['wade'],
  onSelectionChange,
  onSortChange,
}: {
  variant?: TableVariant;
  initialSelection?: string[];
  onSelectionChange?: (keys: Set<string>) => void;
  onSortChange?: (d: SortDescriptor) => void;
}) {
  const [selected, setSelected] = useState(new Set(initialSelection));
  const [sort, setSort] = useState<SortDescriptor>({ column: 'name', direction: 'ascending' });
  const rows = [...people].sort((a, b) => {
    const key = sort.column as 'name' | 'email' | 'role';
    const order = a[key].localeCompare(b[key]);
    return sort.direction === 'ascending' ? order : -order;
  });
  return (
    <Table
      aria-label="Team members"
      variant={variant}
      selectionMode="multiple"
      selectedKeys={selected}
      onSelectionChange={(keys) => {
        setSelected(keys);
        onSelectionChange?.(keys);
      }}
      sortDescriptor={sort}
      onSortChange={(d) => {
        setSort(d);
        onSortChange?.(d);
      }}
      footer={
        <>
          <span>
            {selected.size} of {people.length} selected · Page 1 of 6
          </span>
          <span className="flex gap-1">
            <IconButton aria-label="Previous page" variant="ghost" size="sm" icon={<ChevronLeftIcon />} />
            <IconButton aria-label="Next page" variant="ghost" size="sm" icon={<ChevronRightIcon />} />
          </span>
        </>
      }
    >
      <TableHeader>
        <TableColumn id="name" width="220px" allowsSorting>
          Name
        </TableColumn>
        <TableColumn id="email" width="minmax(200px, 1fr)" allowsSorting>
          Email
        </TableColumn>
        <TableColumn id="role" width="140px" allowsSorting>
          Role
        </TableColumn>
        <TableColumn id="status" width="140px" showDivider={false}>
          Status
        </TableColumn>
        <TableColumn id="actions" width="64px" aria-label="Actions" showDivider={false} />
      </TableHeader>
      <TableBody>
        {rows.map((p) => (
          <TableRow key={p.id} id={p.id} textValue={p.name}>
            <TableCell className="font-medium">
              <Avatar name={p.name} variant="soft" color="accent" size="sm" />
              {p.name}
            </TableCell>
            <TableCell type="muted">{p.email}</TableCell>
            <TableCell>{p.role}</TableCell>
            <TableCell>
              <Chip color={statusColor[p.status]} variant="soft" size="sm">
                {p.status}
              </Chip>
            </TableCell>
            <TableCell type="actions">
              <IconButton
                aria-label={`Actions for ${p.name}`}
                variant="ghost"
                size="sm"
                icon={<EllipsisVerticalIcon />}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const meta = preview.meta({
  title: 'Components/Table',
  component: Table,
  args: { children: null },
  decorators: [(Story) => <div className="max-w-215">{Story()}</div>],
});

export const Primary = meta.story({ render: () => <Members /> });

export const Secondary = meta.story({ render: () => <Members variant="secondary" /> });

/** Select-all, row checkboxes and a press on the row toggle selection. */
export const Selection = meta.story({
  tags: ['!visual'],
  args: { onSelectionChange: fn() },
  render: (args) => <Members initialSelection={[]} onSelectionChange={args.onSelectionChange} />,
  play: async ({ canvas, args }) => {
    const table = canvas.getByRole('table', { name: 'Team members' });
    await expect(within(table).getAllByRole('columnheader')).toHaveLength(6);
    const all = canvas.getByRole('checkbox', { name: 'Select all rows' });
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Select Jane Cooper' }));
    await expect(canvas.getByRole('checkbox', { name: 'Select Jane Cooper' })).toBeChecked();
    await expect((all as HTMLInputElement).indeterminate).toBe(true);
    await expect(canvas.getByText('1 of 4 selected · Page 1 of 6')).toBeInTheDocument();
    await userEvent.click(all);
    for (const box of canvas.getAllByRole('checkbox')) await expect(box).toBeChecked();
    await userEvent.click(all);
    await expect(canvas.getByRole('checkbox', { name: 'Select Wade Warren' })).not.toBeChecked();
    // A press on the row (not on a control) toggles it; the actions button does not.
    await userEvent.click(canvas.getByText('esther@acme.com'));
    await expect(canvas.getByRole('checkbox', { name: 'Select Esther Howard' })).toBeChecked();
    await userEvent.click(canvas.getByRole('button', { name: 'Actions for Esther Howard' }));
    await expect(canvas.getByRole('checkbox', { name: 'Select Esther Howard' })).toBeChecked();
    await expect(args.onSelectionChange).toHaveBeenCalledTimes(4);
  },
});

/** Sortable headers are buttons; `aria-sort` reflects the order. */
export const Sorting = meta.story({
  tags: ['!visual'],
  args: { onSortChange: fn() },
  render: (args) => <Members onSortChange={args.onSortChange} />,
  play: async ({ canvas, args }) => {
    const nameHeader = canvas.getByRole('columnheader', { name: 'Name' });
    await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');
    const firstName = () => canvas.getAllByRole('row')[1]!.textContent;
    await expect(firstName()).toContain('Cameron Williamson');
    await userEvent.click(canvas.getByRole('button', { name: 'Name' }));
    await expect(nameHeader).toHaveAttribute('aria-sort', 'descending');
    await expect(firstName()).toContain('Wade Warren');
    canvas.getByRole('button', { name: 'Role' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onSortChange).toHaveBeenLastCalledWith({ column: 'role', direction: 'ascending' });
    await expect(canvas.getByRole('columnheader', { name: 'Role' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    await expect(nameHeader).toHaveAttribute('aria-sort', 'none');
  },
});

export const Empty = meta.story({
  render: () => (
    <Table aria-label="Invitations">
      <TableHeader>
        <TableColumn id="email">Email</TableColumn>
        <TableColumn id="role" showDivider={false}>
          Role
        </TableColumn>
      </TableHeader>
      <TableBody
        emptyState={<EmptyState title="No invitations" description="People you invite will show up here." />}
      />
    </Table>
  ),
});
