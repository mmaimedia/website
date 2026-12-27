// Ours: the run ends at the first miss, since only a run without one is perfect.
import { BOSSES } from '../../algo/megaman6.ts';
import { weaknessFights } from '../../algo/bossOrder.ts';

/** 'win' once all eight are beaten without a miss. The first fight has no weapon to hit with, so it never counts as one. */
export function outcome(order: string[]): 'win' | 'lose' | undefined {
  if (weaknessFights(BOSSES, order).length < order.length - 1) return 'lose';
  return order.length === BOSSES.length ? 'win' : undefined;
}
