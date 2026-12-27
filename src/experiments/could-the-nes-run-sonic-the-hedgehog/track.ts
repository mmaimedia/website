import { ANGLES } from '../../algo/frameBudget.ts';

/** A place on the track: pixels across, pixels up, and the ground's angle in 256ths of a turn. */
export interface Spot { x: number; y: number; angle: number }
export const WIDTH = 320;
export const LOOP = { x: 168, r: 27 };

const HILLS = [{ from: 24, to: 124, up: 34 }, { from: 210, to: 300, up: 26 }];
const height = (x: number) => HILLS.reduce((y, h) => (x > h.from && x < h.to ? (h.up / 2) * (1 - Math.cos((2 * Math.PI * (x - h.from)) / (h.to - h.from))) : y), 0);

/** Curved hills and a loop; GROUND is the same without the loop. */
export const CURVED: [number, number][] = [];
export const GROUND: [number, number][] = [];
for (let x = 0; x <= WIDTH; x++) {
  GROUND.push([x, height(x)]);
  CURVED.push([x, height(x)]);
  if (x === LOOP.x) for (let i = 1; i <= 168; i++) CURVED.push([x + LOOP.r * Math.sin((i / 168) * 2 * Math.PI), LOOP.r * (1 - Math.cos((i / 168) * 2 * Math.PI))]);
}
/** The same hills from five fixed slopes: flat, gentle (1 in 2) and steep (1 in 1), up and down. A loop needs every angle, so it is gone. */
export const RAMPS: [number, number][] = [[0, 0], [24, 0], [40, 8], [66, 34], [82, 34], [108, 8], [124, 0], [210, 0], [222, 6], [242, 26], [268, 26], [288, 6], [300, 0], [320, 0]];

/** The track as one spot for every pixel of ground. */
export function walk(points: [number, number][]): Spot[] {
  const spots: Spot[] = [];
  let left = 0;
  for (let i = 1; i < points.length; i++) {
    const [[x, y], [x2, y2]] = [points[i - 1], points[i]];
    const long = Math.hypot(x2 - x, y2 - y);
    const angle = (Math.round((Math.atan2(y2 - y, x2 - x) / (2 * Math.PI)) * ANGLES) + ANGLES) % ANGLES;
    for (; left < long; left++) spots.push({ x: x + ((x2 - x) * left) / long, y: y + ((y2 - y) * left) / long, angle });
    left -= long;
  }
  return spots;
}
