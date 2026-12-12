// Print and Save as PDF from the browser (2026-12-12 UX pass). The screen locks
// html and body to the viewport, so a printout stopped after page one; and the
// print rules forced every window onto paper, Appearance and the Chooser and
// all twenty project windows included, with no section heads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
const start = html.indexOf('@media print {');
const print = html.slice(start, html.indexOf('\n    }\n', start));

test('the print sheet lets the document run past page one', () => {
  assert.ok(start > 0);
  assert.match(print, /html, body \{ height: auto !important; overflow: visible !important;/);
  assert.match(print, /#desktop \{ height: auto !important; overflow: visible !important;/);
  assert.match(print, /@page \{/);
});

test('paper gets the five resume windows and nothing else', () => {
  assert.match(print, /\.window \{ display: none !important; \}/);
  assert.match(print, /#win-about, #win-career, #win-projects, #win-readme, #win-contact \{/);
  assert.doesNotMatch(print, /\n\s*\.window \{ position: static !important; display: block !important;/);
});

test('each printed window has its title as a section head, and the screen-only controls stay off paper', () => {
  assert.match(print, /\.titlebar \{ display: block !important;/);
  assert.match(print, /#win-about \.titlebar \{ display: none !important; \}/);
  assert.match(print, /\.ab-foot-actions, #site-version-footer \{ display: none !important; \}/);
  assert.match(print, /\.win-resize, \.win-status \{ display: none !important; \}/);
});
