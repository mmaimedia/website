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
