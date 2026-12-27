import test from 'node:test';
import assert from 'node:assert/strict';
import { perfectOrder } from '../src/algo/bossOrder.ts';
import { BOSSES } from '../src/algo/megaman6.ts';
import { outcome } from '../src/experiments/boss-order/rules.ts';

test('a perfect order wins; the first miss ends the run, so tapping down the list loses at once', () => {
  const order = perfectOrder(BOSSES, BOSSES[0].name);
  order.forEach((_, i) => assert.equal(outcome(order.slice(0, i + 1)), i === 7 ? 'win' : undefined));
  assert.equal(outcome(BOSSES.slice(0, 2).map((b) => b.name)), 'lose');
  assert.equal(outcome([BOSSES[0].name]), undefined);
});
