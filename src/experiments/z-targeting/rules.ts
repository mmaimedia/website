import { choose, cross, dot, len, lockedStep, norm, PLAYER, RADIUS, STEP, sub, UP, type V3 } from '../../algo/lockon.ts';

/** The marked enemy is the one the lock would pick from the start. */
export const TARGET = choose().pos;
/** The player may not leave this box (meters), so they stay on screen. */
export const BOUNDS = { x: [-5.5, 11.5], z: [-3.5, 12] } as const;

/** A lap counts as tidy if it never strays farther than this from the circle, meters. Our own line. */
export const TIDY = 0.6;

export interface Lap {
  locked: boolean;
  pos: V3;
  /** Angle gone round the target so far, radians, signed. */
  turned: number;
  /** Farthest the player has been from the 5 meter circle, meters. */
  off: number;
  trail: V3[];
}

export const newLap = (locked: boolean): Lap => ({ locked, pos: PLAYER, turned: 0, off: 0, trail: [PLAYER] });
export const distance = (lap: Lap) => len(sub(lap.pos, TARGET));
export const progress = (lap: Lap) => Math.min(1, Math.abs(lap.turned) / (2 * Math.PI));
export const done = (lap: Lap) => progress(lap) === 1;

const clamp = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));

/**
 * One frame with the stick at (sx, sy): right and up are positive. By hand they are directions on the map; locked on
 * they mean around the target and toward it.
 */
export function move(lap: Lap, sx: number, sy: number): void {
  if (done(lap) || (!sx && !sy)) return;
  let next: V3;
  if (lap.locked) next = lockedStep(lap.pos, TARGET, sx, sy);
  else {
    const size = STEP / Math.max(1, Math.hypot(sx, sy));
    next = [lap.pos[0] + sx * size, 0, lap.pos[2] + sy * size];
  }
  next = [clamp(next[0], BOUNDS.x), 0, clamp(next[2], BOUNDS.z)];
  // On top of the target there is no direction to it, so the step is not taken.
  if (len(sub(next, TARGET)) < STEP * 2) return;
  const a = norm(sub(lap.pos, TARGET));
  const b = norm(sub(next, TARGET));
  lap.turned += Math.atan2(dot(cross(a, b), UP), dot(a, b));
  lap.pos = next;
  lap.off = Math.max(lap.off, Math.abs(distance(lap) - RADIUS));
  lap.trail.push(next);
}

/** The same lap as straight steps with no correction: the video's drift, from 5 meters out to almost 5.8. */
export function drift(): { points: V3[]; end: number } {
  let p = PLAYER;
  let turned = 0;
  const points = [p];
  while (turned < 2 * Math.PI) {
    const next = lockedStep(p, TARGET, 1, 0, false);
    const a = norm(sub(p, TARGET));
    const b = norm(sub(next, TARGET));
    turned += Math.abs(Math.atan2(dot(cross(a, b), UP), dot(a, b)));
    points.push((p = next));
  }
  return { points, end: len(sub(p, TARGET)) };
}

/** Both laps must be tidy: the lock cannot rescue a sloppy first lap. */
export const outcome = (hand: Lap, locked: Lap) => (hand.off <= TIDY && locked.off <= TIDY ? 'win' : 'lose');

export const meters = (n: number) => `${n.toFixed(2)} m`;

export const summary = (hand: Lap, locked: Lap) =>
  `I circled it by hand and strayed ${meters(hand.off)} from the 5 m line. Locked on: ${meters(locked.off)}. In the video's model, straight steps with no correction drift out to ${drift().end.toFixed(1)} m in one lap.`;
