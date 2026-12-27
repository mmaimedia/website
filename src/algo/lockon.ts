// The lock-on model from the video on Z-targeting: the parts the demo plays, with the same numbers.
// A model built from the video's math, not any game's code.
// World axes: x to the player's right, y up, z ahead of them. Distances are in meters.

export type V3 = readonly [number, number, number];

export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3): number => Math.sqrt(dot(a, a));
export const norm = (a: V3): V3 => [a[0] / len(a), a[1] / len(a), a[2] / len(a)];
export const UP: V3 = [0, 1, 0];

/** The player starts at the origin, facing forward (+z), with three enemies around. */
export const PLAYER: V3 = [0, 0, 0];
export const FACING: V3 = [0, 0, 1];
export const ENEMIES: readonly { key: 'right' | 'side' | 'ahead'; pos: V3 }[] = [
  { key: 'right', pos: [3, 0, 4] },
  { key: 'side', pos: [-3, 0, 0] },
  { key: 'ahead', pos: [0, 0, 8] },
];

/** Half-angle of the cone in front of the player. The video draws it and never says the number. */
export const CONE_HALF_DEG = 60;
export const CONE_COS = Math.cos((CONE_HALF_DEG * Math.PI) / 180);

/** "Ignore anything outside a cone in front of you, then take the closest." */
export function choose(from: V3 = PLAYER, facing: V3 = FACING) {
  return ENEMIES.filter((e) => dot(facing, norm(sub(e.pos, from))) >= CONE_COS).reduce((a, b) => (len(sub(b.pos, from)) < len(sub(a.pos, from)) ? b : a));
}

/** The circle's radius and the step taken each frame, in meters. */
export const RADIUS = 5;
export const STEP = 0.25;

/**
 * One frame locked on. The stick is turned into the target's own directions: `sy` goes toward it, `sx` goes around it,
 * at right angles (a cross product with straight up). With `correct`, the sideways step is then pulled back to the
 * distance it started at, so circling does not drift outward.
 */
export function lockedStep(player: V3, target: V3, sx: number, sy: number, correct = true): V3 {
  const toward = norm(sub(target, player));
  const around = cross(UP, toward);
  const size = STEP / Math.max(1, Math.hypot(sx, sy));
  let x = player[0] + around[0] * sx * size - target[0];
  let z = player[2] + around[2] * sx * size - target[2];
  if (correct) {
    const k = len(sub(target, player)) / Math.hypot(x, z);
    x *= k;
    z *= k;
  }
  return [target[0] + x + toward[0] * sy * size, player[1], target[2] + z + toward[2] * sy * size];
}
