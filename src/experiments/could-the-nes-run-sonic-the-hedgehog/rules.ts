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
  if (nes.wait > 1) return c.table ? 'Too many, even with the shortcut. The NES slows down.' : 'The NES slows down. The Genesis does not.';
  if (c.runners < GOAL) return c.table ? 'Ramps are easy. Add more runners.' : 'Both are fast. Add more runners.';
  return 'It works, but no curves or loop.';
}

export function summary(c: Choice) {
  const ground = c.table ? 'on ramps with no loop' : 'on real curves';
  return `I put ${c.runners} runners on the NES ${ground}: it used ${percent(load(NES, c.runners, c.table).share)}% of its time. The Genesis did curves with ${percent(load(GENESIS, c.runners).share)}%.`;
}
