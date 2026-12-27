import test from 'node:test';
import assert from 'node:assert/strict';
import { EQ, throwerAgainst } from '../src/algo/fireball.ts';
import { jumpRate, play, ROUNDS, score, summary, type Move, type Round } from '../src/experiments/mind-games/rules.ts';

/** A repeatable random number source. */
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function match(choose: (round: number, random: () => number) => Move, seed: number, rounds = ROUNDS) {
  const random = seeded(seed);
  const mine = seeded(seed * 7919 + 1);
  const history: Round[] = [];
  for (let i = 0; i < rounds; i++) history.push(play(history, choose(i, mine), random));
  return history;
}
/** Average points a round over many matches. */
const average = (choose: Parameters<typeof match>[0]) => {
  let sum = 0;
  for (let s = 1; s <= 400; s++) sum += score(match(choose, s * 101));
  return sum / (400 * ROUNDS);
};

test("the video's numbers: throw half the time, jump one time in four, a fair game", () => {
  const ok = EQ.fireball === 0.5 && EQ.jump === 0.25 && EQ.value === 0 && throwerAgainst(EQ.jump).every((v) => v === 0);
  console.log(`${ok ? 'PASS' : 'FAIL'} fireball ${EQ.fireball}, jump ${EQ.jump}, average ${EQ.value}`);
  assert.ok(ok);
});

test('a match finishes and every round scores from the video points', () => {
  const h = match((i) => (i % 4 ? 'stay' : 'jump'), 5);
  assert.equal(h.length, ROUNDS);
  assert.equal(jumpRate(h), 0.25);
  assert.ok(h.every((r) => [3, -1, -3, 1].includes(r.points)));
  assert.match(summary(h), /jumping 25% of the time/);
});

test('a habit is learned and punished', () => {
  assert.ok(average(() => 'jump') < -2, 'always jump');
  assert.ok(average(() => 'stay') < -0.8, 'never jump');
  assert.ok(average((i) => (i % 2 ? 'stay' : 'jump')) < -1.2, 'every other round');
  assert.ok(average((i) => (i % 4 ? 'stay' : 'jump')) < -0.5, 'one in four, but on a rhythm');
});

test('jumping one time in four at random cannot be read; guessing fifty-fifty can', () => {
  const mix = average((_, random) => (random() < EQ.jump ? 'jump' : 'stay'));
  const coin = average((_, random) => (random() < 0.5 ? 'jump' : 'stay'));
  assert.ok(Math.abs(mix) < 0.1, `mix ${mix}`);
  assert.ok(coin < -0.2, `coin ${coin}`);
});

test('the rival never sees the move being made', () => {
  const h = match(() => 'jump', 3, 6);
  const a = play(h, 'jump', seeded(9));
  const b = play(h, 'stay', seeded(9));
  assert.deepEqual([a.rival, a.guess], [b.rival, b.guess]);
});
