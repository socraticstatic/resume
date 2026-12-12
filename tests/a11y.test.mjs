// Accessibility: icons and controls reachable by keyboard, windows announced
// as dialogs, visible focus rings per system, the page language follows the
// toggle, decorative boot art hidden from readers.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, '..', 'index.html'), 'utf8');

test('desktop icons are keyboard buttons that open on Enter or Space', () => {
  assert.match(html, /function a11yInit\(\)/);
  const init = html.slice(html.indexOf('function a11yInit()'), html.indexOf('function a11yInit()') + 3000);
  assert.match(init, /\.desktop-icon/);
  assert.match(init, /tabindex/);
  assert.match(init, /role', 'button'/);
  assert.match(html, /\.desktop-icon:focus-visible/);
});

test('windows are dialogs with an accessible name, and the close box is a labelled button', () => {
  const init = html.slice(html.indexOf('function a11yInit()'), html.indexOf('function a11yInit()') + 3000);
  assert.match(init, /'role', 'dialog'/);
  assert.match(init, /aria-labelledby/);
  assert.match(init, /Close window/);
  assert.match(html, /\.closebox:focus-visible/);
});

test('menus, rows, taskbar buttons, and dropdown items take focus and act on Enter', () => {
  assert.match(html, /data-activate/);
  assert.match(html, /e\.key === 'Enter' \|\| e\.key === ' '/);
  const dd = html.slice(html.indexOf('function ddHTML(items)'), html.indexOf('function renderMenus(os)'));
  assert.match(dd, /role="menuitem"/);
  assert.match(dd, /tabindex="0"/);
  assert.match(html, /\.menu-item:focus-within \.menu-dropdown/);
});

test('focus rings are visible in every system', () => {
  for (const os of ['mac7', 'mac9', 'win31', 'winxp', 'aqua', 'beos']) assert.match(html, new RegExp(`\\[data-os="${os}"\\] :focus-visible`), `focus ring for ${os}`);
});

test('the language toggle updates the document language and boot art is hidden from readers', () => {
  assert.match(html, /document\.documentElement\.lang = currentLang/);
  assert.match(html, /overlay\.setAttribute\('aria-hidden', 'true'\)/);
});

// 2026-12-12 UX pass: the whole role was the button, so its bullets and the
// Ask pills inside became one button's name; disabled menu items were tab
// stops; closing a window dropped keyboard focus on the floor.
test('a career role\'s head is the button, and it says whether it is open', () => {
  const init = html.slice(html.indexOf('function a11yInit()'), html.indexOf('function a11yInit()') + 4000);
  assert.match(init, /querySelector\('\.career-head'\)/);
  assert.match(init, /'aria-expanded', 'false'/);
  assert.match(init, /aria-controls/);
  assert.match(html, /h\.setAttribute\('aria-expanded', r\.classList\.contains\('expanded'\) \? 'true' : 'false'\)/);
});

test('disabled menu items are announced as disabled and are not tab stops', () => {
  const dd = html.slice(html.indexOf('function ddHTML(items)'), html.indexOf('function renderMenus(os)'));
  assert.match(dd, /aria-disabled="true" tabindex="-1"/);
});

test('closing a window hands keyboard focus on, and Esc and Cmd+W close through closeWin', () => {
  const fn = html.slice(html.indexOf('function closeWin(id)'), html.indexOf('function bringToFront(id)'));
  assert.match(fn, /hadFocus/);
  assert.match(fn, /\.focus\(\{ preventScroll: true \}\)/);
  const keys = html.slice(html.indexOf('/* ===== KEYBOARD SHORTCUTS ===== */'), html.indexOf('/* ===== IMPROVED ACCORDION TOGGLE ===== */'));
  assert.doesNotMatch(keys, /topWin\.classList\.remove\('open'\)/);
});

test('text inside a window can be selected and copied', () => {
  assert.match(html, /\.win-body \{[^}]*user-select: text;/);
});

test('a skip link is the first stop, and window titles and section labels are headings', () => {
  const body = html.slice(html.indexOf('<body>'));
  assert.match(body, /^<body>\n<a class="skip-link" href="#win-about"/);
  assert.match(html, /\.skip-link:focus \{ top: 28px; \}/);
  const init = html.slice(html.indexOf('function a11yInit()'), html.indexOf('function a11yInit()') + 4000);
  assert.match(init, /t\.setAttribute\('role', 'heading'\); t\.setAttribute\('aria-level', '2'\);/);
  assert.match(init, /\.about-section-title'\)\.forEach/);
});

test('Appearance and the Chooser work from the keyboard', () => {
  const init = html.slice(html.indexOf('function a11yInit()'), html.indexOf('function a11yInit()') + 5000);
  assert.match(init, /'\.theme-box, \.wp-box, \.skin-chip, \.chooser-row, #get-info-dialog \.gi-close'/);
  assert.match(html, /b\.setAttribute\('aria-pressed', b === box \? 'true' : 'false'\)/);
});
