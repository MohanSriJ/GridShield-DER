import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const outFile = path.resolve(process.cwd(), 'api', '[...path].mjs');
fs.mkdirSync(path.dirname(outFile), { recursive: true });

await build({
  stdin: {
    contents: `import app from './server/index.ts';
export default function handler(req, res) {
  return app(req, res);
}
`,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile: outFile,
  banner: {
    js: '// Auto-generated from server/index.ts for Vercel Serverless Function compatibility\n',
  },
});

console.log('Built Vercel API bundle:', outFile);
