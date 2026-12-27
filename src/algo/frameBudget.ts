/**
 * How fast a side-scroller can go before the screen cannot keep up.
 *
 * The two top speeds are the video's: Mario 3.5 pixels a frame and Sonic 6, in each game's own fixed-point numbers.
 * The screen rule is our own simple model: a machine paints at most one new column of the level each frame, just off
 * the leading edge, starting two columns ahead. Columns are one tile wide on the NES (8 pixels) and one block wide on
 * the Genesis (16 pixels, which is also where Sonic 1 caps its camera).
 */
export const MARIO = 0x38 / 16;
export const SONIC = 0x600 / 256;

export interface Machine {
  name: string;
  /** Screen width and new column width, in pixels. */
  width: number;
  column: number;
  /** Processor clock in Hz and frames a second (NTSC). */
  clock: number;
  fps: number;
}
export const NES: Machine = { name: 'NES', width: 256, column: 8, clock: 1789773, fps: 60.0988 };
export const GENESIS: Machine = { name: 'Genesis', width: 320, column: 16, clock: 7670453, fps: 59.9227 };

export const cyclesPerFrame = (m: Machine) => Math.round(m.clock / m.fps);

export interface Screen {
  /** Left edge of the screen and right edge of what is painted, in level pixels. */
  camera: number;
  painted: number;
}

export const start = (m: Machine): Screen => ({ camera: 0, painted: m.width + 2 * m.column });

/** One frame: the camera moves, then at most one column is painted. */
export function step(s: Screen, m: Machine, speed: number): Screen {
  const camera = s.camera + speed;
  const painted = s.painted < camera + m.width + 2 * m.column ? s.painted + m.column : s.painted;
  return { camera, painted };
}

/** Pixels of the screen with nothing painted on them. */
export const blank = (s: Screen, m: Machine) => Math.min(m.width, Math.max(0, s.camera + m.width - s.painted));
