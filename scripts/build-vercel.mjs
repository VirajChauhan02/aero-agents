import { cp, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const out = path.resolve('vercel-dist');
await mkdir(out, { recursive: true });
await cp(path.resolve('public'), out, { recursive: true });
const apiBase = (process.env.AERO_API_BASE || '').replace(/\/$/, '');
if (!apiBase) throw new Error('Set AERO_API_BASE to the deployed Render service URL before building the Vercel frontend.');
await writeFile(path.join(out, 'js/runtime-config.js'), `window.AERO_API_BASE = ${JSON.stringify(apiBase)};\n`);
console.log(`Vercel frontend built; API base configured as ${apiBase}`);
