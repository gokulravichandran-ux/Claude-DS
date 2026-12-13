// Package smoke test: packs the package exactly as it would publish, installs it into a fresh app outside
// the repo, type-checks a consumer file in both TypeScript module modes (bundler and nodenext, library
// types included) and server-renders it. Catches packaging bugs that the repo's own tests can't see.
import { execSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const repo = resolve(import.meta.dirname, '../..');
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: ['ignore', 'pipe', 'inherit'] }).toString();

const app = mkdtempSync(join(tmpdir(), 'claude-ds-consumer-'));
try {
  run(`npm pack --silent --pack-destination "${app}"`, repo);
  const tgz = readdirSync(app).find((f) => f.endsWith('.tgz'));
  writeFileSync(
    join(app, 'package.json'),
    JSON.stringify({ name: 'consumer', private: true, type: 'module' }),
  );
  const base = { target: 'ES2022', jsx: 'react-jsx', strict: true, types: ['node'] };
  writeFileSync(
    join(app, 'tsconfig.bundler.json'),
    JSON.stringify({
      compilerOptions: { ...base, module: 'ESNext', moduleResolution: 'bundler', noEmit: true },
      files: ['app.tsx'],
    }),
  );
  writeFileSync(
    join(app, 'tsconfig.node.json'),
    JSON.stringify({
      compilerOptions: { ...base, module: 'nodenext', moduleResolution: 'nodenext', outDir: 'out' },
      files: ['app.tsx'],
    }),
  );
  cpSync(join(import.meta.dirname, 'app.tsx'), join(app, 'app.tsx'));
  run(
    `npm install --no-audit --no-fund --loglevel=error react@19 react-dom@19 @types/react@19 @types/react-dom@19 @types/node@22 typescript@6.0.3 ./${tgz}`,
    app,
  );
  run('npx tsc -p tsconfig.bundler.json', app);
  console.log('✓ types resolve with moduleResolution "bundler" (Vite, Next.js)');
  run('npx tsc -p tsconfig.node.json', app);
  console.log('✓ types resolve with moduleResolution "nodenext" (Node)');
  process.stdout.write(run('node out/app.js', app).replace(/^(?=.)/gm, '✓ '));
} finally {
  rmSync(app, { recursive: true, force: true });
}
