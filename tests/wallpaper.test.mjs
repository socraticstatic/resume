// Micah, 2026-12-10: "my unsplash images don't show on certain OS's - sloppy".
// What was wrong: on Mac OS 9 (the system the site opens in) Random and Next
// drew only from Apple's pictures, so his photographs never appeared there; a
// photo chosen on one system vanished on the next; restoring a saved iMac
// flavor overwrote whatever he had chosen; and System 7 drew photos pixelated.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'index.html'), 'utf8');
const SYSTEMS = ['mac7', 'mac9', 'win31', 'winxp', 'aqua', 'beos'];
const PHOTO = /^https:\/\/images\.unsplash\.com\/photo-[\w-]+\?/;

function desk(os = 'mac9') {
  const start = html.indexOf('/* ===== WALLPAPER ===== */');
  const end = html.indexOf('/* ===== END WALLPAPER ===== */');
  assert.ok(start > -1 && end > start, 'the wallpaper code sits between its two markers');
  const store = new Map();
  const desktop = { style: {} };
  const sandbox = {
    document: { documentElement: { dataset: { os } }, getElementById: (id) => (id === 'desktop' ? desktop : null) },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    Math,
  };
  vm.createContext(sandbox);
  vm.runInContext(html.slice(start, end), sandbox);
  const shown = () => (desktop.style.backgroundImage || '').replace(/^url\(|\)$/g, '');
  const boot = (to) => { sandbox.document.documentElement.dataset.os = to; sandbox.applyWallpaperCss(sandbox.currentWallpaper(to)); };
  return { s: sandbox, desktop, shown, boot, store };
}

for (const os of SYSTEMS) {
  test(`${os}: Random and Next both put one of his photographs on the desktop`, () => {
    const d = desk(os);
    d.s.randomWallpaper();
    assert.match(d.shown(), PHOTO);
    const first = d.shown();
    d.s.nextWallpaper();
    assert.match(d.shown(), PHOTO);
    assert.notEqual(d.shown(), first, 'Next moves on');
  });
}

test('a photograph he chose follows him to every other system', () => {
  const d = desk('aqua');
  d.s.randomWallpaper();
  const chosen = d.shown();
  for (const os of SYSTEMS) {
    d.boot(os);
    assert.equal(d.shown(), chosen, os);
  }
});

test('Random never deals the photograph already showing', () => {
  const d = desk('winxp');
  d.s.randomWallpaper();
  for (let i = 0; i < 60; i++) {
    const before = d.shown();
    d.s.randomWallpaper();
    assert.notEqual(d.shown(), before);
  }
});

test('a photograph is never drawn pixelated, and Default hands the desktop back to the system', () => {
  const d = desk('mac7');
  d.s.randomWallpaper();
  assert.equal(d.desktop.style.imageRendering, 'auto');
  assert.equal(d.desktop.style.backgroundSize, 'cover');
  d.s.setWallpaper('none');
  assert.equal(d.shown(), '');
  assert.equal(d.desktop.style.imageRendering, '');
  for (const os of SYSTEMS) { d.boot(os); assert.equal(d.shown(), '', os); }
});

test('Apple\'s pictures are their own choice on Mac OS 9 and stay on Mac OS 9', () => {
  const d = desk('mac9');
  d.s.randomWallpaper();
  d.s.nextApplePicture();
  assert.match(d.shown(), /^assets\/wallpapers\/mac9\/[\w-]+\.jpg$/);
  d.boot('winxp');
  assert.equal(d.shown(), '', 'Windows XP keeps its own desktop');
  d.boot('mac9');
  assert.match(d.shown(), /^assets\/wallpapers\/mac9\//);
});

test('restoring a saved iMac flavor does not replace what he chose', () => {
  const body = html.slice(html.indexOf('function applyMac9Skin('), html.indexOf('function setMac9Skin('));
  assert.doesNotMatch(body, /setWallpaper\(/, 'only a click on a flavor sets its picture');
  assert.match(html.slice(html.indexOf('function setMac9Skin(')).slice(0, 400), /setWallpaper\('assets\/wallpapers\/mac9\/'/);
});

test('the Appearance window offers the Apple pictures only where they belong, and the credit sits over his photographs', () => {
  assert.match(html, /<div class="wp-box wp-apple" onclick="nextApplePicture\(\)">Apple<\/div>/);
  assert.match(html, /\.wp-apple \{ display: none; \}/);
  assert.match(html, /\[data-os="mac9"\] \.wp-apple \{ display: (block|flex); \}/);
  const credit = html.indexOf('Photography by Micah Boswell via Unsplash');
  assert.ok(credit > -1 && html.indexOf('onclick="randomWallpaper()"') > credit);
});

test('theme switch and page load both restore through currentWallpaper', () => {
  assert.equal((html.match(/applyWallpaperCss\(currentWallpaper\(/g) || []).length >= 2, true);
  assert.doesNotMatch(html, /localStorage\.getItem\('wallpaper-' \+ (os|activeOs)\)/);
});
