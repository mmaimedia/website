import { GENESIS, load, NES } from '../../algo/frameBudget.ts';

export const GOAL = 20;
export const MAX = 24;
export const START = 4;

export interface Choice { runners: number; table: boolean }

export const fits = (c: Choice) => load(NES, c.runners, c.table).share <= 1;
/** The most runners the NES carries at full speed. */
export function most(table: boolean) {
  let runners = 0;
  while (fits({ runners: runners + 1, table })) runners++;
  return runners;
}
export const outcome = (c: Choice) => (!fits(c) ? 'lose' : c.runners >= GOAL ? 'win' : 'draw');
export const fps = (wait: number) => Math.round(60 / wait);
export const percent = (share: number) => Math.round(share * 100);

export function verdict(c: Choice) {
  const nes = load(NES, c.runners, c.table);
  if (nes.wait > 1) return c.table ? 'Too many, even with the table. The NES slows down.' : 'The NES can’t finish in time, so it slows down. The Genesis has room to spare.';
  if (c.runners < GOAL) return c.table ? 'Ramps are cheap. There is room for more runners.' : 'Both are at full speed. Add more runners.';
  return 'It fits, but the curves and the loop are gone.';
}

export function summary(c: Choice) {
  const ground = c.table ? 'on ramps with no loop' : 'on real curves';
  return `I put ${c.runners} runners on the NES ${ground}: ${percent(load(NES, c.runners, c.table).share)}% of its frame. The Genesis did the curves in ${percent(load(GENESIS, c.runners).share)}%.`;
}
