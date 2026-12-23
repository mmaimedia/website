import type { Boss } from './megaman6.ts';

/** The fights in `order` where the boss's weakness weapon had already been won. */
export function weaknessFights(bosses: Boss[], order: string[]): string[] {
  const weakTo = new Map(bosses.map((b) => [b.name, b.weakTo]));
  return order.filter((name, i) => order.slice(0, i).includes(weakTo.get(name)!));
}

/** result[k] = how many of all possible orders have exactly k weakness fights. */
export function tally(bosses: Boss[]): number[] {
  const from = bosses.map((b) => bosses.findIndex((x) => x.name === b.weakTo));
  const out = Array(bosses.length).fill(0);
  const visit = (beaten: number, count: number, hits: number) => {
    if (count === bosses.length) return void out[hits]++;
    for (let i = 0; i < bosses.length; i++)
      if (!(beaten & (1 << i))) visit(beaten | (1 << i), count + 1, hits + ((beaten >> from[i]) & 1));
  };
  visit(0, 0, 0);
  return out;
}

/** Start anywhere, then keep using the weapon you just won. */
export function perfectOrder(bosses: Boss[], start: string): string[] {
  const order = [start];
  while (order.length < bosses.length) order.push(bosses.find((b) => b.weakTo === order[order.length - 1])!.name);
  return order;
}
