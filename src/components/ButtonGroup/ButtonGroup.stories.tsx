import { expect, userEvent } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Button } from '../Button/Button';
import { ButtonGroup } from './ButtonGroup';

const meta = preview.meta({
  title: 'Components/Button Group',
  component: ButtonGroup,
  args: { variant: 'tertiary', 'aria-label': 'View' },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button>Day</Button>
      <Button>Week</Button>
      <Button>Month</Button>
    </ButtonGroup>
  ),
});

export const Tertiary = meta.story({
  play: async ({ canvas }) => {
    const group = canvas.getByRole('group', { name: 'View' });
    const buttons = canvas.getAllByRole('button');
    await expect(group).toContainElement(buttons[0] ?? null);
    for (const b of buttons) await expect(b).toHaveAttribute('data-variant', 'tertiary');
    await userEvent.tab();
    await expect(buttons[0]).toHaveFocus();
    await userEvent.tab();
    await expect(buttons[1]).toHaveFocus();
  },
});
export const Outline = meta.story({ args: { variant: 'outline' } });
export const Primary = meta.story({ args: { variant: 'primary' }, parameters: knownContrastIssue });
export const Vertical = meta.story({ args: { orientation: 'vertical' } });
