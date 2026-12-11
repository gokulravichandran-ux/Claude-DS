import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { componentName, generateIcons, iconPaths, toJsx, type IconManifest } from './generate.ts';

const manifest = JSON.parse(readFileSync(iconPaths.manifest, 'utf8')) as IconManifest;

describe('icons', () => {
  it('generated file is up to date with figma/icons.json', () => {
    expect(readFileSync(iconPaths.output, 'utf8')).toBe(generateIcons(manifest));
  });

  it('has unique names that follow Figma (kebab-case)', () => {
    const names = manifest.icons.map((i) => i.name);
    expect(new Set(names).size).toBe(names.length);
    for (const n of names) expect(n).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('names components predictably', () => {
    expect(componentName('chevron-down')).toBe('ChevronDownIcon');
    expect(componentName('logo-x')).toBe('LogoXIcon');
    expect(componentName('cubes-3')).toBe('Cubes3Icon');
  });

  it('produces artwork for every icon with colour from currentColor only', () => {
    for (const entry of manifest.icons) {
      const { body } = toJsx(entry);
      expect(body, entry.name).toMatch(/<(path|circle|rect)/);
      expect(body, entry.name).not.toMatch(/#[0-9a-f]{3,8}/i);
    }
  });
});
