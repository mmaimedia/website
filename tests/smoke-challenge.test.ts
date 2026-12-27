import test from 'node:test';
import assert from 'node:assert/strict';
import { gap, NUDGE, plume, stir, tune } from '../src/algo/plume.ts';
import { CALM, outcome, SECONDS, STEPS_PER_SECOND } from '../src/experiments/smoke/challenge.ts';

/** Leaves the twins calm for 3 seconds, then turns the swirl up to `swirl` (stickiness to 0) or sends a gust a second. */
function run(swirl: number, gusts = false) {
  const [a, b] = [plume(36, 46), plume(36, 46, NUDGE)];
  for (let steps = 1; ; steps++) {
    const calm = steps <= 3 * STEPS_PER_SECOND;
    for (const r of [a, b]) {
      tune(r, calm || gusts ? CALM.stickiness : 0, calm ? CALM.swirl : swirl);
      if (gusts && !(steps % STEPS_PER_SECOND)) stir(r, 0.5, 0.5, 5, -1.5);
      r.step();
    }
    const end = outcome(gap(a, b), steps);
    if (end) return { end, seconds: steps / STEPS_PER_SECOND };
  }
}

test('smoke challenge: turning the swirl up in time wins', () => assert.equal(run(0.6).end, 'win'));
test('smoke challenge: waiting, or only gusts, loses', () => {
  assert.deepEqual(run(0), { end: 'lose', seconds: SECONDS });
  assert.deepEqual(run(0, true), { end: 'lose', seconds: SECONDS });
});
