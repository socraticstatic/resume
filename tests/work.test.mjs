// Show the work: every project on the retro site opens its own window, with a
// real screenshot when one exists; the resume PDF is a real download; wide
// screens open Career beside About on load.
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const dataDir = join(root, '..', 'identity', 'canon');
const hasData = existsSync(join(dataDir, 'projects.json'));

test('every project row opens its own window, and every window exists', () => {
  const rows = [...html.matchAll(/class="project-item" onclick="openWin\('proj-([a-z0-9-]+)'\)"/g)].map((m) => m[1]);
  assert.ok(rows.length >= 15, `project rows found: ${rows.length}`);
  for (const id of rows) assert.ok(html.includes(`id="win-proj-${id}"`), `window for ${id}`);
  assert.ok(!html.includes('onclick="toggleProject(this)"'), 'the accordion is gone');
});

test('project windows carry the screenshot that exists on disk, and nothing else', () => {
  const wins = [...html.matchAll(/id="win-proj-([a-z0-9-]+)"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/g)];
  for (const [block, id] of wins) {
    const onDisk = existsSync(join(root, 'assets', 'work', `${id}.webp`));
    const inHtml = block.includes(`assets/work/${id}.webp`);
    assert.equal(inHtml, onDisk, `${id}: image reference ${inHtml} vs file on disk ${onDisk}`);
  }
  for (const id of ['roots', 'treverity-products', 'ge-fortran']) assert.ok(html.includes(`assets/work/${id}.webp`), `${id} shows its screenshot`);
});

test('the registry drives the project rows and windows', { skip: !hasData && 'identity canon not present' }, () => {
  const registry = JSON.parse(readFileSync(join(dataDir, 'projects.json'), 'utf8'));
  for (const p of registry.projects) {
    assert.equal(html.includes(`id="win-proj-${p.id}"`), !!p.surfaces.retro, `${p.id} window presence matches surfaces.retro`);
  }
});

test('the resume PDF is a real download, and Save as Resume.sit ends in it', () => {
  assert.ok(existsSync(join(root, 'Micah_Boswell_Resume.pdf')), 'PDF in the repo');
  assert.match(html, /<a[^>]+href="Micah_Boswell_Resume\.pdf"[^>]+download/);
  assert.match(html, /function downloadPDF\(\)/);
  const sit = html.slice(html.indexOf('function saveAsSit()'), html.indexOf('/* Chooser:'));
  assert.ok(sit.includes('downloadPDF()'), 'StuffIt dialog hands off to the download');
  assert.ok(html.includes("dd('Print...', exportPDF"), 'Print stays its own menu item');
});

test('every first load opens Appearance; the opening row decides what sits beside About', () => {
  const init = html.slice(html.indexOf('/* ===== INIT ===== */'), html.indexOf('// AFTER DARK: CYBERHACKER'));
  // 2026-12-10: About opened on top of Career and Appearance; tests/opening.test.mjs holds the row
  assert.match(init, /openOpeningRow\(\);[\s\S]*?if \(th && !th\.classList\.contains\('open'\)\) \{\s+openWin\('themes'\);/);
  assert.match(init, /\['about','readme','career','projects','contact','ask','themes'\]/, 'phones open Appearance too');
  // 2026-11-08: at 768 Appearance landed on About and hid it; About stays in front.
  // 2026-12-10: and Appearance no longer hides whole behind it (tests/opening.test.mjs holds the stack)
  assert.match(init, /openingStack\([\s\S]*?bringToFront\('about'\);/);
});

// 2026-12-12 UX pass: the sixteen screenshots (about 850 KB) downloaded with the
// page although they sit in closed windows, and arrived with no size, so an
// opening window jumped as its picture landed.
test('project screenshots carry their size and wait for their window to open', () => {
  const shots = html.match(/<img class="pw-shot"[^>]*>/g) || [];
  assert.ok(shots.length > 0);
  for (const s of shots) assert.match(s, /width="\d+" height="\d+" loading="lazy" decoding="async"/, s);
  const gen = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'sync-projects.mjs'), 'utf8');
  assert.match(gen, /loading="lazy" decoding="async"/, 'the generator writes the same tag');
});

test('the page and the PDF give email and links, never a phone number', () => {
  assert.doesNotMatch(html, /\b\d{3}[-. ]\d{3}[-. ]\d{4}\b|href="tel:/);
  let pdf;
  try { pdf = execFileSync('pdftotext', [join(root, 'Micah_Boswell_Resume.pdf'), '-'], { encoding: 'utf8' }); } catch { return; } // no pdftotext here
  assert.doesNotMatch(pdf, /\(?\d{3}\)?[-. ]\d{3}[-. ]\d{4}/);
});
