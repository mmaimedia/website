import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/data/topics.ts';
import { signList } from '../src/lib/signs.ts';
import { cabinets, withDemos } from '../src/lib/topics.ts';

const LAUNCH = withDemos(TOPICS, { smoke: { date: '2026-12-22' }, 'boss-order': { date: '2026-12-21' } });

test('signs closer than 5 machines to the next new cabinet are off limits, the rest can be reused', () => {
  const list = signList(cabinets(LAUNCH));
  assert.equal(list.newCabinetPosition, 3);
  assert.deepEqual(list.doNotUse, ['SMOKE', 'BOSS ORDER', 'WORLD MAP', 'ITEM ODDS', 'PATTERNS', 'Z TARGET']);
  assert.deepEqual(list.canReuse, ['MIND GAMES', 'PAYBACK', 'PLAYER TWO', 'LOCAL AI']);
  assert.equal(list.cabinets.length, TOPICS.length);
});

test('a sign used both near and far stays off limits', () => {
  const all = cabinets(LAUNCH).map((t, i, a) => (i === a.length - 1 ? { ...t, sign: 'WORLD MAP' } : t));
  const list = signList(all);
  assert.ok(list.doNotUse.includes('WORLD MAP') && !list.canReuse.includes('WORLD MAP'));
});
