// Generates CSS from the committed Figma snapshot (figma/tokens.json).
//   src/styles/tokens.css : CSS custom properties. Theme colours per mode (Light on :root, Dark on [data-theme="dark"]).
//   src/styles/theme.css  : Tailwind v4 @theme, so utilities (bg-accent, rounded-xl, text-sm, shadow-surface)
//                           exist only for Claude DS tokens. Tailwind's default palette, radii, sizes and shadows are removed.
// Usage: node scripts/tokens/generate.ts        (write files)
//        node scripts/tokens/generate.ts --check (exit 1 if the committed files are out of date)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  cssName,
  effectName,
  pathToName,
  type EffectStyle,
  type Snapshot,
  type TokenValue,
  type Variable,
} from './naming.ts';

export * from './naming.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const paths = {
  snapshot: resolve(root, 'figma/tokens.json'),
  tokens: resolve(root, 'src/styles/tokens.css'),
  theme: resolve(root, 'src/styles/theme.css'),
};

const HEADER = `/*
 * GENERATED FILE. DO NOT EDIT.
 * Source: figma/tokens.json (Figma file "Claude DS"). Regenerate: npm run tokens
 */
`;
const FONT_FALLBACK = 'ui-sans-serif, system-ui, sans-serif';

function buildIndex(snapshot: Snapshot): Map<string, Variable> {
  const index = new Map<string, Variable>();
  for (const c of snapshot.collections) for (const v of c.variables) index.set(v.name, v);
  return index;
}

function colorValue(value: TokenValue | undefined, index: Map<string, Variable>): string {
  if (value && typeof value === 'object') {
    const target = index.get(value.alias);
    if (!target) throw new Error(`Alias to unknown variable "${value.alias}"`);
    return `var(--${cssName(target)})`;
  }
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(value))
    throw new Error(`Unexpected colour "${String(value)}"`);
  return value.toLowerCase();
}

function floatValue(v: Variable): string {
  const n = Number(v.values.Value);
  // Expressions in code syntax (calc/min) are the code form of the token; keep them.
  if (v.web && !v.web.startsWith('var(')) return v.web;
  if (v.scopes.includes('OPACITY')) return String(n / 100);
  if (v.scopes.includes('FONT_WEIGHT')) return String(n);
  return `${n}px`;
}

function effectValue(style: EffectStyle, index: Map<string, Variable>): string {
  const parts = style.effects
    .filter((e) => e.visible)
    .map((e) => {
      const target = e.colorVar ? index.get(e.colorVar) : undefined;
      if (e.colorVar && !target) throw new Error(`Effect colour points to unknown variable "${e.colorVar}"`);
      const color = target ? `var(--${cssName(target)})` : e.color;
      const inset = e.type === 'INNER_SHADOW' ? 'inset ' : '';
      return {
        css: `${inset}${e.x}px ${e.y}px ${e.blur}px ${e.spread}px ${color}`,
        ring: e.blur === 0 && e.x === 0 && e.y === 0,
        spread: e.spread,
      };
    });
  // Rings (spread only): the smallest must be painted on top, so it is listed first in CSS.
  if (parts.every((p) => p.ring)) parts.sort((a, b) => a.spread - b.spread);
  return parts.map((p) => p.css).join(', ');
}

