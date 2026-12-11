import preview from '../../.storybook/preview';
import { Card, Page } from './Page';
import { radiusTokens, spacingTokens } from './tokens';

function Spacing() {
  return (
    <Page
      title="Spacing"
      intro="Spacing steps from Figma. Tailwind: p-4 = spacing/4 = 16px (unit = spacing/1 = 4px)."
    >
      <Card className="flex flex-col gap-3">
        {spacingTokens.map((t) => (
          <div key={t.css} className="grid grid-cols-[140px_200px_1fr] items-center gap-4">
            <span className="text-sm font-medium">{t.figma}</span>
            <code className="text-xs text-muted">
              {t.css} · {t.value}px
            </code>
            <div className="h-4 rounded-xs bg-accent" style={{ width: `var(${t.css})` }} />
          </div>
        ))}
      </Card>
    </Page>
  );
}

function Radius() {
  return (
    <Page
      title="Radius"
      intro="Corner radius tokens from Figma, plus component radii (field, dropdown, table)."
    >
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-4">
        {radiusTokens.map((t) => (
          <Card key={t.css} className="flex flex-col gap-3">
            <div className="h-20 bg-accent-soft" style={{ borderRadius: `var(${t.css})` }} />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">{t.figma}</span>
              <code className="text-xs text-muted">
                {t.css} · {t.value === 9999 ? 'full' : `${t.value}px`}
              </code>
            </div>
          </Card>
        ))}
      </div>
    </Page>
  );
}

const meta = preview.meta({ title: 'Foundations/Spacing and radius', parameters: { layout: 'fullscreen' } });
export const SpacingScale = meta.story({ render: () => <Spacing /> });
export const RadiusScale = meta.story({ render: () => <Radius /> });
