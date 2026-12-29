import { build } from 'esbuild';
import { chmod, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// DSH can be built and published independently of the AGY sidecar.
const dshOnly = process.argv.includes('--dsh-only');

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const common = {
  absWorkingDir: root,
  bundle: true,
  sourcemap: true,
  minify: false,
  keepNames: true,
  logLevel: 'info',
  tsconfig: 'tsconfig.json',
};

// The Gateway supports source metadata: its argument reader needs these names.
// All DSH Host services retain the host's module identity.
await build({
  ...common,
  entryPoints: ['src/dsh/host.ts'],
  outfile: 'lib/index.js',
  platform: 'node',
  target: 'node22',
  format: 'esm',
  external: ['@deepseek-ai/*'],
  banner: { js: "import { createRequire as __taskmdCreateRequire } from 'node:module'; const require = __taskmdCreateRequire(import.meta.url);" },
});

await build({
  ...common,
  entryPoints: ['src/cli.ts'],
  outfile: 'lib/dshctl.js',
  platform: 'node',
  target: 'node22',
  format: 'esm',
  banner: { js: '#!/usr/bin/env node' },
});
await chmod(new URL('../lib/dshctl.js', import.meta.url), 0o755);

// DSH Client modules register a lazy CommonJS factory, not an ESM entry.
// React and the platform store must be the exact instances supplied by DSH.
// Browser-safe Remote metadata and Zod are bundled here.
await build({
  ...common,
  entryPoints: ['src/dsh/client.tsx'],
  outfile: 'lib/client.js',
  platform: 'browser',
  target: 'es2022',
  format: 'cjs',
  external: ['react', 'react/*', 'react-dom', 'react-dom/*', '@deepseek-ai/dsh-client-store'],
  define: { 'process.env.NODE_ENV': '"production"' },
  loader: { '.css': 'text' },
  banner: { js: `window.__ModuleLoader__.load({ id: ${JSON.stringify(manifest.name)}, factory: (require) => { var module = { exports: {} }; var exports = module.exports;` },
  footer: { js: 'return module.exports; }});' },
});

// Antigravity Sidecar backend (Node.js) and self-contained Web UI bundle.
if (!dshOnly) {
  await build({
    ...common,
    entryPoints: ['src/agy/sidecar.ts'],
    outfile: 'agy/sidecars/taskmd/main.mjs',
    platform: 'node',
    target: 'node22',
    format: 'esm',
    external: ['sidecar_sdk'],
    banner: { js: "import { createRequire as __taskmdCreateRequire } from 'node:module'; const require = __taskmdCreateRequire(import.meta.url);" },
  });

  await build({
    ...common,
    entryPoints: ['src/agy/client.tsx'],
    outfile: 'agy/sidecars/taskmd/web/client.js',
    platform: 'browser',
    target: 'es2022',
    format: 'iife',
    define: { 'process.env.NODE_ENV': '"production"' },
    loader: { '.css': 'text' },
  });
}
