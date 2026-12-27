import { blank, GENESIS, MARIO, NES, SONIC, start, step, type Machine, type Screen } from '../../algo/frameBudget.ts';

export const RUNS = 4;
/** Frames in one run: two and a half seconds. */
export const RUN_FRAMES = 150;
export const MIN = 1;
export const MAX = 20;
export const STEP = 0.5;

export function run(m: Machine, speed: number, frames = RUN_FRAMES): Screen {
  let s = start(m);
  for (let i = 0; i < frames; i++) s = step(s, m, speed);
  return s;
}
export const keepsUp = (m: Machine, speed: number) => blank(run(m, speed), m) === 0;

/** The fastest speed on the slider that the screen keeps up with. */
export function limit(m: Machine) {
  let speed = MIN;
  while (speed + STEP <= MAX && keepsUp(m, speed + STEP)) speed += STEP;
  return speed;
}

/** The fastest of your runs the NES kept up with; 0 if none did. */
export const best = (speeds: readonly number[]) => Math.max(0, ...speeds.filter((v) => keepsUp(NES, v)));
export const over = (speeds: readonly number[]) => speeds.length >= RUNS || best(speeds) === limit(NES);
export const outcome = (speeds: readonly number[]) => (best(speeds) === limit(NES) ? 'win' : best(speeds) >= SONIC ? 'draw' : 'lose');

export function verdict(speed: number) {
  const nes = keepsUp(NES, speed);
  const md = keepsUp(GENESIS, speed);
  if (nes) return `${speed} px a frame: both screens kept up.`;
  return md ? `${speed} px a frame: the NES ran into blank screen. The Genesis kept up.` : `${speed} px a frame: both ran into blank screen.`;
}
/** Share of its one column a frame that a speed needs, in per cent. */
export const used = (m: Machine, speed: number) => Math.round((speed / m.column) * 100);

export const summary = (speeds: readonly number[]) =>
  `My NES screen kept up at ${best(speeds)} pixels a frame in ${speeds.length} ${speeds.length === 1 ? 'run' : 'runs'}. The video: Mario does ${MARIO}, Sonic does ${SONIC}.`;
