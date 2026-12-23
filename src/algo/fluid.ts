/**
 * A real grid fluid solver: Jos Stam's "Stable Fluids" (1999), in the form of his "Real-Time Fluid Dynamics for
 * Games" (2003), on a W x H grid of boxes (96 x 54 in the video). Every frame it runs the four steps the script names:
 *
 *   1. add forces   sources of smoke and heat near the flame, buoyancy (heat lifts), optional vorticity confinement
 *   2. diffuse      each box shares a little of its motion with its neighbours (viscosity), Gauss-Seidel sweeps
 *   3. advect       each box looks back along the flow and copies what was there a moment ago (semi-Lagrangian)
 *   4. project      the velocities are corrected so nothing piles up or disappears: a pressure solve, `iters` sweeps
 *
 * Units: one box is one unit of length; velocities are boxes per unit time. y grows downward (screen space), so
 * "up" is negative v. Everything is deterministic: the only randomness is `hash`, seeded per run.
 *
 * Runs are lazy and incremental (`FluidRun.frame(k)` steps the solver until step k and keeps every step's snapshot),
 * so a scene that shows step 600 computes 600 steps once per render tab, and the next frame costs one more step.
 */

export type Source = {
  /** box coordinates of the emitter's centre */
  x: number;
  y: number;
  /** half-width and half-height of the emitter, in boxes */
  rx: number;
  ry: number;
  /** smoke added per unit time at the centre */
  smoke: number;
  /** heat added per unit time at the centre */
  heat: number;
  /** initial upward speed given to the gas leaving the emitter */
  lift: number;
  /** sideways wobble of the emitter (boxes); 0 for a steady source */
  wobble?: number;
};

export type FluidOptions = {
  w: number;
  h: number;
  dt: number;
  /** viscosity (inner friction); 0 for none */
  visc: number;
  /** how much smoke spreads on its own; usually 0 */
  diff: number;
  /** Gauss-Seidel sweeps per solve: the "twenty times in our model" */
  iters: number;
  /** upward force per unit of heat */
  buoyancy: number;
  /** upward force per unit of smoke (smoke that is warm); usually small or 0 */
  smokeLift?: number;
  /** fraction of heat kept each step: heat fades as the gas cools */
  cooling: number;
  /** fraction of smoke kept each step */
  fade: number;
  /** vorticity confinement strength; 0 for off */
  vorticity: number;
  sources: Source[];
  /** a tiny random push in each box at the start, the "almost identical" starting point */
  noise?: number;
  seed: number;
  /** steps the solver takes per stored frame */
  substeps?: number;
  /** rows at the top where smoke, heat and motion fade out, so the gas leaves instead of piling up under the lid */
  sponge?: number;
};

