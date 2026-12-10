// Phone layout, from the breakpoint gate's renders of all six systems at
// 320 to 430 (2026-11-08). Each rule here fixed something a visitor saw.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), 'utf8');
const css = (q) => { const i = html.indexOf(`@media (max-width: ${q}px) {`); assert.ok(i > 0, `@media ${q}`); return html.slice(i, html.indexOf('\n}\n', i)); };
const phone = html.slice(html.indexOf('/* ===== MOBILE RESPONSIVE ===== */'));
const p640 = phone.slice(0, phone.indexOf('\n}\n'));

test('the menu bar holds one line: the period date steps aside, menus tighten, the smallest phones drop the clock', () => {
  assert.match(html, /e\.className = 'menu-clock-era'/, 'the era is its own span');
  assert.match(p640, /\.menu-clock-era \{ display: none; \}/);
  assert.match(css(400), /\.menu-item \{ padding: 2px 4px; \}/);
  assert.match(css(360), /\.menu-clock \{ display: none; \}/);
});

test('impact rows and career heads say everything on a phone: they wrap, never end in ...', () => {
  assert.match(p640, /\.ab-row-name \{ white-space: normal; overflow: visible; text-overflow: clip; \}/);
  assert.match(p640, /\.career-head span \{ white-space: normal; margin-left: 0; flex-basis: 100%; \}/);
});

test('the About wordmark fits the phone and Mac OS X keeps its lights off the title', () => {
  assert.match(html, /\.ab-mark \{ display: none; image-rendering: pixelated; flex-shrink: 0; max-width: 100%; height: auto; \}/);
  assert.match(p640, /\[data-os="aqua"\] \.titlebar::after \{ display: none; \}/);
});

test('the phone rules for XP and BeOS stay inside the phone block', () => {
  for (const r of ['[data-os="winxp"] #menubar { top: 0; bottom: auto; }', '[data-os="beos"] .menu-dropdown { left: 0; right: auto; }']) assert.ok(p640.includes(r), r);
});

test('Mac desktop icon names are black on a white label, legible on any picture', () => {
  assert.match(html, /\[data-os="mac7"\] \.icon-label, \[data-os="mac9"\] \.icon-label \{ color: #000; background: #fff; text-shadow: none; \}/);
});

// 2026-12-10, seen enlarged on all six systems: at 320 (and at 390 on the three
// Macs) the copyright squeezed the two About buttons onto two lines inside one
// inline span, where they touched. The footer stacks on a phone and the buttons
// keep a gap in every direction.
test('the About footer stacks on a phone and its buttons never touch', () => {
  assert.match(html, /\.ab-foot-actions \{ display: flex; flex-wrap: wrap; gap: 6px; \}/, 'the buttons are a row with a gap');
  assert.match(html, /<span class="ab-foot-actions"><button class="ab-pdf"/, 'the buttons sit in that row');
  assert.match(html, /\.ab-foot > span:first-child \{ white-space: nowrap; \}/, 'the copyright line never breaks at its hyphen');
  assert.match(p640, /\.ab-foot \{ flex-direction: column; align-items: flex-start; gap: 8px; \}/);
});

// System 7 draws its title on white with the six stripes on either side. The
// phone rule that clears every title's background let the stripes run through
// the words.
test('System 7 keeps its title clear of the stripes on a phone', () => {
  assert.match(p640, /\[data-os="mac7"\] \.titlebar \{ justify-content: center; \}/);
  assert.match(p640, /\[data-os="mac7"\] \.titlebar-title \{ background: var\(--titlebar-bg\) !important; \}/);
  assert.match(p640, /\[data-os="mac7"\] \.titlebar-lines \{ inset: 3px 8px; \}/, 'with no close box the stripes run nearly edge to edge');
});

// From the gate's sheets, 2026-12-10: Safari's engine broke "Micah Boswell" onto
// two lines beside the Windows 3.1 flag at 320, and Mac OS X, which centers its
// whole About box, had its phone footer hanging left.
test('Windows 3.1 keeps his name on one line at 320, and Mac OS X centers its phone footer', () => {
  assert.match(css(360), /\[data-os="win31"\] \.about-name \{ font-size: 17px; white-space: nowrap; \}/);
  assert.match(p640, /\[data-os="aqua"\] \.ab-foot \{ align-items: center; \}/);
});

// 2026-12-10, site gate at 640 on all six systems: the bio kept its desktop
// measure (440px) inside a window 608 wide, so it stood 84px in from the edges
// every block around it shares. On the phone layout it takes the window's width.
test('the bio shares the window edges on the phone layout', () => {
  assert.match(p640, /\.about-thesis \{ max-width: none; \}/);
});
