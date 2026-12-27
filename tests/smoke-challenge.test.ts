import test from 'node:test';
import assert from 'node:assert/strict';
import { gap, NUDGE, plume, stir, tune } from '../src/algo/plume.ts';
import { CALM, ease, MAX_SWIRL, outcome, RAMP_SECONDS, SECONDS, STEPS_PER_SECOND } from '../src/experiments/smoke/challenge.ts';

/** Sets the sliders after `wait` seconds (the tank follows slowly), or only sends a gust a second. */
function run(swirl: number, { wait = 0, gusts = false, w = 36, h = 46 } = {}) {
  const [a, b] = [plume(w, h), plume(w, h, NUDGE)];
  let tank = { ...CALM } as { stickiness: number; swirl: number };
  for (let steps = 1; ; steps++) {
    tank = ease(tank, gusts || steps <= wait * STEPS_PER_SECOND ? CALM : { stickiness: 0, swirl });
    for (const r of [a, b]) {
      tune(r, tank.stickiness, tank.swirl);
      if (gusts && !(steps % STEPS_PER_SECOND)) stir(r, 0.5, 0.5, 5, -1.5);
      r.step();
    }
    const end = outcome(gap(a, b), steps);
    if (end) return { end, seconds: steps / STEPS_PER_SECOND };
  }
}

test('smoke challenge: maxed sliders win, but not at once, on a small and a phone grid', () => {
  for (const size of [{}, { w: 60, h: 76 }]) {
    const { end, seconds } = run(MAX_SWIRL, size);
    assert.equal(end, 'win');
    assert.ok(seconds > RAMP_SECONDS, `${seconds}`);
  }
});
test('smoke challenge: a few seconds of looking first still leaves time', () => assert.equal(run(MAX_SWIRL, { wait: 5 }).end, 'win'));
test('smoke challenge: waiting, or only gusts, loses', () => {
  assert.deepEqual(run(0, { wait: SECONDS }), { end: 'lose', seconds: SECONDS });
  assert.deepEqual(run(0, { gusts: true }), { end: 'lose', seconds: SECONDS });
});
