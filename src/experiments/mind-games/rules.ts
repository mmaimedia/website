import { EQ, POINTS, throwerAgainst } from '../../algo/fireball.ts';

export const ROUNDS = 20;
export type Move = 'jump' | 'stay';
export type Throw = 'fireball' | 'wait';
export interface Round {
  you: Move;
  rival: Throw;
  /** Points to you, the jumper. */
  points: number;
  /** How likely the rival thought a jump was, before you chose. */
  guess: number;
}

/**
 * The rival's guess that you jump next. Our own learner, not the video's: it counts what you did the other times
 * your last three moves were the same as now, leaning on your overall jump rate while it has seen little. With nothing
 * seen it guesses the video's one in four.
 */
export function guessJump(moves: readonly Move[]): number {
  const jumps = moves.filter((m) => m === 'jump').length;
  const overall = (jumps + 4 * EQ.jump) / (moves.length + 4);
  const now = moves.slice(-3).join();
  let seen = 0;
  let jumped = 0;
  for (let i = 3; i < moves.length; i++)
    if (moves.slice(i - 3, i).join() === now) {
      seen++;
      if (moves[i] === 'jump') jumped++;
    }
  return (jumped + overall) / (seen + 1);
}

/** Its best answer to that guess; when it is too close to one in four to call, the video's mix. */
export function rivalThrow(guess: number, random: () => number = Math.random): Throw {
  if (Math.abs(guess - EQ.jump) < 0.08) return random() < EQ.fireball ? 'fireball' : 'wait';
  const [fire, wait] = throwerAgainst(guess);
  return fire > wait ? 'fireball' : 'wait';
}

/** One round. The rival decides from your earlier moves only, never from the one you are making. */
export function play(history: readonly Round[], you: Move, random: () => number = Math.random): Round {
  const guess = guessJump(history.map((r) => r.you));
  const rival = rivalThrow(guess, random);
  const points = -POINTS[rival === 'fireball' ? 0 : 1][you === 'jump' ? 0 : 1];
  return { you, rival, points, guess };
}

export const score = (history: readonly Round[]) => history.reduce((sum, r) => sum + r.points, 0);
export const jumpRate = (history: readonly Round[]) => (history.length ? history.filter((r) => r.you === 'jump').length / history.length : 0);
export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export const OUTCOMES: Record<`${Throw} ${Move}`, string> = {
  'fireball jump': 'You jumped the fireball and landed your combo.',
  'fireball stay': 'You blocked the fireball and were pushed back.',
  'wait jump': 'It was waiting. You were knocked out of the air.',
  'wait stay': 'It waited, you walked in and took ground.',
};

export const summary = (history: readonly Round[]) =>
  `I scored ${signed(score(history))} in ${history.length} rounds against a rival that learns, jumping ${Math.round(jumpRate(history) * 100)}% of the time. The video's mix: jump ${EQ.jump * 100}%, average ${EQ.value}.`;
