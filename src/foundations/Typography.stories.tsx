import preview from '../../.storybook/preview';
import { Card, Page } from './Page';
import { textStyles } from './tokens';

function Typography() {
  return (
    <Page
      title="Typography"
      intro={`${textStyles.length} text styles from Figma. Names match Tailwind classes: text-sm/medium = "text-sm font-medium". Font: Inter (system fallback).`}
    >
      <Card className="flex flex-col divide-y divide-separator">
        {textStyles.map((s) => (
          <div key={s.name} className="grid grid-cols-[220px_1fr] items-baseline gap-6 py-4">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium">{s.name}</span>
              <span className="text-xs text-muted">
                {s.fontSize}/{s.lineHeight} · {s.weight}
              </span>
            </div>
            <p style={s.style}>The quick brown fox jumps over the lazy dog</p>
          </div>
        ))}
      </Card>
    </Page>
  );
}

const meta = preview.meta({ title: 'Foundations/Typography', parameters: { layout: 'fullscreen' } });
export const TextStyles = meta.story({ render: () => <Typography /> });
