#!/usr/bin/env node
// Builds what GitHub Pages publishes, into the folder named on the command line:
// the resume as committed, minus the workshop (tests, scripts, plans).
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2];
if (!out) { console.error('usage: node scripts/build-site.mjs <out-dir>'); process.exit(2); }

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'assets'), join(out, 'assets'), { recursive: true });
for (const f of ['index.html', 'Micah_Boswell_Resume.pdf', 'analytics-pageview.js', 'README.md', 'LICENSE']) {
  cpSync(join(root, f), join(out, f));
}
console.log(`full site (${new Date().toISOString()})`);