export function generate(snapshot: Snapshot): { tokensCss: string; themeCss: string } {
  const index = buildIndex(snapshot);
  const byCollection = Object.fromEntries(snapshot.collections.map((c) => [c.name, c]));
  const prim = byCollection.Primitives,
    theme = byCollection.Theme,
    dims = byCollection.Dimensions;
  if (!prim || !theme || !dims)
    throw new Error('Snapshot must contain Primitives, Theme and Dimensions collections');
  const decl = (name: string, value: string) => `  --${name}: ${value};`;

  // ---- tokens.css
  const out = [HEADER];
  out.push(':root {', '  /* Primitives (never use directly in components) */');
  for (const v of prim.variables) out.push(decl(cssName(v), colorValue(v.values.Value, index)));

  out.push('', '  /* Dimensions */');
  const fontVars: Variable[] = [];
  for (const v of dims.variables) {
    if (v.type === 'STRING' && v.scopes.includes('FONT_FAMILY')) {
      fontVars.push(v);
      continue;
    }
    if (v.name.startsWith('spacing/')) continue; // emitted below, after the --spacing base unit
    if (v.name.startsWith('text/') || v.name.startsWith('font-weight/') || v.name.startsWith('radius/'))
      continue; // in @theme
    out.push(decl(cssName(v), floatValue(v)));
  }
  const spacing = dims.variables.filter((v) => v.name.startsWith('spacing/'));
  const unit = spacing.find((v) => v.name === 'spacing/1');
  if (!unit) throw new Error('spacing/1 is required (it defines the spacing unit)');
  for (const v of spacing) out.push(decl(pathToName(v.name), v.web ?? `${v.values.Value}px`));

  out.push('}', '');

  const modes: [string, string][] = [
    ['Light', ':root,\n[data-theme="light"]'],
    ['Dark', '[data-theme="dark"],\n.dark'],
  ];
  for (const [mode, selector] of modes) {
    out.push(`${selector} {`, `  color-scheme: ${mode.toLowerCase()};`);
    for (const v of theme.variables) out.push(decl(cssName(v), colorValue(v.values[mode], index)));
    out.push('}', '');
  }
  // Effects reference mode colours, so they are re-declared wherever a mode is set (also on nested .dark subtrees).
  out.push(':root,\n[data-theme],\n.dark {', '  /* Effects */');
  for (const s of snapshot.effectStyles) out.push(decl(effectName(s), effectValue(s, index)));
  out.push('}', '');
  const tokensCss = out.join('\n');

  // ---- theme.css (Tailwind)
  const t = [
    HEADER,
    '/* static: emit every token as a CSS variable, even if no utility uses it yet */',
    '@theme static {',
  ];
  t.push('  /* Only Claude DS tokens: remove Tailwind defaults */');
  for (const ns of [
    'color',
    'radius',
    'text',
    'font-weight',
    'shadow',
    'font',
    'inset-shadow',
    'drop-shadow',
    'blur',
  ])
    t.push(`  --${ns}-*: initial;`);
  t.push('', '  /* Spacing unit: p-4 = 4 × spacing/1 */', decl('spacing', `${unit.values.Value}px`));
  t.push('', '  /* Font family */');
  for (const v of fontVars) t.push(decl(cssName(v), `'${v.values.Value}', ${FONT_FALLBACK}`));
  t.push('', '  /* Radius */');
  for (const v of dims.variables.filter((x) => x.name.startsWith('radius/')))
    t.push(decl(cssName(v), floatValue(v)));
  t.push('', '  /* Font size and line height */');
  const textVars = dims.variables.filter((x) => x.name.startsWith('text/'));
  for (const v of textVars) t.push(decl(cssName(v), floatValue(v)));
  // Text styles whose size is not bound to a variable (e.g. text-2xs) get their own size from the style itself.
  for (const s of snapshot.textStyles) {
    const step = (s.name.split('/')[0] ?? s.name).replace(/^text-/, '');
    if (!s.bound.fontSize && !textVars.some((v) => v.name === `text/${step}/size`)) {
      t.push(decl(`text-${step}`, `${s.fontSize}px`), decl(`text-${step}--line-height`, `${s.lineHeight}px`));
    }
  }
  t.push('', '  /* Font weight */');
  for (const v of dims.variables.filter((x) => x.name.startsWith('font-weight/')))
    t.push(decl(cssName(v), floatValue(v)));
  t.push('}', '');

  t.push(
    '/* Theme colours and shadows switch with Light/Dark, so utilities point at the runtime variables. */',
  );
  t.push('@theme inline {');
  for (const v of theme.variables) {
    if (v.scopes.length === 1 && v.scopes[0] === 'EFFECT_COLOR') continue; // shadow colours are used inside shadows only
    t.push(decl(`color-${cssName(v)}`, `var(--${cssName(v)})`));
  }
  t.push('');
  // Shadow utilities (shadow-surface, shadow-field, shadow-overlay). Focus rings stay plain variables (--focus-ring).
  for (const s of snapshot.effectStyles.filter((x) => x.name.startsWith('shadow/')))
    t.push(decl(`shadow-${s.name.split('/')[1]}`, `var(--${effectName(s)})`));
  t.push('}', '');
  return { tokensCss, themeCss: t.join('\n') };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const snapshot = JSON.parse(readFileSync(paths.snapshot, 'utf8')) as Snapshot;
  const { tokensCss, themeCss } = generate(snapshot);
  if (process.argv.includes('--check')) {
    const files: [string, string][] = [
      [paths.tokens, tokensCss],
      [paths.theme, themeCss],
    ];
    const stale = files.filter(([p, c]) => readFileSync(p, 'utf8') !== c);
    if (stale.length) {
      console.error(`Out of date: ${stale.map(([p]) => p).join(', ')}. Run "npm run tokens".`);
      process.exit(1);
    }
    console.log('Token files are up to date.');
  } else {
    writeFileSync(paths.tokens, tokensCss);
    writeFileSync(paths.theme, themeCss);
    console.log('Wrote src/styles/tokens.css and src/styles/theme.css');
  }
}
