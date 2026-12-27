import test from 'node:test';
import assert from 'node:assert/strict';
import { blank, cyclesPerFrame, GENESIS, MARIO, NES, SONIC } from '../src/algo/frameBudget.ts';
import { best, keepsUp, limit, outcome, over, run, RUNS, summary, used, verdict } from '../src/experiments/could-the-nes-run-sonic-the-hedgehog/rules.ts';

test("the video's numbers: Mario 3.5 pixels a frame, Sonic 6", () => {
  const ok = MARIO === 3.5 && SONIC === 6;
  console.log(`${ok ? 'PASS' : 'FAIL'} Mario ${MARIO} px a frame, Sonic ${SONIC}`);
  assert.ok(ok);
  assert.equal(cyclesPerFrame(NES), 29781);
  assert.equal(cyclesPerFrame(GENESIS), 128006);
});

test('a screen keeps up to one column a frame and no further', () => {
  assert.equal(limit(NES), 8);
  assert.equal(limit(GENESIS), 16);
  assert.ok(keepsUp(NES, MARIO) && keepsUp(NES, SONIC));
  assert.ok(blank(run(NES, 8.5), NES) > 0);
  assert.equal(blank(run(GENESIS, 8.5), GENESIS), 0);
  assert.equal(blank(run(NES, 20, 10_000), NES), NES.width);
  assert.equal(used(NES, SONIC), 75);
  assert.match(verdict(10), /Genesis kept up/);
  assert.match(verdict(17), /both ran into blank/);
});

test(`the game can be finished within ${RUNS} runs`, () => {
  assert.ok(!over([]) && !over([6, 12]));
  assert.ok(over([8]));
  assert.equal(outcome([12, 6, 9, 8]), 'win');
  assert.equal(outcome([6, 20, 20, 20]), 'draw');
  assert.equal(outcome([3.5, 12, 12, 12]), 'lose');
  assert.equal(best([12]), 0);
  assert.match(summary([6]), /kept up at 6 pixels a frame in 1 run\./);
});
