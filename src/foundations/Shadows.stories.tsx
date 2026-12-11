import preview from '../../.storybook/preview';
import { Page } from './Page';
import { effectTokens } from './tokens';

function Shadows() {
  return (
    <Page
      title="Shadows and focus rings"
      intro="Effect styles from Figma. Shadows are utilities (shadow-surface, shadow-field, shadow-overlay); focus rings are variables."
    >
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-8">
        {effectTokens.map((t) => (
          <div key={t.css} className="flex flex-col gap-3">
            <div className="h-24 rounded-2xl bg-surface" style={{ boxShadow: `var(${t.css})` }} />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">{t.figma}</span>
              <code className="text-xs text-muted">{t.css}</code>
              <span className="text-xs text-muted">{t.description.split('.')[0]}.</span>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}

const meta = preview.meta({ title: 'Foundations/Shadows', parameters: { layout: 'fullscreen' } });
export const EffectStyles = meta.story({ render: () => <Shadows /> });
