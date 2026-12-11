// Read-only view of the committed Figma snapshot for documentation pages.
import snapshot from '../../figma/tokens.json';
import { cssName, type Snapshot, type Variable } from '../../scripts/tokens/naming.ts';

const data = snapshot as unknown as Snapshot;

export interface ColorToken {
  figma: string;
  css: string;
  group: string;
  description: string;
  light: string;
  dark: string;
}

function display(value: Variable['values'][string] | undefined): string {
  if (value && typeof value === 'object') return `→ ${value.alias}`;
  return String(value ?? '');
}

export const themeColors: ColorToken[] = (data.collections.find((c) => c.name === 'Theme')?.variables ?? [])
  .filter((v) => v.scopes.join() !== 'EFFECT_COLOR')
  .map((v) => ({
    figma: v.name,
    css: `--${cssName(v)}`,
    group: v.name.split('/')[0] ?? v.name,
    description: v.description.split(' Derived:')[0] ?? '',
    light: display(v.values.Light),
    dark: display(v.values.Dark),
  }));

export const colorGroups = [...new Set(themeColors.map((c) => c.group))];
export const exportedAt = data.exportedAt;
