import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSSES } from '../src/algo/megaman6.ts';
import { perfectOrder, tally, weaknessFights } from '../src/algo/bossOrder.ts';
import { gap, NUDGE, plume, stir, tune } from '../src/algo/plume.ts';

test('Mega Man 6: exactly 8 of 40,320 orders are perfect', () => {
  const t = tally(BOSSES);
  assert.equal(t.reduce((a, b) => a + b, 0), 40320);
  assert.equal(t[7], 8);
  assert.equal(t[0], 0);
});

test('the weakness chart is the single loop the video shows', () => {
  assert.deepEqual(perfectOrder(BOSSES, 'Blizzard Man').map((n) => n.replace(' Man', '')), ['Blizzard', 'Plant', 'Tomahawk', 'Yamato', 'Knight', 'Centaur', 'Wind', 'Flame']);
  for (const b of BOSSES) assert.equal(weaknessFights(BOSSES, perfectOrder(BOSSES, b.name)).length, 7);
  assert.equal(weaknessFights(BOSSES, []).length, 0);
});

test('a 0.001 nudge starts invisible and ends up plain to see', () => {
  const a = plume(90, 76);
  const b = plume(90, 76, NUDGE);
  for (let i = 0; i < 100; i++) (a.step(), b.step());
  assert.ok(gap(a, b) < 0.01, `early ${gap(a, b)}`);
  for (let i = 0; i < 1000; i++) (a.step(), b.step());
  assert.ok(gap(a, b) > 0.1, `late ${gap(a, b)}`);
});

test('hard stirring, bad input and extreme settings never break the smoke', () => {
  for (const [s, e] of [[0, 0.6], [1, 0], [1, 0.6]]) {
    const r = plume(60, 46);
    tune(r, s, e);
    for (let i = 0; i < 300; i++) {
      stir(r, Math.random() * 1.4 - 0.2, Math.random() * 1.4 - 0.2, 1e6 * (Math.random() - 0.5), i % 50 ? -80 : NaN);
      r.step();
    }
    assert.ok(r.g.d.every(Number.isFinite) && r.g.u.every(Number.isFinite), `${s} ${e}`);
  }
});

test('a long live run keeps no history', () => {
  const r = plume(40, 46);
  for (let i = 0; i < 200; i++) r.step();
  assert.equal(r.frames.length, 1);
});
