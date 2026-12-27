import { TOY, toyRoll, toySequence } from '../../algo/toyRng.ts';

/** The video's example seed. It is the same every game, so the enemy does the same every game. */
export const SEED = 7;
/** Guesses before the rule is shown, and again after. */
export const HALF = 3;
export const ROUNDS = HALF * 2;

/** Our enemy's four moves, in order of the roll that picks them: 1 to 5, 6 to 10, 11 to 15, 16 to 20 (numbers 0 to 24, 25 to 49...). */
export const MOVES = ['charge', 'jump', 'spit', 'guard'] as const;
export type Move = (typeof MOVES)[number];
export const NAMES: Record<Move, string> = { charge: 'Charge', jump: 'Jump', spit: 'Spit', guard: 'Guard' };
export const moveFor = (roll: number): Move => MOVES[Math.floor((roll - 1) / 5)];

export interface Turn {
  /** The generator's number before this turn, and the one it makes for it. */
  before: number;
  number: number;
  roll: number;
  move: Move;
}
const numbers = toySequence(ROUNDS + 1, SEED);
export const TURNS: readonly Turn[] = numbers.slice(1).map((number, i) => {
  const roll = toyRoll(number);
  return { before: numbers[i], number, roll, move: moveFor(roll) };
});

export const working = (t: Turn) =>
  `${TOY.mul} × ${t.before} + ${TOY.add} = ${TOY.mul * t.before + TOY.add}, keep ${t.number}: roll ${t.roll}, ${NAMES[t.move]}.`;

/** How many guesses were right before and after the rule was shown. */
export function scores(guesses: readonly Move[]) {
  const right = guesses.map((g, i) => g === TURNS[i].move);
  const count = (from: number) => right.slice(from, from + HALF).filter(Boolean).length;
  return { blind: count(0), ruled: count(HALF) };
}

export const summary = (guesses: readonly Move[]) => {
  const { blind, ruled } = scores(guesses);
  return `I called ${blind} of ${HALF} enemy moves blind, and ${ruled} of ${HALF} once I saw the rule. Seed ${SEED}, same moves every time.`;
};
