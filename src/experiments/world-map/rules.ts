import { IDS, isDown, isOpen, pathsFrom, route, solve, SPOTS, stages, VIDEO, type SpotId, type State } from '../../algo/worldMap.ts';

/** The turns you have: the video's best without items. */
export const LIMIT = VIDEO.plain.turns;
/** Our short start: at stage 7 with four stages and so four turns behind you. Both of the video's bests are still open. */
export const BEGIN: State = { at: 's7', from: 's4', turns: 4, beaten: ['s1', 's2', 's3', 's4'], kite: false };

export type Dir = 'left' | 'up' | 'down' | 'right';
export const DIRS: readonly Dir[] = ['left', 'up', 'down', 'right'];

export function direction(from: SpotId, to: SpotId): Dir {
  const [ax, ay] = SPOTS[from].at;
  const [bx, by] = SPOTS[to].at;
  return bx < ax ? 'left' : bx > ax ? 'right' : by < ay ? 'up' : 'down';
}
export const neighbour = (at: SpotId, dir: Dir) => pathsFrom(at).find((p) => direction(at, p.to) === dir)?.to;

export const name = (id: SpotId) => (SPOTS[id].kind === 'stage' ? `stage ${id.slice(1)}` : { camp: 'your camp', fork: 'the fork', hut: 'the hut', robot: 'the robot', castle: 'the castle' }[id as string]!);

/** The map around you in words, so the picture is not needed. */
export function around(s: State): string {
  const ways = pathsFrom(s.at).map(({ path, to }) => `${direction(s.at, to)} to ${name(to)}${path.bridge === undefined ? '' : isDown(path, s) ? ' (bridge down)' : ' (bridge up)'}`);
  return `You are at ${name(s.at)}${isOpen(s, s.at) ? ', not beaten yet' : ''}. Paths: ${ways.join(', ')}.`;
}

/** Won at the castle; lost once the turns are gone and the castle needs more, or nothing is left to flip the bridges. */
export function outcome(s: State): 'win' | 'lose' | undefined {
  if (s.at === 'castle') return 'win';
  if (s.turns < LIMIT && IDS.some((id) => isOpen(s, id) && route(s, id))) return;
  const best = solve(s);
  return best && best.turns <= LIMIT ? undefined : 'lose';
}

export const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const summary = (s: State) =>
  s.at === 'castle'
    ? `I reached the castle in ${count(s.turns, 'turn')} and ${count(stages(s), 'stage')}${s.flown ? ', skipping one with the kite' : ''}. The video's best on its map: ${VIDEO.plain.turns} turns, or ${VIDEO.skip.turns} with one skip.`
    : `I got stuck on the map after ${count(s.turns, 'turn')} and ${count(stages(s), 'stage')}. The video's best on its map: ${VIDEO.plain.turns} turns, or ${VIDEO.skip.turns} with one skip.`;
