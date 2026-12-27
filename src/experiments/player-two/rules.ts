// The level's rules, ours: six recorded moments, you pick a job, then Player 2's pick is shown and both happen at once.
import { MOMENTS, teammate, type Moment } from '../../algo/playerTwo.ts';

export const HEARTS = 2;
export const NEIGHBOURS = MOMENTS.filter((m) => m.options.some((o) => o.kind === 'rescue')).length;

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
  const m: Moment = MOMENTS[s.step];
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

export function outcome(s: State): 'win' | 'lose' | undefined {
  if (s.you < 1 || s.mate < 1) return 'lose';
  return s.step >= MOMENTS.length ? 'win' : undefined;
}

export const summary = (s: State) =>
  outcome(s) === 'win'
    ? `We both got out: ${s.saved} of ${NEIGHBOURS} neighbours home with player two. Can you read your teammate better?`
    : `Player two and I lasted ${s.step} of ${MOMENTS.length} moments. Can you read your teammate better?`;
