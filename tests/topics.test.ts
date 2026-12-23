import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/data/topics.ts';
import { cabinets, featured } from '../src/lib/topics.ts';

test('smoke is featured at launch and leads the arcade, then the other playable, then videos newest first', () => {
  assert.equal(featured(TOPICS).slug, 'smoke');
  const order = cabinets(TOPICS);
  assert.deepEqual(order.slice(0, 3).map((t) => t.slug), ['smoke', 'boss-order', 'world-map']);
  assert.equal(order.length, TOPICS.length);
});

test('an old video given a new experiment takes over the homepage', () => {
  const next = TOPICS.map((t) => (t.slug === 'item-odds' ? { ...t, experiment: { id: 'smoke' as const, date: '2027-01-10' } } : t));
  assert.equal(featured(next).slug, 'item-odds');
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
