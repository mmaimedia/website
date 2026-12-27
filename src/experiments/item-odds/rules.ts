/** Our own race around the item box. The video models none of this: what each item does here is made up to be played. */
import { BIG, NAMES, PLACES, rollItem, type Item } from '../../algo/itemOdds.ts';

export const BOXES = 6;
/** After each box, unless your item guards you, two rivals each try to get past. */
export const RIVALS = 2;
/** The front is a target: each rival's chance of getting past you in the top three, and further back. */
export const PASS_FRONT = 0.7;
export const PASS_BACK = 0.3;

/** Places the item gains you, and whether it stops a rival passing you until the next box. */
export const EFFECT: Record<Item, { gain: number; guard: boolean }> = {
  boost: { gain: 1, guard: false },
  oil: { gain: 0, guard: true },
  puck: { gain: 0, guard: true },
  seeker: { gain: 1, guard: false },
  shrink: { gain: 3, guard: false },
  overdrive: { gain: 3, guard: true },
  hunter: { gain: 2, guard: false },
};

export interface Turn {
  from: number;
  item: Item;
  /** Rivals that got past. */
  passed: number;
  to: number;
}

/** One box: roll at your place, use the item, then the rivals try to get past. */
export function play(place: number, random: () => number = Math.random): Turn {
  const item = rollItem(place, random);
  const { gain, guard } = EFFECT[item];
  let to = Math.max(1, place - gain);
  let passed = 0;
  for (let r = 0; r < RIVALS && !guard; r++)
    if (to < PLACES && random() < (to <= 3 ? PASS_FRONT : PASS_BACK)) {
      to++;
      passed++;
    }
  return { from: place, item, passed, to };
}

export const ordinal = (n: number) => `${n}${['st', 'nd', 'rd'][n - 1] ?? 'th'}`;
export const bigRolls = (turns: readonly Turn[]) => turns.filter((t) => BIG.includes(t.item)).length;
export const outcome = (place: number) => (place === 1 ? 'win' : place <= 3 ? 'draw' : 'lose');

export const told = (t: Turn) =>
  `${NAMES[t.item]}. ${t.to === t.from ? `You stay ${ordinal(t.to)}` : `${ordinal(t.from)} to ${ordinal(t.to)}`}${t.passed ? `, with ${t.passed === 1 ? 'a rival' : 'two rivals'} getting past` : ''}.`;

export const summary = (start: number, turns: readonly Turn[]) =>
  `I started ${ordinal(start)} and finished ${ordinal(turns.at(-1)?.to ?? start)} with ${bigRolls(turns)} powerful items from ${turns.length} boxes. The video: the further back you are, the better your odds.`;
