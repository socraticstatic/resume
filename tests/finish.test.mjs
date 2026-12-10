// Finish faults seen enlarged on 2026-12-10 (sites precision pass).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');

const lum = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
const block = (os) => { const i = html.indexOf(`[data-os="${os}"] {`); return html.slice(i, html.indexOf('\n    }', i)); };
const cssVar = (os, name) => block(os).match(new RegExp(`--${name}: (#[0-9a-fA-F]{3,6});`))[1];

test('BeOS links reach 4.5:1 on the BeOS panel grey', () => {
  const r = ratio(cssVar('beos', 'link-color'), cssVar('beos', 'content-bg'));
  assert.ok(r >= 4.5, `link contrast ${r.toFixed(2)}`);
});

test('the Mac OS 9 wordmark sits on the dialog, not in a white box', () => {
  assert.match(html, /\[data-os="mac9"\] \.ab-mark-mac9 \{[^}]*mix-blend-mode: multiply;/);
});

test('the Windows XP banner is a photograph of a gradient: scaled smooth, never by nearest pixel', () => {
  assert.match(html, /\[data-os="winxp"\] \.ab-mark-winxp \{[^}]*image-rendering: auto;/);
});

test('a window that takes focus as it opens is never ringed, on any system', () => {
  const i = html.indexOf('[data-os] .window:focus-visible { outline: none; }');
  assert.ok(i > html.lastIndexOf('] :focus-visible { outline:'), 'the rule comes after every per-system ring, with more weight');
});

// "Principal UX Designer/Architect" measures 181.4px in BeOS's 13px Helvetica and
// broke after "UX" in a 180px column (2026-12-10).
test('the BeOS About column holds his title on one line', () => {
  const m = html.match(/\[data-os="beos"\] \.about-dialog \{ display: grid; grid-template-columns: (\d+)px 1fr;/);
  assert.ok(m && Number(m[1]) >= 188, 'left column at least 188px');
});

// Audit faults the site gate listed on 2026-12-10.
test('Windows 3.1 secondary text reaches 4.5:1 on its grey', () => {
  const m = html.match(/\[data-os="win31"\] \.pw-meta, \[data-os="win31"\] \.contact-role, \[data-os="win31"\] \.career-head span, \[data-os="win31"\] \.project-head span \{ color: (#[0-9a-f]{3,6}); \}/);
  assert.ok(m, 'Windows 3.1 sets one secondary text colour for meta, role and the two list date columns');
  assert.ok(ratio(m[1], '#c0c0c0') >= 4.5);
});

test('every image carries an alt; the desktop icon pictures are decorative beside their labels', () => {
  const bare = html.match(/<img (?![^>]*\balt=)[^>]{0,60}/g) || [];
  assert.equal(bare.length, 0, `images without alt: ${bare.length}, first ${bare[0]}`);
});

test('the BeOS menu button is named for what it shows', () => {
  assert.match(html, /osLbl\.setAttribute\('aria-label', os === 'beos' \? 'Be menu' : 'Start menu'\)/, 'the name follows the system on every switch');
  assert.doesNotMatch(html, /setAttribute\('aria-label', 'Start menu'\)/, 'no fixed Start name left');
});

test('no project window links a GitHub repository the registry marks as not public', () => {
  const registry = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'identity', 'canon', 'projects.json'), 'utf8'));
  const closed = registry.projects.filter((p) => p.links && p.links.repo && p.repo_public === false);
  assert.ok(closed.length > 0, 'the registry marks its private repositories');
  for (const p of closed) assert.ok(!html.includes(`href="${p.links.repo}"`), `${p.id} links a repository nobody can open`);
});

test('a project window link starts on the same left edge as the tag chips above it', () => {
  assert.match(html, /\.pw-links \.career-pill \{ margin: 0; \}/, 'the pill carries no margin of its own inside a project window');
});
