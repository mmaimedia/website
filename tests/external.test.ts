import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openOutside } from '../src/lib/external.ts';

const open = (tag: string) => openOutside(tag, 'mmai.media');

test('links that leave the site open in a new tab', () => {
  assert.equal(open('<a class="tv" href="https://www.youtube.com/watch?v=x">'), '<a target="_blank" rel="noopener" class="tv" href="https://www.youtube.com/watch?v=x">');
  assert.equal(open('<a href="https://x.itch.io/" rel="nofollow">'), '<a target="_blank" href="https://x.itch.io/" rel="nofollow">');
});

test('our own pages, mail and links with a target stay as they are', () => {
  for (const tag of ['<a href="/play/smoke/">', '<a href="https://mmai.media/#join">', '<a href="mailto:info@mmai.media">', '<a href="https://ico.org.uk" target="_blank">', '<article href="https://x.com">']) assert.equal(open(tag), tag);
});
