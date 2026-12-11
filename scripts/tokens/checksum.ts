// Same checksum as figma/checksum.js, computed from the committed snapshot. Usage: npm run tokens:checksum
import { readFileSync } from 'node:fs';
import { paths } from './generate.ts';
import type { Snapshot } from './naming.ts';

const data = JSON.parse(readFileSync(paths.snapshot, 'utf8')) as Snapshot;
const lines: string[] = [];
for (const c of data.collections)
  for (const v of c.variables)
    for (const m of c.modes) {
      const r = v.values[m];
      const s = r && typeof r === 'object' ? `@${r.alias}` : String(r);
      lines.push(`${c.name}|${v.name}|${m}|${s}|${v.web ?? ''}`);
    }
lines.sort();
let h = 0;
const str = lines.join('\n');
for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
console.log(JSON.stringify({ n: lines.length, h }));
