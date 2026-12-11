// Generates React icon components from figma/icons.json (the icon list of the Figma icon board).
//   src/icons/icons.generated.tsx : one component per icon (HouseIcon, LogoXIcon…) and the `icons` registry.
// Usage: node scripts/icons/generate.ts          (write)
//        node scripts/icons/generate.ts --check  (exit 1 if the committed file is out of date)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const iconPaths = {
  manifest: resolve(root, 'figma/icons.json'),
  output: resolve(root, 'src/icons/icons.generated.tsx'),
};

export interface IconEntry {
  name: string;
  source: 'gravity-ui' | 'simple-icons' | 'heroui' | 'figma';
  file?: string;
  svg?: string;
  stroke?: boolean;
}
export interface IconManifest {
  icons: IconEntry[];
}

const SOURCE_DIRS: Record<string, string> = {
  'gravity-ui': 'node_modules/@gravity-ui/icons/svgs',
  'simple-icons': 'node_modules/simple-icons/icons',
};
const ATTRS: Record<string, string> = {
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
};
const ALLOWED_TAGS = new Set(['path', 'g', 'circle', 'rect', 'ellipse', 'polygon']);
// Figma places 24px brand marks at 14/16 of the icon box, centred. The same padding as a viewBox:
const BRAND_VIEWBOX = '-1.7143 -1.7143 27.4286 27.4286';

export function componentName(name: string): string {
  return name.replace(/(^|-)([a-z0-9])/g, (_m, _d: string, c: string) => c.toUpperCase()) + 'Icon';
}

function rawSvg(entry: IconEntry): string {
  if (entry.svg) return entry.svg;
  const dir = SOURCE_DIRS[entry.source];
  if (!dir || !entry.file) throw new Error(`Icon "${entry.name}" has no svg and no file`);
  return readFileSync(resolve(root, dir, entry.file), 'utf8');
}

export function toJsx(entry: IconEntry): { viewBox: string; body: string } {
  const svg = rawSvg(entry);
  const open = /<svg\b[^>]*>/.exec(svg);
  const viewBox = /viewBox="([^"]+)"/.exec(open?.[0] ?? '')?.[1];
  if (!open || !viewBox) throw new Error(`Icon "${entry.name}": no <svg viewBox>`);
  let inner = svg.slice(open.index + open[0].length, svg.lastIndexOf('</svg>'));
  inner = inner
    .replace(/<title>[\s\S]*?<\/title>/g, '')
    .replace(/<defs>[\s\S]*?<\/defs>/g, '')
    .replace(/<g clip-path="[^"]*">([\s\S]*?)<\/g>/g, '$1')
    .replace(/\s(fill|stroke)="(?!none)[^"]*"/g, '') // colour comes from currentColor on <svg>
    .replace(/\s+/g, ' ')
    .trim();
  for (const [from, to] of Object.entries(ATTRS)) inner = inner.replaceAll(`${from}=`, `${to}=`);
  for (const m of inner.matchAll(/<([a-zA-Z]+)/g)) {
    if (!ALLOWED_TAGS.has(m[1] ?? '')) throw new Error(`Icon "${entry.name}": unsupported <${m[1]}>`);
  }
  if (/[a-z]+-[a-z]+=/.test(inner))
    throw new Error(`Icon "${entry.name}": unconverted attribute in ${inner}`);
  if (entry.stroke) inner = inner.replace(/<path /g, '<path stroke="currentColor" ');
  return { viewBox: entry.source === 'simple-icons' ? BRAND_VIEWBOX : viewBox, body: inner };
}

export function generateIcons(manifest: IconManifest): string {
  const names = new Set<string>();
  const lines = [
    '/*',
    ' * GENERATED FILE. DO NOT EDIT.',
    ' * Source: figma/icons.json (icon list of the Figma icon board). Regenerate: npm run icons',
    ' */',
    "import { createIcon } from './createIcon';",
    '',
  ];
  for (const entry of manifest.icons) {
    if (names.has(entry.name)) throw new Error(`Duplicate icon "${entry.name}"`);
    names.add(entry.name);
    const { viewBox, body } = toJsx(entry);
    const opts = entry.stroke ? ', { fill: "none" }' : '';
    lines.push(
      `export const ${componentName(entry.name)} = createIcon('${entry.name}', '${viewBox}', <>${body}</>${opts});`,
    );
  }
  lines.push('', '/** Every icon by its Figma name (`Icon/<name>`). */', 'export const icons = {');
  for (const entry of manifest.icons) lines.push(`  '${entry.name}': ${componentName(entry.name)},`);
  lines.push('} as const;', '', 'export type IconName = keyof typeof icons;', '');
  return lines.join('\n');
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const manifest = JSON.parse(readFileSync(iconPaths.manifest, 'utf8')) as IconManifest;
  const code = generateIcons(manifest);
  if (process.argv.includes('--check')) {
    if (readFileSync(iconPaths.output, 'utf8') !== code) {
      console.error('Out of date: src/icons/icons.generated.tsx. Run "npm run icons".');
      process.exit(1);
    }
    console.log('Icons are up to date.');
  } else {
    writeFileSync(iconPaths.output, code);
    console.log(`Wrote ${manifest.icons.length} icons to src/icons/icons.generated.tsx`);
  }
}
