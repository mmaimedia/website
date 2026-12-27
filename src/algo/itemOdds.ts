/**
 * Item-box odds by race place.
 *
 * The video gives no numbers: it says the further back you are, the better your odds of a star, a lightning bolt or the
 * shell that hunts the leader. The letters below are the Grand Prix chart of the 1997 official players' guide (page 94),
 * as reported by Super Mario Wiki, which the video cites. A is often, D is never. Where the guide splits an item into
 * single, triple and golden kinds we keep the best letter; its two trick items are left out. The names are ours, and so
 * is WEIGHT, which turns letters into chances.
 */
export const ITEMS = ['boost', 'oil', 'puck', 'seeker', 'shrink', 'overdrive', 'hunter'] as const;
export type Item = (typeof ITEMS)[number];
export type Grade = 'A' | 'B' | 'C' | 'D';

export const NAMES: Record<Item, string> = {
  boost: 'Boost can',
  oil: 'Oil slick',
  puck: 'Puck',
  seeker: 'Seeker',
  shrink: 'Shrink ray',
  overdrive: 'Overdrive',
  hunter: 'Leader hunter',
};

/** The three the video calls powerful: its lightning bolt, star and leader-hunting shell. */
export const BIG: readonly Item[] = ['shrink', 'overdrive', 'hunter'];

/** One letter for each place, 1st to 8th. */
export const CHART: Record<Item, string> = {
  boost: 'CBBBBBCC',
  oil: 'ACDDDDDD',
  puck: 'ACCDDDDD',
  seeker: 'CBBBBBBB',
  shrink: 'DCCCCBBB',
  overdrive: 'DCCBBBAA',
  hunter: 'DDDCCCCB',
};

export const WEIGHT: Record<Grade, number> = { A: 6, B: 3, C: 1, D: 0 };
export const PLACES = 8;

export const grade = (item: Item, place: number) => CHART[item][place - 1] as Grade;

const total = (place: number) => ITEMS.reduce((sum, i) => sum + WEIGHT[grade(i, place)], 0);
export const chance = (item: Item, place: number) => WEIGHT[grade(item, place)] / total(place);
export const bigChance = (place: number) => BIG.reduce((sum, i) => sum + chance(i, place), 0);

export function rollItem(place: number, random: () => number = Math.random): Item {
  let left = random() * total(place);
  for (const item of ITEMS) {
    left -= WEIGHT[grade(item, place)];
    if (left < 0) return item;
  }
  return 'boost';
}
