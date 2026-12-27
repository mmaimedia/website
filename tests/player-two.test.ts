import test from 'node:test';
import assert from 'node:assert/strict';
import { confidenceOf, CUTOFF, kevPick, MOMENTS, rulesPick, teammate } from '../src/algo/playerTwo.ts';
import { HEARTS, LEVEL, NEIGHBOURS, outcome, play, START, summary, type State } from '../src/experiments/player-two/rules.ts';

test("the recorded confidences follow from the recorded probabilities, and the video's cut-off splits them", () => {
  for (const [i, m] of MOMENTS.entries()) {
    const ps = m.options.map((o) => o.p);
    const got = confidenceOf(ps);
    const ok = Math.abs(got - m.confidence) < 0.015;
    console.log(`${ok ? 'PASS' : 'FAIL'} moment ${i + 1}: confidence ${got.toFixed(3)} (recorded ${m.confidence})`);
    assert.ok(ok);
    assert.ok(Math.abs(ps.reduce((a, b) => a + b) - 1) < 0.001);
  }
  assert.equal(CUTOFF, 0.56);
  assert.deepEqual(MOMENTS.map((m) => teammate(m, CUTOFF).by), ['rules', 'rules', 'rules', 'kev', 'kev', 'kev']);
});

test('the plain rules choose what the rules chose wherever that was recorded', () => {
  for (const m of MOMENTS) if (m.rulesPicked !== undefined) assert.equal(rulesPick(m), m.rulesPicked);
  assert.deepEqual(MOMENTS.map(kevPick), [0, 0, 0, 0, 0, 0]);
});

test('the places match the distances in the words', () => {
  const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const m of MOMENTS)
    for (const o of m.options) {
      const px = /(\d+) dots( from you| from them)?/.exec(o.words);
      if (!px || px[2] === ' from them') continue;
      assert.ok(Math.abs(far(px[2] ? m.p1 : m.p2, o.at) - Number(px[1])) < 2, o.words);
    }
});

/** Best reachable result from `s`, trying every job. */
function best(s: State, cutoff: number): State | undefined {
  if (outcome(s)) return outcome(s) === 'win' ? s : undefined;
  let found: State | undefined;
  for (let i = 0; i < LEVEL[s.step].options.length; i++) {
    const got = best(play(s, i, cutoff).next, cutoff);
    if (got && (!found || got.saved > found.saved)) found = got;
  }
  return found;
}

test('it can be finished with every neighbour home, at any cut-off', () => {
  assert.equal(NEIGHBOURS, 3);
  for (const cutoff of [0, 0.32, 0.5, CUTOFF, 0.68, 0.75, 1]) assert.equal(best(START, cutoff)?.saved, NEIGHBOURS, `cut-off ${cutoff}`);
});

test('costs: doubling up, a missed monster, and a neighbour left behind', () => {
  const at = (step: number) => ({ ...START, step });
  assert.equal(play(at(0), 1, CUTOFF).next.you, HEARTS - 1);
  const crowded = play(at(1), 3, CUTOFF).next;
  assert.deepEqual([crowded.you, crowded.mate, crowded.saved], [HEARTS - 1, HEARTS - 1, 1]);
  const last = play(at(2), 0, CUTOFF).next;
  assert.deepEqual([last.saved, outcome(last)], [0, 'draw']);
});

test('pressing one number all the way does not win at the recorded cut-off', () => {
  for (const key of [0, 1]) {
    // only keys 1 and 2 answer in every moment
    let s = START;
    while (!outcome(s)) s = play(s, key, CUTOFF).next;
    assert.notEqual(outcome(s), 'win', `key ${key + 1}`);
  }
});

test('guessing is not enough', () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let wins = 0;
  for (let n = 0; n < 1000; n++) {
    let s = START;
    while (!outcome(s)) s = play(s, Math.floor(random() * LEVEL[s.step].options.length), CUTOFF).next;
    if (outcome(s) === 'win') wins++;
    assert.ok(summary(s).endsWith('?'));
  }
  console.log(`random play wins ${wins} of 1000`);
  assert.ok(wins < 300);
});
