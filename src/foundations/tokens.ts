// Read-only view of the committed Figma snapshot for documentation pages.
import snapshot from '../../figma/tokens.json';
import { cssName, effectName, type Snapshot, type Variable } from '../../scripts/tokens/naming.ts';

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

const dims = data.collections.find((c) => c.name === 'Dimensions')?.variables ?? [];

export interface TextStyleToken {
  name: string;
  description: string;
  fontSize: number;
  lineHeight: string;
  weight: string;
  style: { fontSize: string; lineHeight: string; fontWeight: string };
}
const weightVar: Record<string, string> = {
  Regular: 'normal',
  Medium: 'medium',
  'Semi Bold': 'semibold',
  Bold: 'bold',
};
export const textStyles: TextStyleToken[] = data.textStyles.map((s) => {
  const step = (s.name.split('/')[0] ?? '').replace(/^text-/, '');
  const weight = weightVar[s.fontStyle] ?? 'normal';
  const leading = s.bound.lineHeight?.startsWith('leading/')
    ? `var(--${s.bound.lineHeight.replace('/', '-')})`
    : null;
  return {
    name: s.name,
    description: s.description,
    fontSize: s.fontSize,
    lineHeight: String(s.lineHeight),
    weight,
    style: {
      fontSize: `var(--text-${step})`,
      lineHeight: leading ?? `var(--text-${step}--line-height)`,
      fontWeight: `var(--font-weight-${weight})`,
    },
  };
});

export interface DimensionToken {
  figma: string;
  css: string;
  value: number;
  description: string;
}
const dimension = (prefix: string): DimensionToken[] =>
  dims
    .filter((v) => v.name.startsWith(prefix))
    .map((v) => ({
      figma: v.name,
      css: `--${cssName(v)}`,
      value: Number(v.values.Value),
      description: v.description,
    }))
    .sort((a, b) => a.value - b.value);
export const spacingTokens = dimension('spacing/');
export const radiusTokens = [
  ...dimension('radius/'),
  ...dimension('field/radius'),
  ...dimension('dropdown/radius'),
  ...dimension('table/radius'),
];

export const effectTokens = data.effectStyles.map((s) => ({
  figma: s.name,
  css: `--${effectName(s)}`,
  description: s.description,
}));
