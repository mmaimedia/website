/**
 * An overworld map run by one bit.
 *
 * The rule is the video's (and its Short on drawbridges): one bit starts at zero and flips on every turn. A turn is a
 * stage beaten, a map battle or a lost life; walking is free. On zero one set of bridges is down, on one the other set.
 * An item can skip a stage without a turn. The video searches its map cheapest first: eight stages and nine turns
 * without items, seven and seven with one skip.
 *
 * The map below is ours, not the video's. We drew it so that the same rule and the same search give the same numbers.
 */
export type Kind = 'camp' | 'fork' | 'stage' | 'hut' | 'robot' | 'castle';
export interface Spot {
  kind: Kind;
  /** Column and row on the map. */
  at: readonly [number, number];
}

export const SPOTS = {
  camp: { kind: 'camp', at: [0, 5] },
  s1: { kind: 'stage', at: [0, 3] },
  s2: { kind: 'stage', at: [0, 1] },
  fork: { kind: 'fork', at: [2, 1] },
  hut: { kind: 'hut', at: [4, 1] },
  s3: { kind: 'stage', at: [2, 3] },
  s4: { kind: 'stage', at: [2, 5] },
  s5: { kind: 'stage', at: [4, 3] },
  s6: { kind: 'stage', at: [4, 4] },
  s7: { kind: 'stage', at: [4, 5] },
  s8: { kind: 'stage', at: [6, 5] },
  robot: { kind: 'robot', at: [6, 3] },
  s9: { kind: 'stage', at: [8, 5] },
  s10: { kind: 'stage', at: [8, 3] },
  castle: { kind: 'castle', at: [8, 1] },
} as const satisfies Record<string, Spot>;
export type SpotId = keyof typeof SPOTS;
export const IDS = Object.keys(SPOTS) as SpotId[];

export interface Path {
  a: SpotId;
  b: SpotId;
  /** A bridge, down only while the bit has this value. */
  bridge?: 0 | 1;
}
export const PATHS: readonly Path[] = [
  { a: 'camp', b: 's1' },
  { a: 's1', b: 's2' },
  { a: 's2', b: 'fork' },
  { a: 'fork', b: 'hut', bridge: 0 },
  { a: 'fork', b: 's3' },
  { a: 's3', b: 's4' },
  { a: 's4', b: 's7' },
  { a: 's3', b: 's5' },
  { a: 's5', b: 's6' },
  { a: 's6', b: 's7' },
  { a: 's7', b: 's8' },
  { a: 's8', b: 'robot' },
  { a: 's8', b: 's9', bridge: 1 },
  { a: 's9', b: 's10' },
  { a: 's10', b: 'castle' },
];

export interface State {
  at: SpotId;
  /** The spot you walked in from: the only way out of a stage you have not beaten. */
  from: SpotId;
  turns: number;
  /** Stages and robots beaten. */
  beaten: readonly SpotId[];
  /** The stage passed with the kite. */
  flown?: SpotId;
  /** The kite is in your hands. */
  kite: boolean;
}

export const START: State = { at: 'camp', from: 'camp', turns: 0, beaten: [], kite: false };

export const bit = (s: State) => (s.turns % 2) as 0 | 1;
export const isDown = (p: Path, s: State) => p.bridge === undefined || p.bridge === bit(s);
/** A stage or robot still in the way at this spot. */
export const isOpen = (s: State, id: SpotId) => (SPOTS[id].kind === 'stage' || SPOTS[id].kind === 'robot') && !s.beaten.includes(id) && s.flown !== id;
export const stages = (s: State) => s.beaten.filter((id) => SPOTS[id].kind === 'stage').length;

/** The paths from a spot, each with its other end. */
export const pathsFrom = (id: SpotId) => PATHS.filter((p) => p.a === id || p.b === id).map((path) => ({ path, to: path.a === id ? path.b : path.a }));

export type Blocked = 'stage' | 'bridge' | 'none';
/** Walk to a neighbour, or say what stops you. Never costs a turn. */
export function walk(s: State, to: SpotId): State | Blocked {
  const link = pathsFrom(s.at).find((p) => p.to === to);
  if (!link) return 'none';
  if (isOpen(s, s.at) && to !== s.from) return 'stage';
  if (!isDown(link.path, s)) return 'bridge';
  return { ...s, at: to, from: s.at, kite: s.kite || (to === 'hut' && !s.flown) };
}

/** Beat the stage or robot here: one turn. */
export const beat = (s: State): State | undefined => (isOpen(s, s.at) ? { ...s, turns: s.turns + 1, beaten: [...s.beaten, s.at] } : undefined);
/** Lose a life here: one turn as well. */
export const lose = (s: State): State | undefined => (isOpen(s, s.at) ? { ...s, turns: s.turns + 1 } : undefined);
/** Pass the stage here with the kite: no turn. */
export const fly = (s: State): State | undefined => (s.kite && isOpen(s, s.at) && SPOTS[s.at].kind === 'stage' ? { ...s, flown: s.at, kite: false } : undefined);

/** The spots on a walk from here to `to` that costs nothing, or undefined. */
export function route(s: State, to: SpotId): State[] | undefined {
  const seen = new Set<SpotId>([s.at]);
  const queue: State[][] = [[s]];
  for (const steps of queue) {
    const here = steps.at(-1)!;
    if (here.at === to) return steps.slice(1);
    for (const p of pathsFrom(here.at)) {
      const next = walk(here, p.to);
      if (typeof next === 'string' || seen.has(next.at)) continue;
      seen.add(next.at);
      queue.push([...steps, next]);
    }
  }
}

/** Cheapest way to the castle from here: fewest turns, then fewest stages. `items: false` leaves the kite in its hut. */
export function solve(start: State = START, items = true): State | undefined {
  const cost = (s: State) => s.turns * 100 + stages(s);
  const key = (s: State) => [s.at, isOpen(s, s.at) ? s.from : '', bit(s), [...s.beaten].sort(), s.flown, s.kite].join('|');
  const best = new Map<string, number>([[key(start), cost(start)]]);
  const buckets: State[][] = [];
  const add = (s: State) => (buckets[cost(s)] ??= []).push(s);
  add(start);
  for (let c = 0; c < buckets.length; c++)
    for (const s of buckets[c] ?? []) {
      if (s.at === 'castle') return s;
      if (best.get(key(s))! < c) continue;
      for (const next of [...pathsFrom(s.at).map((p) => walk(s, p.to)), beat(s), lose(s), fly(s)]) {
        if (!next || typeof next === 'string' || (!items && next.at === 'hut')) continue;
        if (cost(next) >= (best.get(key(next)) ?? Infinity)) continue;
        best.set(key(next), cost(next));
        add(next);
      }
    }
}

/** The video's answers for its own map. */
export const VIDEO = { plain: { stages: 8, turns: 9 }, skip: { stages: 7, turns: 7 } };
