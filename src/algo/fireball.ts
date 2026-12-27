// The fireball game from the "Is SF2 just rock, paper, scissors?" video: one moment at mid-range, both sides
// committing before they can see the other's choice. A simple points model, not in-game damage.
// POINTS is copied as is, scored from the thrower's side; the jumper gets the negative.
//   rows (thrower): fireball, wait (anti-air ready)    cols (jumper): jump, stay down
export const POINTS = [
  [-3, 1],
  [3, -1],
] as const;

const [[a, b], [c, d]] = POINTS;
const det = a - b - c + d;
/** The equilibrium: how often to throw, how often to jump, and the average points to the thrower. */
export const EQ = { fireball: (d - c) / det, jump: (d - b) / det, value: (a * d - b * c) / det };

/** The thrower's average points from each choice against a jumper who jumps with probability q. */
export const throwerAgainst = (q: number): [number, number] => [q * a + (1 - q) * b, q * c + (1 - q) * d];
