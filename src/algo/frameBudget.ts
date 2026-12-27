/**
 * How much of one frame a crowd running over hills uses up, on the NES and on the Genesis.
 *
 * From the video: the clocks, 60 frames a second, the Genesis multiply (70 ticks at most), the NES needing about twice
 * as many ticks for even a small one, two multiplications to move one runner on a slope (speed x cosine across, speed x
 * sine up), and the two top speeds.
 * Our estimates, marked OURS: everything else. Both machines get the same ones, so only clock and multiply differ.
 */
export const MARIO = 0x38 / 16;
export const SONIC = 0x600 / 256;
export const ANGLES = 256;

export interface Machine {
  name: string;
  /** Processor clock in Hz and frames a second (NTSC). */
  clock: number;
  fps: number;
  /** Ticks for one small multiplication. */
  multiply: number;
  /** OURS: small multiplications in one speed x sine. Sonic's speed is a two-byte number, so the NES does it in two pieces. */
  pieces: number;
}
export const GENESIS: Machine = { name: 'Genesis', clock: 7670453, fps: 59.9227, multiply: 70, pieces: 1 };
export const NES: Machine = { name: 'NES', clock: 1789773, fps: 60.0988, multiply: 2 * 70, pieces: 2 };

/** OURS: ticks for the rest of the game (controller, camera, level, music). */
export const GAME = 10000;
/** OURS: ticks for the rest of one runner (adding up his speed, finding the floor, drawing him). */
export const RUNNER = 900;
/** OURS: ticks to read one ready-made answer from a table. */
export const LOOKUP = 20;

export const ticksPerFrame = (m: Machine) => Math.round(m.clock / m.fps);

/** How many small multiplications the Genesis finishes in the time the NES needs for one. */
export const multiplyRace = () => (NES.multiply / NES.clock) * (GENESIS.clock / GENESIS.multiply);

export interface Load {
  game: number;
  runners: number;
  /** The slope maths: multiplying, or looking answers up. */
  slopes: number;
  total: number;
  /** Total as a share of one frame's ticks; over 1 does not fit. */
  share: number;
  /** Screen frames until the picture moves on: 1 is full speed, 2 is half speed. */
  wait: number;
}
export function load(m: Machine, runners: number, table = false): Load {
  const slopes = runners * 2 * (table ? LOOKUP : m.multiply * m.pieces);
  const total = GAME + runners * RUNNER + slopes;
  const share = total / ticksPerFrame(m);
  return { game: GAME, runners: runners * RUNNER, slopes, total, share, wait: Math.ceil(share) };
}

/** Speed along the ground, split the way the video shows, at one of 256 angles. */
export function split(speed: number, angle: number) {
  const a = (angle / ANGLES) * 2 * Math.PI;
  return { across: speed * Math.cos(a), up: speed * Math.sin(a) };
}
