import { expect } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { knownContrastIssue } from '../../../.storybook/a11y';
import { Button } from '../Button/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';

const meta = preview.meta({
  title: 'Components/Card',
  component: Card,
  args: { variant: 'default' },
  render: (args) => (
    <Card {...args} className="w-80">
      <CardHeader>
        <CardTitle>Upgrade to Pro</CardTitle>
        <CardDescription>Unlock unlimited projects and priority support.</CardDescription>
      </CardHeader>
      <CardContent>Billed yearly. Cancel anytime from Settings.</CardContent>
      <CardFooter>
        <Button size="sm">Upgrade</Button>
      </CardFooter>
    </Card>
  ),
  parameters: knownContrastIssue,
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Upgrade to Pro' })).toBeInTheDocument();
  },
});
export const Secondary = meta.story({ args: { variant: 'secondary' } });
export const Tertiary = meta.story({ args: { variant: 'tertiary' } });
export const Transparent = meta.story({ args: { variant: 'transparent' } });
export const Nested = meta.story({
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Billing</CardTitle>
        <CardDescription>Your plan and payment method.</CardDescription>
      </CardHeader>
      <Card variant="secondary">
        <CardTitle>Pro plan</CardTitle>
        <CardContent>Renews on 1 January.</CardContent>
      </Card>
    </Card>
  ),
  parameters: {},
});
