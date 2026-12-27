import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/data/topics.ts';
import { cabinets, playLane, watchLane, withDemos } from '../src/lib/topics.ts';

/** The launch line-up, so these tests do not change when a demo is added. */
const LAUNCH = withDemos(TOPICS, { smoke: { date: '2026-12-22' }, 'boss-order': { date: '2026-12-21' } });

test('playable cabinets lead by video release, then the other videos newest first', () => {
  const order = cabinets(LAUNCH);
  assert.deepEqual(order.slice(0, 3).map((t) => t.slug), ['smoke', 'boss-order', 'world-map']);
  assert.equal(order.length, TOPICS.length);
});

test('a new demo for an old video takes its place by release date', () => {
  const next = withDemos(LAUNCH, { 'item-odds': { date: '2027-01-10', title: 'Roll for items' } });
  assert.deepEqual(playLane(next).map((t) => t.slug), ['smoke', 'boss-order', 'item-odds']);
  assert.equal(playLane(next)[2].title, 'Roll for items');
});

test('PLAY holds only playable topics; WATCH holds every full video, newest first', () => {
  assert.deepEqual(playLane(LAUNCH).map((t) => t.slug), ['smoke', 'boss-order']);
  const watch = watchLane(LAUNCH);
  assert.equal(watch.length, TOPICS.length);
  assert.deepEqual(watch.slice(0, 3).map((t) => t.slug), ['smoke', 'world-map', 'boss-order']);
});

test('entries are well formed: unique slugs and videos, signs that fit, real dates', () => {
  const ids = TOPICS.flatMap((t) => [t.video.id, ...t.shorts.map((s) => s.id)]);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(TOPICS.map((t) => t.slug)).size, TOPICS.length);
  for (const t of TOPICS) {
    assert.match(t.slug, /^[a-z0-9-]+$/);
    assert.ok(t.sign.length <= 10, t.sign);
    for (const d of [t.videoDate]) assert.ok(!Number.isNaN(Date.parse(d)), d);
  }
  for (const id of ids) assert.match(id, /^[\w-]{11}$/);
});
