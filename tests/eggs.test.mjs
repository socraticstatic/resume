// The eggs that no menu lists: each word is wired to an answer, and no menu gives one away.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const hidden = ['batty', 'wizardry', 'durandal', 'uridium', 'socrates'];
const typed = Object.fromEntries([...html.matchAll(/^    (\w+):\s+\[((?:'\w',?)+)\],$/gm)].map((m) => [m[1], m[2].replace(/[',]/g, '')]));

for (const word of hidden) {
  test(`typing ${word} does something`, () => {
    assert.equal(typed[word], word);
    assert.match(html, new RegExp(`case '${word}':`));
  });
}

test('no menu or registry line gives a hidden one away', () => {
  for (const line of html.split('\n').filter((l) => /Easter Eggs\.\.\.|Easter egg registry/.test(l))) {
    for (const word of hidden) assert.doesNotMatch(line, new RegExp(word, 'i'));
  }
});

test('no word is cut short by another that ends inside it', () => {
  for (const a of Object.values(typed)) for (const b of Object.values(typed)) if (a !== b) assert.ok(!a.includes(b), `${b} fires inside ${a}`);
});
