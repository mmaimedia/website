import test from 'node:test';
import assert from 'node:assert/strict';
import { BIG, bigChance, chance, CHART, ITEMS, PLACES, rollItem } from '../src/algo/itemOdds.ts';
import { BOXES, ordinal, outcome, play, summary, type Turn } from '../src/experiments/item-odds/rules.ts';

/** A repeatable random number source. */
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const places = Array.from({ length: PLACES }, (_, i) => i + 1);

function race(start: number, random: () => number) {
  const turns: Turn[] = [];
  for (let i = 0; i < BOXES; i++) turns.push(play(turns.at(-1)?.to ?? start, random));
  return turns;
}

test("the video's claim: the further back, the better the odds of a powerful item", () => {
  const big = places.map(bigChance);
  const ok = big.every((c, i) => !i || c >= big[i - 1]) && big[7] > big[0];
  console.log(`${ok ? 'PASS' : 'FAIL'} powerful item by place, 1st to 8th: ${big.map((c) => `${Math.round(c * 100)}%`).join(' ')}`);
  assert.ok(ok);
});

test('chances add to one, and a letter D item never comes out', () => {
  for (const p of places) {
    assert.ok(Math.abs(ITEMS.reduce((s, i) => s + chance(i, p), 0) - 1) < 1e-9);
    const random = seeded(p * 31);
    for (let n = 0; n < 2000; n++) assert.notEqual(CHART[rollItem(p, random)][p - 1], 'D');
    assert.ok(rollItem(p, () => 0.999999) && rollItem(p, () => 0));
  }
  assert.ok(BIG.every((i) => chance(i, 1) === 0));
});

test('a race can be won from every start, and no start makes it certain', () => {
  for (const start of places) {
    const random = seeded(start * 101);
    let wins = 0;
    for (let n = 0; n < 4000; n++) {
      const turns = race(start, random);
      assert.ok(turns.every((t) => t.to >= 1 && t.to <= PLACES));
      if (outcome(turns.at(-1)!.to) === 'win') wins++;
    }
    assert.ok(wins > 1200 && wins < 2800, `from ${start}: ${wins}`);
  }
});

test('the comment says where you started and finished', () => {
  const turns = race(8, seeded(5));
  assert.equal(turns.length, BOXES);
  assert.ok(summary(8, turns).startsWith(`I started 8th and finished ${ordinal(turns.at(-1)!.to)}`));
});
