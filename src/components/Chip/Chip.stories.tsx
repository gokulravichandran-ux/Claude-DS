import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Chip, type ChipColor } from './Chip';

const colors: ChipColor[] = ['accent', 'default', 'success', 'warning', 'danger'];

const meta = preview.meta({
  title: 'Components/Chip',
  component: Chip,
  args: { children: 'Published', color: 'success', variant: 'soft', size: 'md' },
});

export const Playground = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Published')).toBeInTheDocument();
  },
});

const row = (variant: 'primary' | 'secondary' | 'tertiary' | 'soft') => (
  <div className="flex flex-wrap items-center gap-2">
    {colors.map((c) => (
      <Chip key={c} color={c} variant={variant}>
        {c}
      </Chip>
    ))}
  </div>
);

export const Primary = meta.story({ render: () => row('primary'), parameters: knownContrastIssue });
export const Secondary = meta.story({ render: () => row('secondary') });
export const Tertiary = meta.story({ render: () => row('tertiary') });
export const Soft = meta.story({ render: () => row('soft') });
export const Sizes = meta.story({
  render: () => (
    <div className="flex items-center gap-2">
      <Chip size="sm" color="accent" variant="soft">
        Small
      </Chip>
      <Chip size="md" color="accent" variant="soft">
        Medium
      </Chip>
      <Chip size="lg" color="accent" variant="soft">
        Large
      </Chip>
    </div>
  ),
});
