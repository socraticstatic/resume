// The published site is built by scripts/build-site.mjs: the resume as
// committed, minus the workshop (tests, scripts, plans). The date plays no
// part. A December pause was built on 2026-11-25 and called off on 2026-11-30
// before it ever ran (Micah: "Let's not pause sites tomorrow").
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// SITE_NOW was the old build's clock. It is passed here so that a build which
// still listened to it would fail these tests.
function build(nowIso) {
  const out = mkdtempSync(join(tmpdir(), 'resume-site-'));
  const env = { ...process.env };
  if (nowIso) env.SITE_NOW = nowIso; else delete env.SITE_NOW;
  const log = execFileSync('node', ['scripts/build-site.mjs', out], { cwd: root, env, encoding: 'utf8' });
  return { out, log };
}

function files(dir, base = dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p, base) : [p.slice(base.length + 1)];
  });
}

for (const when of [undefined, '2026-12-01T06:00:00Z', '2026-12-15T18:00:00Z', '2027-09-01T00:00:00Z']) {
  test(`${when || 'today'}: the resume and its PDF are published`, () => {
    const { out, log } = build(when);
    assert.match(log, /full/);
    assert.ok(existsSync(join(out, 'Micah_Boswell_Resume.pdf')));
    assert.equal(readFileSync(join(out, 'index.html'), 'utf8'), readFileSync(join(root, 'index.html'), 'utf8'));
    assert.ok(existsSync(join(out, 'analytics-pageview.js')));
    assert.ok(existsSync(join(out, 'assets/fonts/Charcoal.ttf')));
    assert.ok(!existsSync(join(out, '404.html')), 'no pause page stands in for missing paths');
  });
}

test('the site leaves out the workshop: tests, scripts, plans, dotfiles', () => {
  const { out } = build();
  const list = files(out);
  for (const f of list) assert.doesNotMatch(f, /^(tests|scripts|docs)\/|^\.|\/\.|^CLAUDE\.md$|^package\.json$/, f);
});

test('nothing in the published resume can pause it', () => {
  const page = readFileSync(join(root, 'index.html'), 'utf8');
  assert.doesNotMatch(page, /pauseIfDue|rp-dialog|rp-lock|pause=preview/);
  const script = readFileSync(join(root, 'scripts/build-site.mjs'), 'utf8');
  assert.doesNotMatch(script, /Date\.UTC|SITE_NOW|pausePage/);
  const flow = readFileSync(join(root, '.github/workflows/pages.yml'), 'utf8');
  assert.doesNotMatch(flow, /schedule:|cron:/, 'no scheduled build');
});