/** Deterministic 0..1 hash of integers. */
export const hash = (a: number, b: number, seed: number): number => {
  let h = (a * 374761393 + b * 668265263 + seed * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

export class Grid {
  readonly w: number;
  readonly h: number;
  readonly W: number; // w + 2 (with the border boxes)
  u: Float32Array;
  v: Float32Array;
  u0: Float32Array;
  v0: Float32Array;
  d: Float32Array;
  d0: Float32Array;
  t: Float32Array;
  t0: Float32Array;
  p: Float32Array;
  div: Float32Array;
  curl: Float32Array;

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.W = w + 2;
    const n = (w + 2) * (h + 2);
    const f = () => new Float32Array(n);
    this.u = f();
    this.v = f();
    this.u0 = f();
    this.v0 = f();
    this.d = f();
    this.d0 = f();
    this.t = f();
    this.t0 = f();
    this.p = f();
    this.div = f();
    this.curl = f();
  }

  ix(i: number, j: number): number {
    return i + this.W * j;
  }
}

/** Walls on every side. b = 1: horizontal velocity (reflected at left/right), b = 2: vertical, 0: a scalar. */
export const setBoundary = (g: Grid, b: number, x: Float32Array) => {
  const { w, h, W } = g;
  for (let j = 1; j <= h; j++) {
    x[W * j] = b === 1 ? -x[1 + W * j] : x[1 + W * j];
    x[w + 1 + W * j] = b === 1 ? -x[w + W * j] : x[w + W * j];
  }
  for (let i = 1; i <= w; i++) {
    x[i] = b === 2 ? -x[i + W] : x[i + W];
    x[i + W * (h + 1)] = b === 2 ? -x[i + W * h] : x[i + W * h];
  }
  x[0] = 0.5 * (x[1] + x[W]);
  x[W * (h + 1)] = 0.5 * (x[1 + W * (h + 1)] + x[W * h]);
  x[w + 1] = 0.5 * (x[w] + x[w + 1 + W]);
  x[w + 1 + W * (h + 1)] = 0.5 * (x[w + W * (h + 1)] + x[w + 1 + W * h]);
};

/** Gauss-Seidel: x = (x0 + a * (sum of the four neighbours)) / c, swept `iters` times over the whole grid. */
export const linSolve = (g: Grid, b: number, x: Float32Array, x0: Float32Array, a: number, c: number, iters: number) => {
  const { w, h, W } = g;
  const inv = 1 / c;
  for (let k = 0; k < iters; k++) {
    for (let j = 1; j <= h; j++) {
      let idx = 1 + W * j;
      for (let i = 1; i <= w; i++, idx++) {
        x[idx] = (x0[idx] + a * (x[idx - 1] + x[idx + 1] + x[idx - W] + x[idx + W])) * inv;
      }
    }
    setBoundary(g, b, x);
  }
};

export const diffuse = (g: Grid, b: number, x: Float32Array, x0: Float32Array, k: number, dt: number, iters: number) => {
  const a = dt * k;
  linSolve(g, b, x, x0, a, 1 + 4 * a, iters);
};

/** Bilinear sample of field q at (x, y) in box coordinates, clamped inside the grid. */
export const sample = (g: Grid, q: Float32Array, x: number, y: number): number => {
  const { w, h, W } = g;
  x = Math.min(Math.max(x, 0.5), w + 0.5);
  y = Math.min(Math.max(y, 0.5), h + 0.5);
  const i0 = Math.floor(x);
  const j0 = Math.floor(y);
  const s1 = x - i0;
  const t1 = y - j0;
  const s0 = 1 - s1;
  const t0 = 1 - t1;
  const a = i0 + W * j0;
  return s0 * (t0 * q[a] + t1 * q[a + W]) + s1 * (t0 * q[a + 1] + t1 * q[a + W + 1]);
};

/** Semi-Lagrangian advection: each box traces back along (u, v) by dt and copies the value it lands on. */
export const advect = (g: Grid, b: number, q: Float32Array, q0: Float32Array, u: Float32Array, v: Float32Array, dt: number) => {
  const { w, h, W } = g;
  for (let j = 1; j <= h; j++) {
    let idx = 1 + W * j;
    for (let i = 1; i <= w; i++, idx++) {
      q[idx] = sample(g, q0, i - dt * u[idx], j - dt * v[idx]);
    }
  }
  setBoundary(g, b, q);
};

/** Divergence of (u, v) in each box: how much more flows out than in. */
export const divergence = (g: Grid, u: Float32Array, v: Float32Array, out: Float32Array) => {
  const { w, h, W } = g;
  for (let j = 1; j <= h; j++) {
    let idx = 1 + W * j;
    for (let i = 1; i <= w; i++, idx++) {
      out[idx] = 0.5 * (u[idx + 1] - u[idx - 1] + v[idx + W] - v[idx - W]);
    }
  }
  setBoundary(g, 0, out);
};

/** Root-mean-square divergence over the grid's inner boxes: how much is still piling up or disappearing. */
export const rmsDivergence = (g: Grid, u: Float32Array, v: Float32Array): number => {
  const tmp = new Float32Array(u.length);
  divergence(g, u, v, tmp);
  let s = 0;
  let n = 0;
  for (let j = 2; j < g.h; j++)
    for (let i = 2; i < g.w; i++) {
      s += tmp[g.ix(i, j)] ** 2;
      n++;
    }
  return Math.sqrt(s / n);
};

/** Projection: solve for the pressure whose gradient removes the divergence, then subtract that gradient. */
export const project = (g: Grid, u: Float32Array, v: Float32Array, p: Float32Array, div: Float32Array, iters: number) => {
  const { w, h, W } = g;
  divergence(g, u, v, div);
  for (let k = 0; k < div.length; k++) {
    div[k] = -div[k];
    p[k] = 0;
  }
  linSolve(g, 0, p, div, 1, 4, iters);
  for (let j = 1; j <= h; j++) {
    let idx = 1 + W * j;
    for (let i = 1; i <= w; i++, idx++) {
      u[idx] -= 0.5 * (p[idx + 1] - p[idx - 1]);
      v[idx] -= 0.5 * (p[idx + W] - p[idx - W]);
    }
  }
  setBoundary(g, 1, u);
  setBoundary(g, 2, v);
};

/** Vorticity confinement (Fedkiw, Stam and Jensen 2001): find where the fluid spins, push it to keep spinning. */
export const confine = (g: Grid, eps: number, dt: number) => {
  const { w, h, W, u, v, curl } = g;
  for (let j = 1; j <= h; j++) {
    for (let i = 1; i <= w; i++) {
      const idx = i + W * j;
      curl[idx] = 0.5 * (v[idx + 1] - v[idx - 1] - (u[idx + W] - u[idx - W]));
    }
  }
  for (let j = 2; j < h; j++) {
    for (let i = 2; i < w; i++) {
      const idx = i + W * j;
      let nx = 0.5 * (Math.abs(curl[idx + 1]) - Math.abs(curl[idx - 1]));
      let ny = 0.5 * (Math.abs(curl[idx + W]) - Math.abs(curl[idx - W]));
      const len = Math.hypot(nx, ny) + 1e-6;
      nx /= len;
      ny /= len;
      const c = curl[idx];
      u[idx] += dt * eps * ny * c;
      v[idx] -= dt * eps * nx * c;
    }
  }
};

/** One snapshot of a run, quantised: smoke and heat 0..255 per box (inner boxes only, row by row). */
export type Snapshot = { smoke: Uint8Array; heat: Uint8Array; u?: Float32Array; v?: Float32Array };

export class FluidRun {
  readonly opt: FluidOptions;
  readonly g: Grid;
  readonly frames: Snapshot[] = [];
  /** solver steps taken so far */
  steps = 0;
  /** keep velocities for these stored frames (for arrows); others store only smoke and heat */
  keepVelocity: (k: number) => boolean;

  constructor(opt: FluidOptions, keepVelocity: (k: number) => boolean = () => false) {
    this.opt = opt;
    this.g = new Grid(opt.w, opt.h);
    this.keepVelocity = keepVelocity;
    if (opt.noise) {
      const { g } = this;
      for (let j = 1; j <= g.h; j++)
        for (let i = 1; i <= g.w; i++) {
          g.u[g.ix(i, j)] = (hash(i, j, opt.seed) - 0.5) * opt.noise;
          g.v[g.ix(i, j)] = (hash(i, j, opt.seed + 1) - 0.5) * opt.noise;
        }
    }
    this.store();
  }

  /** Add the sources' smoke, heat and lift, with a deterministic flicker. */
  private emit() {
    const { g, opt } = this;
    const { dt } = opt;
    const k = this.steps;
    opt.sources.forEach((s, n) => {
      const wob = s.wobble ? s.wobble * (Math.sin(k * 0.21 + n * 1.7) * 0.6 + (hash(k, n, opt.seed + 7) - 0.5) * 0.8) : 0;
      const x0 = Math.floor(s.x - s.rx);
      const x1 = Math.ceil(s.x + s.rx);
      const y0 = Math.floor(s.y - s.ry);
      const y1 = Math.ceil(s.y + s.ry);
      for (let j = Math.max(1, y0); j <= Math.min(g.h, y1); j++) {
        for (let i = Math.max(1, x0); i <= Math.min(g.w, x1); i++) {
          const dx = (i - s.x - wob) / s.rx;
          const dy = (j - s.y) / s.ry;
          const r = dx * dx + dy * dy;
          if (r > 1) continue;
          const fall = 1 - r;
          const jitter = 0.75 + 0.5 * hash(i * 31 + k, j, opt.seed + n);
          const idx = g.ix(i, j);
          g.d[idx] += dt * s.smoke * fall * jitter;
          g.t[idx] += dt * s.heat * fall * jitter;
          g.v[idx] -= dt * s.lift * fall;
        }
      }
    });
  }

  /** One full solver step: forces, then the velocity step (diffuse, project, advect, project), then smoke and heat. */
  step() {
    const { g, opt } = this;
    const { dt, iters } = opt;
    this.emit();
    // 1. forces: heat (and warm smoke) lifts; vorticity confinement keeps the swirls spinning
    const lift = opt.buoyancy;
    const sl = opt.smokeLift ?? 0;
    for (let k = 0; k < g.v.length; k++) g.v[k] -= dt * (lift * g.t[k] + sl * g.d[k]);
    if (opt.vorticity > 0) confine(g, opt.vorticity, dt);
    // 2. diffuse the velocity (viscosity)
    if (opt.visc > 0) {
      g.u0.set(g.u);
      g.v0.set(g.v);
      diffuse(g, 1, g.u, g.u0, opt.visc, dt, iters);
      diffuse(g, 2, g.v, g.v0, opt.visc, dt, iters);
      project(g, g.u, g.v, g.p, g.div, iters);
    }
    // 3. advect the velocity by itself
    g.u0.set(g.u);
    g.v0.set(g.v);
    advect(g, 1, g.u, g.u0, g.u0, g.v0, dt);
    advect(g, 2, g.v, g.v0, g.u0, g.v0, dt);
    // 4. project
    project(g, g.u, g.v, g.p, g.div, iters);
    // smoke and heat ride on the flow
    if (opt.diff > 0) {
      g.d0.set(g.d);
      diffuse(g, 0, g.d, g.d0, opt.diff, dt, iters);
    }
    g.d0.set(g.d);
    advect(g, 0, g.d, g.d0, g.u, g.v, dt);
    g.t0.set(g.t);
    advect(g, 0, g.t, g.t0, g.u, g.v, dt);
    for (let k = 0; k < g.d.length; k++) {
      g.d[k] *= opt.fade;
      g.t[k] *= opt.cooling;
    }
    const sp = opt.sponge ?? 0;
    for (let j = 0; j <= sp; j++) {
      const keep = 0.75 + 0.25 * (j / Math.max(1, sp));
      for (let i = 0; i < g.W; i++) {
        const idx = i + g.W * j;
        g.d[idx] *= keep;
        g.t[idx] *= keep;
        g.u[idx] *= keep;
        g.v[idx] *= 0.5 + 0.5 * keep;
      }
    }
    this.steps++;
  }

  private store() {
    const { g } = this;
    const n = g.w * g.h;
    const smoke = new Uint8Array(n);
    const heat = new Uint8Array(n);
    let o = 0;
    for (let j = 1; j <= g.h; j++)
      for (let i = 1; i <= g.w; i++, o++) {
        const idx = g.ix(i, j);
        smoke[o] = Math.min(255, Math.round(255 * Math.min(1, g.d[idx])));
        heat[o] = Math.min(255, Math.round(255 * Math.min(1, g.t[idx])));
      }
    const snap: Snapshot = { smoke, heat };
    if (this.keepVelocity(this.frames.length)) {
      snap.u = new Float32Array(n);
      snap.v = new Float32Array(n);
      o = 0;
      for (let j = 1; j <= g.h; j++)
        for (let i = 1; i <= g.w; i++, o++) {
          snap.u[o] = g.u[g.ix(i, j)];
          snap.v[o] = g.v[g.ix(i, j)];
        }
    }
    this.frames.push(snap);
  }

  /** The snapshot after `k` stored frames (k >= 0), computing any steps still missing. */
  frame(k: number): Snapshot {
    k = Math.max(0, Math.floor(k));
    const sub = this.opt.substeps ?? 1;
    while (this.frames.length <= k) {
      for (let s = 0; s < sub; s++) this.step();
      this.store();
    }
    return this.frames[k];
  }
}

