import { renderToString } from 'react-dom/server';
import {
  Button,
  Select,
  ListBoxItem,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  BarChart,
  ChartCard,
  Modal,
  Tabs,
  TabList,
  Tab,
  TabPanel,
  Sidebar,
  NavItem,
  Icon,
  HouseIcon,
  Chip,
  type ButtonVariant,
} from '@gokulravichandran-ux/claude-ds';

const variant: ButtonVariant = 'primary';
const html = renderToString(
  <div>
    <Button variant={variant} iconStart={<HouseIcon />}>
      Save
    </Button>
    <Icon name="house" />
    <Chip color="success" variant="soft">
      Active
    </Chip>
    <Select label="Country" defaultSelectedKey="ar">
      <ListBoxItem id="ar">Argentina</ListBoxItem>
    </Select>
    <Tabs>
      <TabList aria-label="Sections">
        <Tab id="a">A</Tab>
      </TabList>
      <TabPanel id="a">Panel</TabPanel>
    </Tabs>
    <Table aria-label="People" selectionMode="multiple">
      <TableHeader>
        <TableColumn id="name">Name</TableColumn>
      </TableHeader>
      <TableBody>
        <TableRow id="1" textValue="Jane">
          <TableCell>Jane</TableCell>
        </TableRow>
      </TableBody>
    </Table>
    <ChartCard title="Impressions">
      <BarChart aria-label="Monthly" data={[{ label: 'Oct', value: 1 }]} />
    </ChartCard>
    <Modal heading="Hi" trigger={<Button>Open</Button>} />
    <Sidebar>
      <NavItem href="/" isActive>
        Home
      </NavItem>
    </Sidebar>
  </div>,
);
console.log(html.length > 1000 ? 'rendered ' + html.length + ' chars' : 'too short: ' + html);
for (const s of [
  'Save',
  'Argentina',
  'role="tablist"',
  'role="table"',
  'Impressions',
  'aria-current="page"',
]) {
  if (!html.includes(s)) {
    console.error('missing', s);
    process.exit(1);
  }
}
console.log('all expected markup present');
