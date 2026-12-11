import preview from '../../.storybook/preview';
import { colorGroups, exportedAt, themeColors } from './tokens';

function ColorTable() {
  return (
    <div className="flex flex-col gap-8 bg-background p-8 text-foreground">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Theme colours</h1>
        <p className="text-sm text-muted">
          {themeColors.length} colour roles from the Figma Theme collection. Use the toolbar to switch Light /
          Dark. Snapshot exported {exportedAt.slice(0, 10)}.
        </p>
      </header>
      {colorGroups.map((group) => (
        <section key={group} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold">{group}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
            {themeColors
              .filter((c) => c.group === group)
              .map((c) => (
                <figure key={c.css} className="flex flex-col gap-2 rounded-2xl bg-surface p-3 shadow-surface">
                  <div
                    className="h-14 rounded-xl shadow-surface"
                    style={{ background: `var(${c.css})` }}
                    role="img"
                    aria-label={`${c.figma} swatch`}
                  />
                  <figcaption className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{c.figma}</span>
                    <code className="text-xs text-muted">{c.css}</code>
                    <span className="text-xs text-muted">
                      Light {c.light} · Dark {c.dark}
                    </span>
                  </figcaption>
                </figure>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}

const meta = preview.meta({
  title: 'Foundations/Colors',
  parameters: { layout: 'fullscreen' },
});

export const ThemeColors = meta.story({ render: () => <ColorTable /> });
