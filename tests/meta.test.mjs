// Head metadata and touch targets (2026-12-12 UX pass).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
const head = html.slice(0, html.indexOf('</head>'));

test('the head names the site, the share card text and a theme color that follows the system', () => {
  for (const m of ['og:site_name', 'twitter:title', 'twitter:description', 'name="theme-color"']) assert.ok(head.includes(m), m);
  assert.match(html, /meta\[name="theme-color"\]/);
  const ld = JSON.parse(head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(ld.mainEntity.name, 'Micah Boswell');
  assert.deepEqual(ld.mainEntity.knowsLanguage, ['en', 'es']);
});

test('fingers get bigger targets than cursors', () => {
  const i = html.indexOf('@media (pointer: coarse) {');
  assert.ok(i > 0);
  const block = html.slice(i, html.indexOf('\n}\n', i));
  assert.match(block, /\.career-pill \{ min-height: 36px;/);
  assert.match(block, /\.skin-chip \{ width: 36px; height: 36px; \}/);
});
