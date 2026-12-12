// Reduced motion and the idle screensaver (2026-12-12 UX pass). The boot
// honored prefers-reduced-motion; windows, icons and the typed answers did
// not, and the toasters flew in over a reader scrolling Career with a wheel.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');

test('reduced motion stills the desktop as well as the boot', () => {
  assert.match(html, /@media \(prefers-reduced-motion: reduce\) \{\n\s*\.window\.open, \.desktop-icon\.bouncing \.icon-graphic/);
});

test('typed answers arrive whole for reduced motion and for screen readers', () => {
  const fn = html.slice(html.indexOf('function typeText('), html.indexOf('function askRole('));
  assert.match(fn, /if \(prefersReducedMotion\(\)\) \{ el\.textContent = text; return; \}/);
  assert.match(fn, /aria-live', 'polite'/);
  assert.match(fn, /aria-busy', 'false'/);
});

test('scrolling counts as activity, and reduced motion keeps the idle screensaver off', () => {
  const fn = html.slice(html.indexOf('function resetIdle()'), html.indexOf('function checkSequences('));
  assert.match(fn, /prefers-reduced-motion: reduce\)'\)\.matches\) return;/);
  assert.match(html, /\['wheel', 'scroll', 'pointerdown'\]\.forEach/);
});
