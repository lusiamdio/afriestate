import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const apiDir = path.join(rootDir, 'api');
const outfile = path.join(apiDir, 'index.mjs');

fs.mkdirSync(apiDir, { recursive: true });

await build({
  entryPoints: [path.join(rootDir, 'server.ts')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  packages: 'external',
  external: ['vite'],
  define: {
    'process.env.AFRIESTATE_SERVERLESS': '"1"',
  },
  logLevel: 'info',
  banner: {
    js: '// Generated from server.ts by scripts/build-vercel-api.mjs. Do not edit directly.',
  },
});
