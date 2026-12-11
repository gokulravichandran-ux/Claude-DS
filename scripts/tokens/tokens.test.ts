import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cssName, effectName, generate, pathToName, paths, type Snapshot } from './generate.ts';

const snapshot = JSON.parse(readFileSync(paths.snapshot, 'utf8')) as Snapshot;
const { tokensCss, themeCss } = generate(snapshot);
const all = snapshot.collections.flatMap((c) => c.variables.map((v) => ({ ...v, collection: c.name })));
const declared = new Set([...`${tokensCss}\n${themeCss}`.matchAll(/--([a-z0-9-]+):/g)].map((m) => m[1]));

describe('naming rule', () => {
  it('maps Figma paths to CSS names', () => {
    expect(pathToName('accent/soft/foreground')).toBe('accent-soft-foreground');
    expect(pathToName('accent/base')).toBe('accent');
    expect(pathToName('accent/soft/base')).toBe('accent-soft');
    expect(pathToName('spacing/0-5')).toBe('spacing-0-5');
  });

  it('agrees with the code syntax recorded in Figma for every variable that has one', () => {
    for (const v of all) {
      const m = /^var\(--([a-z0-9-]+)\)$/.exec(v.web ?? '');
      if (m && !v.name.startsWith('text/') && !v.name.startsWith('font/'))
        expect(pathToName(v.name), v.name).toBe(m[1]);
    }
  });
});

describe('generated CSS', () => {
  it('is committed and up to date with figma/tokens.json (drift check)', () => {
    expect(readFileSync(paths.tokens, 'utf8')).toBe(tokensCss);
    expect(readFileSync(paths.theme, 'utf8')).toBe(themeCss);
  });

  it('declares a CSS variable for every Figma variable', () => {
    const missing = all.filter((v) => !declared.has(cssName(v))).map((v) => v.name);
    expect(missing).toEqual([]);
  });

  it('declares every effect style', () => {
    for (const s of snapshot.effectStyles) expect(declared.has(effectName(s)), s.name).toBe(true);
  });

  it('gives every Theme colour a Light and a Dark value', () => {
    const theme = snapshot.collections.find((c) => c.name === 'Theme');
    expect(theme?.modes).toEqual(['Light', 'Dark']);
    for (const v of theme?.variables ?? []) {
      expect(v.values.Light, `${v.name} Light`).toBeDefined();
      expect(v.values.Dark, `${v.name} Dark`).toBeDefined();
    }
  });

  it('exposes a Tailwind colour utility for every Theme colour role', () => {
    const theme = snapshot.collections.find((c) => c.name === 'Theme');
    for (const v of theme?.variables ?? []) {
      if (v.scopes.join() === 'EFFECT_COLOR') continue;
      expect(themeCss, v.name).toContain(`--color-${cssName(v)}: var(--${cssName(v)});`);
    }
  });

  it('removes Tailwind default palettes so only tokens can be used', () => {
    for (const ns of ['color', 'radius', 'text', 'shadow', 'font-weight'])
      expect(themeCss).toContain(`--${ns}-*: initial;`);
  });

  it('keeps primitives out of the Tailwind palette', () => {
    const prim = snapshot.collections.find((c) => c.name === 'Primitives');
    for (const v of prim?.variables ?? []) expect(themeCss).not.toContain(`--color-${cssName(v)}:`);
  });

  it('contains no undefined alias targets', () => {
    const refs = [...tokensCss.matchAll(/var\(--([a-z0-9-]+)\)/g)].map((m) => m[1] ?? '');
    const tailwindRuntime = new Set(['spacing', 'radius', 'radius-2xl']);
    for (const r of refs) expect(declared.has(r) || tailwindRuntime.has(r), r).toBe(true);
  });
});
