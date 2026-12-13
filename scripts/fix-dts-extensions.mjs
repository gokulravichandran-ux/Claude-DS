// Adds explicit extensions to relative imports in the published type files (dist/**/*.d.ts), so they
// resolve under every TypeScript module mode, including Node's strict "node16"/"nodenext" (which needs
// "./Button/Button.js", not "./Button/Button"). The JavaScript itself is one bundle and needs no change.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../dist');
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.d.ts')) files.push(p);
  }
};
walk(root);

let changed = 0;
for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const out = src.replace(
    /(from\s+|import\s*\(\s*|import\s+)(['"])(\.{1,2}\/[^'"]*)\2/g,
    (m, pre, q, spec) => {
      if (/\.(js|css|json)$/.test(spec)) return m;
      const base = resolve(dirname(file), spec);
      if (existsSync(`${base}.d.ts`)) return `${pre}${q}${spec}.js${q}`;
      if (existsSync(join(base, 'index.d.ts'))) return `${pre}${q}${spec}/index.js${q}`;
      throw new Error(`Cannot resolve "${spec}" in ${file}`);
    },
  );
  if (out !== src) {
    writeFileSync(file, out);
    changed++;
  }
}
console.log(`fix-dts-extensions: updated ${changed} of ${files.length} type files`);
