import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/data/topics.ts';
import { cabinets } from '../src/lib/topics.ts';

test('smoke leads the arcade at launch, then the other playable, then videos newest first', () => {
  const order = cabinets(TOPICS);
  assert.deepEqual(order.slice(0, 3).map((t) => t.slug), ['smoke', 'boss-order', 'world-map']);
  assert.equal(order.length, TOPICS.length);
});

test('an old video given a new experiment becomes the first cabinet', () => {
  const next = TOPICS.map((t) => (t.slug === 'item-odds' ? { ...t, experiment: { id: 'smoke' as const, date: '2027-01-10' } } : t));
  assert.equal(cabinets(next)[0].slug, 'item-odds');
  assert.equal(cabinets(next)[1].slug, 'smoke');
});

test('entries are well formed: unique slugs and videos, signs that fit, real dates', () => {
  const ids = TOPICS.flatMap((t) => [t.video.id, ...t.shorts.map((s) => s.id)]);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(TOPICS.map((t) => t.slug)).size, TOPICS.length);
  for (const t of TOPICS) {
    assert.match(t.slug, /^[a-z0-9-]+$/);
    assert.ok(t.sign.length <= 10, t.sign);
    for (const d of [t.videoDate, t.experiment?.date]) if (d) assert.ok(!Number.isNaN(Date.parse(d)), d);
  }
  for (const id of ids) assert.match(id, /^[\w-]{11}$/);
});
