// Pure naming helpers and snapshot types (no Node APIs, safe to use in Storybook).

export type TokenValue = string | number | { alias: string };
export interface Variable {
  name: string;
  type: 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN';
  values: Record<string, TokenValue>;
  web: string | null;
  scopes: string[];
  description: string;
}
export interface Collection {
  name: string;
  modes: string[];
  hidden: boolean;
  variables: Variable[];
}
export interface TextStyle {
  name: string;
  fontFamily: string;
  fontStyle: string;
  fontSize: number;
  lineHeight: number | string;
  letterSpacing: number;
  description: string;
  bound: Record<string, string>;
}
export interface Effect {
  type: string;
  color: string | null;
  colorVar: string | null;
  x: number;
  y: number;
  blur: number;
  spread: number;
  visible: boolean;
}
export interface EffectStyle {
  name: string;
  description: string;
  effects: Effect[];
}
export interface Snapshot {
  file: string;
  exportedAt: string;
  collections: Collection[];
  textStyles: TextStyle[];
  effectStyles: EffectStyle[];
}

/** Naming rule: Figma path with "/" → "-", a trailing "/base" is dropped. `accent/soft/base` → `accent-soft`. */
export function pathToName(path: string): string {
  return path.replace(/\/base$/, '').replaceAll('/', '-');
}

/** The CSS custom property name for a variable: from its code syntax `var(--x)` when present, else the naming rule. */
export function cssName(variable: Pick<Variable, 'name' | 'web'>): string {
  const m = /^var\(--([a-z0-9-]+)\)$/.exec(variable.web ?? '');
  return m?.[1] ?? pathToName(variable.name);
}

/** CSS name of an effect style: the `var(--x)` named in its description (HeroUI name), else the naming rule. */
export function effectName(style: EffectStyle): string {
  const m = /var\(--([a-z0-9-]+)\)/.exec(style.description);
  return m?.[1] ?? pathToName(style.name);
}
