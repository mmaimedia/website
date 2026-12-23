/** The live smoke plume: the video's solver, set up at any grid size, with a stir and a twin. */
import { FluidRun } from './fluid.ts';

export const NUDGE = 0.001;

export function plume(w: number, h: number, nudge = 0): FluidRun {
  const k = h / 54; // the video's grid is 54 tall
  const run = new FluidRun({
    w, h, dt: 0.5, visc: 0, diff: 0, iters: 20, buoyancy: 0.9, smokeLift: 0.05, cooling: 0.975, fade: 0.995, vorticity: 0.25, seed: 3, sponge: Math.round(8 * k),
    sources: [{ x: w / 2, y: h - 3 * k, rx: 2.6 * k, ry: 1.7 * k, smoke: 0.9, heat: 1, lift: 0.6, wobble: 0.8 * k }],
  });
  if (nudge) run.g.u[run.g.ix(Math.round(w / 2), Math.round(h - 6 * k))] += nudge;
  return run;
}

/** stickiness 0..1, swirl 0..0.6 */
export function tune(run: FluidRun, stickiness: number, swirl: number) {
  run.opt.visc = stickiness * stickiness * 1.6;
  run.opt.vorticity = swirl;
  run.opt.sources[0].wobble = 0.8 * (run.opt.h / 54) * (1 - stickiness);
}

/** Push the gas at (x, y), given as 0..1 of the tank, by (dx, dy) boxes per unit time. */
export function stir(run: FluidRun, x: number, y: number, dx: number, dy: number) {
  const { g } = run;
  const cap = (n: number) => Math.max(-6, Math.min(6, Number.isFinite(n) ? n : 0));
  const cx = x * g.w;
  const cy = y * g.h;
  const r = g.h * 0.075;
  for (let j = Math.max(1, Math.floor(cy - 2 * r)); j <= Math.min(g.h, cy + 2 * r); j++)
    for (let i = Math.max(1, Math.floor(cx - 2 * r)); i <= Math.min(g.w, cx + 2 * r); i++) {
      const f = Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (r * r));
      const at = g.ix(i, j);
      g.u[at] = Math.max(-9, Math.min(9, g.u[at] + cap(dx) * f));
      g.v[at] = Math.max(-9, Math.min(9, g.v[at] + cap(dy) * f));
    }
}

/** Smoke that differs between two runs, as a share of all their smoke: 0 is identical, 1 is nothing in common. */
export function gap(a: FluidRun, b: FluidRun): number {
  let diff = 0;
  let sum = 0;
  for (let i = 0; i < a.g.d.length; i++) {
    const p = Math.min(1, a.g.d[i]);
    const q = Math.min(1, b.g.d[i]);
    diff += Math.abs(p - q);
    sum += p + q;
  }
  return sum ? diff / sum : 0;
}
