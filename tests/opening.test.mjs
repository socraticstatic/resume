// The page opened with About centered on top of Career and Appearance: Career's
// dates were cut at "2020 - 202" and half of Appearance's labels were hidden,
// on every system (sites-precision plan, 2026-12-10). The windows that open
// with the page sit in one row, and none covers another.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'index.html'), 'utf8');

const start = html.indexOf('/* ===== OPENING LAYOUT ===== */');
const end = html.indexOf('/* ===== END OPENING LAYOUT ===== */');
const sandbox = { Math };
vm.createContext(sandbox);
if (start > -1) vm.runInContext(html.slice(start, end), sandbox);

const SIZES = [{ id: 'about', w: 500 }, { id: 'themes', w: 400 }, { id: 'career', w: 520 }];
const W = { about: 500, themes: 400, career: 520 };
/* desktopBounds for the icons-right systems: 12px left, 116px icon column right */
const bounds = (vw) => ({ left: 12, right: vw - 116 });

function check(vw) {
  const row = sandbox.openingRow(bounds(vw), SIZES, 16);
  const spans = Object.keys(row).map((id) => ({ id, left: row[id], right: row[id] + W[id] })).sort((a, b) => a.left - b.left);
  for (const s of spans) {
    assert.ok(s.left >= bounds(vw).left && s.right <= bounds(vw).right, `${s.id} sits whole on the desktop at ${vw}`);
  }
  for (let i = 1; i < spans.length; i++) {
    assert.ok(spans[i].left - spans[i - 1].right >= 16, `${spans[i - 1].id} and ${spans[i].id} do not touch at ${vw}`);
  }
  return spans;
}

test('the opening row is marked off and holds openingRow', () => {
  assert.ok(start > -1 && end > start);
  assert.equal(typeof sandbox.openingRow, 'function');
});

test('a laptop opens About with Appearance beside it; Career waits for room', () => {
  for (const vw of [1280, 1366, 1440, 1536]) {
    assert.deepEqual(check(vw).map((s) => s.id), ['about', 'themes'], String(vw));
  }
});

test('a wide screen opens all three: Career, About, Appearance', () => {
  for (const vw of [1728, 1920, 2560]) {
    assert.deepEqual(check(vw).map((s) => s.id), ['career', 'about', 'themes'], String(vw));
  }
});

test('where only About fits, only About is in the row, centered', () => {
  const spans = check(1024);
  assert.deepEqual(spans.map((s) => s.id), ['about']);
  assert.equal(spans[0].left, 12 + Math.round((1024 - 128 - 500) / 2));
});

test('the row is centered on the free desktop', () => {
  const spans = check(1440);
  const b = bounds(1440);
  const leftGap = spans[0].left - b.left, rightGap = b.right - spans[spans.length - 1].right;
  assert.ok(Math.abs(leftGap - rightGap) <= 1);
});

test('the page opens through the row, and Career no longer opens by width alone', () => {
  const init = html.slice(html.indexOf('/* ===== INIT ===== */'), html.indexOf('// AFTER DARK: CYBERHACKER'));
  assert.match(init, /openOpeningRow\(\);/);
  assert.doesNotMatch(init, /innerWidth >= 1280\) openWin\('career'\)/);
});

// Between a phone and about 1044 wide there is no room beside About, and
// Appearance opened exactly behind it: open, listed in the BeOS Deskbar, and not
// one pixel of it showing (2026-12-10). It now sits up and to the left as the
// back window of a cascade, its title bar and left edge in view.
test('where Appearance waits behind About, its title bar and left edge show', () => {
  assert.equal(typeof sandbox.openingStack, 'function');
  for (const [vw, vh, top] of [[1024, 768, 30], [800, 600, 30], [700, 900, 12], [1040, 700, 34]]) {
    const b = { left: 12, right: vw - 116, top, bottom: vh - 12 };
    const front = { w: 500, h: Math.min(690, Math.round(vh * 0.9)) };
    const s = sandbox.openingStack(b, front, { w: 400, h: 470 }, 32);
    assert.ok(s.back.left >= b.left && s.back.top >= b.top, `Appearance on the desktop at ${vw}`);
    assert.ok(s.front.left - s.back.left >= 24, `left edge shows at ${vw}`);
    assert.ok(s.front.top - s.back.top >= 32, `title bar shows at ${vw}`);
    assert.ok(s.front.left + front.w <= b.right, `About whole at ${vw}`);
  }
});

test('the page uses the stack when the row has no room for Appearance', () => {
  const init = html.slice(html.indexOf('/* ===== INIT ===== */'), html.indexOf('// AFTER DARK: CYBERHACKER'));
  assert.match(init, /openingStack\(/);
});
