import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const root = new URL('../src/experiments/', import.meta.url);
const folders = readdirSync(root, { withFileTypes: true }).filter((f) => f.isDirectory()).map((f) => f.name);

for (const slug of folders)
  test(`demo ${slug} is complete, so it can register itself`, async () => {
    assert.match(slug, /^[a-z0-9-]+$/);
    for (const file of ['demo.ts', 'Stage.astro', 'play.ts', 'attract.ts']) assert.ok(existsSync(new URL(`${slug}/${file}`, root)), `src/experiments/${slug}/${file} is missing`);
    const { demo } = await import(new URL(`${slug}/demo.ts`, root).href);
    assert.match(demo.date, /^\d{4}-\d\d-\d\d$/);
    assert.ok(!Number.isNaN(Date.parse(demo.date)), demo.date);
    assert.match(readFileSync(new URL(`${slug}/play.ts`, root), 'utf8'), /export const mount\b/);
    // one layout and one end screen for every cabinet
    assert.match(readFileSync(new URL(`${slug}/Stage.astro`, root), 'utf8'), /<DemoFrame /, 'Stage.astro must use DemoFrame');
    assert.match(readFileSync(new URL(`${slug}/play.ts`, root), 'utf8'), /= ending\(root,/, 'play.ts must end with the shared end screen');
    assert.match(readFileSync(new URL(`${slug}/attract.ts`, root), 'utf8'), /export const scene\b/);
  });

test('a demo page links its video once: a card, a top banner on phones, only Shorts below', () => {
  const src = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
  const frame = src('components/DemoFrame.astro');
  assert.equal(frame.match(/<a class="demo-video" href=\{watchUrl\(topic\.video\.id\)\}/g)?.length, 1);
  assert.ok(frame.indexOf('<a class="demo-video"') < frame.indexOf('class="demo-play"'), 'first in tab order, as it is at the top on phones');
  assert.match(frame, /@media \(max-width: 760px\), \(max-height: 500px\) and \(pointer: coarse\) \{/);
  assert.match(frame, /\.demo-video \{ position: fixed; inset: 0 0 auto;/);
  assert.match(frame, /body:has\(\.demo-video\) \{ padding-top: var\(--banner\); \}/);
  assert.match(frame, /scroll-padding-top: calc\(var\(--banner\)/, 'focus and the end screen stay clear of the banner');
  assert.match(src('pages/play/[slug].astro'), /shortsOnly=\{!!topic\.experiment\}/);
});

test('only the title and goal line are above the game, so phones show it at once', () => {
  const frame = readFileSync(new URL('../src/components/DemoFrame.astro', import.meta.url), 'utf8');
  const top = frame.slice(frame.indexOf('<header>'), frame.indexOf('</header>'));
  assert.equal(top.match(/<p /g)?.length, 2, 'brand (hidden on phones) and goal only');
  assert.match(frame, /\.demo-brand \{ display: none; \}/);
  assert.ok(frame.indexOf('class="demo-how"') > frame.indexOf('class="demo-info"'), 'how is beside or below the game');
});

// plain words: jargon a child would not know never comes back into what a player reads
test('demo pages use plain words', () => {
  const root = new URL('../src/experiments/', import.meta.url);
  for (const dir of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()))
    for (const file of ['demo.ts', 'Stage.astro']) {
      const text = readFileSync(new URL(`${dir.name}/${file}`, root), 'utf8').split('<style')[0];
      assert.doesNotMatch(text, /nobody can exploit|multiplication|probabilit|confidence cut-off|in your browser|fluid simulation/i, `${dir.name}/${file}`);
    }
});
