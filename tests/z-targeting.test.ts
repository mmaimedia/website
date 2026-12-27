import test from 'node:test';
import assert from 'node:assert/strict';
import { choose, len, lockedStep, RADIUS, sub } from '../src/algo/lockon.ts';
import { distance, done, drift, move, newLap, outcome, summary, TARGET, TIDY, type Lap } from '../src/experiments/z-targeting/rules.ts';

const walk = (lap: Lap, stick: (lap: Lap) => [number, number], max = 2000) => {
  for (let i = 0; i < max && !done(lap); i++) move(lap, ...stick(lap));
  return lap;
};
/** By hand: whichever of the eight directions is nearest to going round, leaning back toward the circle. */
const byHand = (lap: Lap): [number, number] => {
  const x = lap.pos[0] - TARGET[0];
  const z = lap.pos[2] - TARGET[2];
  const r = Math.hypot(x, z);
  return [Math.round(-z / r - (x / r) * (r - RADIUS)), Math.round(x / r - (z / r) * (r - RADIUS))];
};

test("the video's drift: straight quarter-meter steps go from 5 m out to almost 5.8 in one lap", () => {
  const { end } = drift();
  const ok = end > 5.75 && end < 5.8;
  console.log(`${ok ? 'PASS' : 'FAIL'} drift after one lap ${end.toFixed(3)} m (video: almost 5.8)`);
  assert.ok(ok);
});

test('the cone, then closest: the enemy ahead and to the right, not the nearer one to the side', () => {
  assert.equal(choose().key, 'right');
  assert.equal(len(sub(TARGET, [0, 0, 0])), 5);
});

test('locked on, holding one direction finishes a lap without leaving the 5 m line', () => {
  for (const side of [1, -1]) {
    const lap = walk(newLap(true), () => [side, 0]);
    assert.ok(done(lap));
    assert.ok(lap.off < 1e-9, `${lap.off}`);
  }
});

test('locked on, up and down change the distance', () => {
  assert.ok(distance(walk(newLap(true), () => [0, 1], 4)) - 4 < 1e-9);
  assert.ok(len(sub(lockedStep([0, 0, 0], TARGET, 0, -1), TARGET)) > 5);
});

test('by hand a lap can be finished, less exactly; one held direction never does', () => {
  const lap = walk(newLap(false), byHand);
  assert.ok(done(lap));
  assert.ok(lap.off > 0.05 && lap.off < 1, `${lap.off}`);
  assert.ok(!done(walk(newLap(false), () => [1, 0])));
  assert.match(summary(lap, walk(newLap(true), () => [1, 0])), /Locked on: 0\.00 m.*5\.8 m/);
});

test('walking straight at the target never breaks the position', () => {
  for (const locked of [true, false]) assert.ok(walk(newLap(locked), () => (locked ? [0, 1] : [0.6, 0.8]), 100).pos.every(Number.isFinite));
});

test('a sloppy first lap does not win, however good the locked lap', () => {
  const locked = walk(newLap(true), () => [1, 0]);
  assert.equal(outcome(walk(newLap(false), byHand), locked), 'win');
  // round a square: to its corners, well off the circle
  const corners = [[6, -6], [6, 6], [-6, 6], [-6, -6], [6, -6]];
  let next = 0;
  const sloppy = walk(newLap(false), (lap) => {
    const [dx, dz] = [TARGET[0] + corners[next][0] - lap.pos[0], TARGET[2] + corners[next][1] - lap.pos[2]];
    if (Math.hypot(dx, dz) < 1 && next < corners.length - 1) next++;
    return [Math.sign(Math.round(dx)), Math.sign(Math.round(dz))];
  });
  assert.ok(sloppy.off > TIDY, `${sloppy.off}`);
  assert.equal(outcome(sloppy, locked), 'lose');
});
