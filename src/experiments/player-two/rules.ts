// The level's rules, ours: three of the six recorded moments, you pick a job, then Player 2's pick is shown and both happen at once.
import { MOMENTS, teammate, type Moment } from '../../algo/playerTwo.ts';

export const HEARTS = 2;
/** A short yard: one where the answer is unsure, the one saved in full, and one where it is sure and late. */
export const LEVEL: readonly Moment[] = [MOMENTS[0], MOMENTS[2], MOMENTS[3]];
export const NEIGHBOURS = LEVEL.filter((m) => m.options.some((o) => o.kind === 'rescue')).length;

export interface State {
  step: number;
  you: number;
  mate: number;
  saved: number;
}
export const START: State = { step: 0, you: HEARTS, mate: HEARTS, saved: 0 };

export interface Turn {
  next: State;
  mate: { pick: number; by: 'kev' | 'rules' };
  words: string;
}

/** You take option `mine` while Player 2 takes theirs. */
export function play(s: State, mine: number, cutoff: number): Turn {
  const m = LEVEL[s.step];
  const mate = teammate(m, cutoff);
  const done = [m.options[mine].kind, m.options[mate.pick].kind];
  const has = (kind: string) => m.options.some((o) => o.kind === kind);
  const did = (kind: string) => done.includes(kind as never);
  const words: string[] = [];
  let { you, mate: theirs, saved } = s;
  if (mine === mate.pick) {
    you--;
    words.push('You both took the same job and collided: you lose a heart.');
  }
  // A monster at the neighbour is stopped by shooting it or by getting them out.
  const together = has('rescue') && has('engage') && m.options.every((o, _, all) => o.kind === 'grab' || o.kind === 'cover' || o.at === all[0].at);
  if (has('rescue')) {
    if (did('rescue') || (together && did('engage'))) {
      saved++;
      words.push('The neighbour gets home.');
    } else words.push('The neighbour is left behind.');
  }
  if (has('engage') && !did('engage') && !together) {
    theirs--;
    words.push('A monster reaches Player 2.');
  }
  if (has('cover') && !did('cover')) {
    you--;
    words.push('A monster hits you.');
  }
  if (has('grab') && did('grab')) words.push('Item collected.');
  return { next: { step: s.step + 1, you: Math.max(0, you), mate: Math.max(0, theirs), saved }, mate, words: words.join(' ') };
}

/** Won with both standing and every neighbour home; both standing with somebody left behind is a draw. */
export function outcome(s: State): 'win' | 'draw' | 'lose' | undefined {
  if (s.you < 1 || s.mate < 1) return 'lose';
  if (s.step < LEVEL.length) return;
  return s.saved === NEIGHBOURS ? 'win' : 'draw';
}

export const summary = (s: State) =>
  s.step >= LEVEL.length && outcome(s) !== 'lose'
    ? `We both got out: ${s.saved} of ${NEIGHBOURS} neighbours home with player two. Can you read your teammate better?`
    : `Player two and I lasted ${s.step} of ${LEVEL.length} moments. Can you read your teammate better?`;
