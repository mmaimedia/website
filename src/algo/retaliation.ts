// The sharing game of the tit-for-tat video: one round's points and the strategies it plays, from the video project's
// game.ts. In every pair the first move is the cooperative one.
export const SHARE = 0;
export const GRAB = 1;
export type Move = typeof SHARE | typeof GRAB;

/** PAYOFFS[first][second] = [first player's points, second player's points] for one round. */
export const PAYOFFS: [number, number][][] = [
  [[3, 3], [0, 5]],
  [[5, 0], [1, 1]],
];

/** The next move, from both players' moves so far. */
export type Strategy = (mine: readonly Move[], theirs: readonly Move[]) => Move;

/** Share in round one, then copy the other player's previous move. */
export const titForTat: Strategy = (_mine, theirs) => theirs.at(-1) ?? SHARE;
export const alwaysGrab: Strategy = () => GRAB;
/** A fixed list of moves, then sharing for any later round. */
export const scripted = (moves: readonly Move[]): Strategy => (mine) => moves[mine.length] ?? SHARE;

/** Both players' totals after `rounds` rounds. */
export function playRepeated(first: Strategy, second: Strategy, rounds: number): [number, number] {
  const a: Move[] = [];
  const b: Move[] = [];
  const total: [number, number] = [0, 0];
  for (let t = 0; t < rounds; t++) {
    const x = first(a, b);
    const y = second(b, a);
    a.push(x);
    b.push(y);
    total[0] += PAYOFFS[x][y][0];
    total[1] += PAYOFFS[x][y][1];
  }
  return total;
}
