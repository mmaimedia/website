import test from 'node:test';
import assert from 'node:assert/strict';
import { GENESIS, load, MARIO, multiplyRace, NES, SONIC, split, ticksPerFrame } from '../src/algo/frameBudget.ts';
import { fits, GOAL, MAX, most, outcome, START, summary, verdict } from '../src/experiments/could-the-nes-run-sonic-the-hedgehog/rules.ts';
import { CURVED, RAMPS, walk } from '../src/experiments/could-the-nes-run-sonic-the-hedgehog/track.ts';

test("the video's numbers", () => {
  const near = (value: number, video: number) => Math.abs(value - video) / video < 0.01;
  const checks: [string, boolean][] = [
    [`Mario ${MARIO} and Sonic ${SONIC} pixels a frame (video: 3.5 and 6)`, MARIO === 3.5 && SONIC === 6],
    [`NES ${ticksPerFrame(NES)} ticks a frame (video: about 30,000)`, near(ticksPerFrame(NES), 30000)],
    [`Genesis ${ticksPerFrame(GENESIS)} ticks a frame (video: about 128,000)`, near(ticksPerFrame(GENESIS), 128000)],
    [`Genesis multiply ${GENESIS.multiply} ticks (video: 70 at most)`, GENESIS.multiply === 70],
    [`${multiplyRace().toFixed(1)} Genesis multiplications to one on the NES (video: about nine)`, Math.round(multiplyRace()) === 9],
  ];
  for (const [words, ok] of checks) console.log(`${ok ? 'PASS' : 'FAIL'} ${words}`);
  for (const [words, ok] of checks) assert.ok(ok, words);
});

test('two multiplications a runner: speed x cosine across, speed x sine up', () => {
  const flat = split(SONIC, 0);
  assert.deepEqual([flat.across, flat.up], [6, 0]);
  const steep = split(SONIC, 32);
  assert.ok(Math.abs(steep.across - steep.up) < 1e-9 && Math.abs(Math.hypot(steep.across, steep.up) - SONIC) < 1e-9);
  assert.equal(load(GENESIS, 1).slopes, 2 * 70);
  assert.equal(load(NES, 1).slopes, 2 * 2 * 140);
});

test('the goal needs the shortcut, and even that has a limit', () => {
  assert.ok(fits({ runners: START, table: false }));
  assert.ok(most(false) < GOAL && most(true) >= GOAL && most(true) < MAX, `${most(false)} on curves, ${most(true)} on ramps`);
  assert.ok(load(GENESIS, MAX).share < 0.5);
  assert.equal(load(NES, GOAL).wait, 2);
  assert.equal(outcome({ runners: GOAL, table: true }), 'win');
  assert.equal(outcome({ runners: most(false), table: false }), 'draw');
  assert.equal(outcome({ runners: GOAL, table: false }), 'lose');
  assert.equal(outcome({ runners: MAX, table: true }), 'lose');
  assert.match(verdict({ runners: GOAL, table: false }), /slows down/);
  assert.match(summary({ runners: GOAL, table: true }), /20 runners on the NES on ramps with no loop: it used 97%.*with 24%/);
});

test('the ramps use five slopes; the curves and loop use many', () => {
  const kinds = (points: [number, number][]) => new Set(walk(points).map((s) => s.angle)).size;
  assert.equal(kinds(RAMPS), 5);
  assert.ok(kinds(CURVED) > 100);
});
