import test from 'node:test';
import assert from 'node:assert/strict';
import { alwaysGrab, GRAB, PAYOFFS, playRepeated, scripted, SHARE, titForTat, type Move } from '../src/algo/retaliation.ts';
import { BEST_SCORE, game, MATES, play, ROUNDS, score, shuffle, summary, TIT_FOR_TAT_SCORE, TOTAL_ROUNDS } from '../src/experiments/retaliation/rules.ts';

/** A repeatable random number source. */
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

test("the video's numbers: 4 to 9 against a grabber, 15 each between two tit-for-tats, 14 each after one grab", () => {
  const vsGrabber = playRepeated(titForTat, alwaysGrab, ROUNDS);
  const mutual = playRepeated(titForTat, titForTat, ROUNDS);
  const echo = playRepeated(titForTat, scripted([SHARE, SHARE, GRAB, SHARE, SHARE]), ROUNDS);
  const got = JSON.stringify([PAYOFFS, vsGrabber, mutual, echo]);
  const ok = got === JSON.stringify([[[[3, 3], [0, 5]], [[5, 0], [1, 1]]], [4, 9], [15, 15], [14, 14]]);
  console.log(`${ok ? 'PASS' : 'FAIL'} against a grabber ${vsGrabber}, two tit-for-tats ${mutual}, one grab ${echo}`);
  assert.ok(ok);
});

test('a game finishes: three teammates of five rounds, each starting fresh', () => {
  const h = game(() => GRAB);
  assert.equal(h.length, TOTAL_ROUNDS);
  assert.deepEqual([...new Set(h.map((r) => r.mate))], [...MATES]);
  // every match opens without memory of the last one
  assert.deepEqual([0, 5, 10].map((i) => h[i].them), [GRAB, SHARE, SHARE]);
  assert.equal(score(h), 23);
  assert.equal(score(game(() => SHARE)), 30);
  assert.match(summary(h), /scored 23 of a possible 39/);
});

test('the teammate never sees the move being made', () => {
  const h = game(() => SHARE).slice(0, 8);
  assert.equal(play(MATES, h, SHARE).them, play(MATES, h, GRAB).them);
});

test('the scores to beat do not depend on the order of the teammates', () => {
  assert.equal(TIT_FOR_TAT_SCORE, 34);
  assert.equal(BEST_SCORE, 39);
  for (let s = 1; s <= 30; s++) {
    const order = shuffle(seeded(s * 101));
    assert.equal(new Set(order).size, MATES.length);
    assert.equal(score(game((m) => titForTat(m.map((r) => r.you), m.map((r) => r.them)), order)), TIT_FOR_TAT_SCORE);
  }
});

test('guessing is not enough: coin flips fall well short of tit-for-tat', () => {
  const random = seeded(7);
  let sum = 0;
  for (let i = 0; i < 2000; i++) sum += score(game(() => (random() < 0.5 ? SHARE : GRAB) as Move));
  assert.ok(sum / 2000 < TIT_FOR_TAT_SCORE - 5, `average ${sum / 2000}`);
});
