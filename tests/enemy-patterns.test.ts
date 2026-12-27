import test from 'node:test';
import assert from 'node:assert/strict';
import { toyDie, toyNext, toyPeriod, toyRoll, toySequence } from '../src/algo/toyRng.ts';
import { HALF, moveFor, MOVES, ROUNDS, scores, SEED, summary, TURNS } from '../src/experiments/enemy-patterns/rules.ts';

test("the video's numbers: seed 7 rolls 11, 9, 14, 8, 9 and the rule visits all 100 values", () => {
  const rolls = TURNS.slice(0, 5).map((t) => t.roll);
  const ok = String(rolls) === '11,9,14,8,9' && String(toyDie(3, 5)) === '15,16,5,3,8' && toyPeriod(SEED) === 100;
  console.log(`${ok ? 'PASS' : 'FAIL'} seed ${SEED} rolls ${rolls.join(', ')}; period ${toyPeriod(SEED)}`);
  assert.ok(ok);
  assert.deepEqual(toySequence(5), [42, 89, 76, 3, 70]);
});

test('the rule calls every move; one repeated guess does not', () => {
  assert.equal(TURNS.length, ROUNDS);
  const known = TURNS.map((t) => moveFor(toyRoll(toyNext(t.before))));
  assert.deepEqual(scores(known), { blind: HALF, ruled: HALF });
  for (const m of MOVES) {
    const s = scores(Array(ROUNDS).fill(m));
    assert.ok(s.blind < HALF && s.ruled < HALF, m);
  }
  assert.match(summary(known), /3 of 3 moves with no rule, and 3 of 3/);
});

test('over the full cycle each move comes up one time in four', () => {
  const moves = toySequence(101, SEED).slice(1).map((n) => moveFor(toyRoll(n)));
  for (const m of MOVES) assert.equal(moves.filter((x) => x === m).length, 25, m);
});
