import { FluidRun } from '../../algo/fluid.ts';
import type { Scene } from '../types.ts';
import { RAMPS } from './ramp.ts';

export const scene: Scene = (ctx, w, h) => {
  const run = new FluidRun({
    w, h, dt: 0.4, visc: 0, diff: 0, iters: 8, buoyancy: 0.9, smokeLift: 0.05, cooling: 0.97, fade: 0.99, vorticity: 0.3, seed: 3, sponge: 6,
    sources: [{ x: w / 2, y: h - 3, rx: 3, ry: 2, smoke: 1.5, heat: 0.9, lift: 0.6, wobble: 0.8 }],
  });
  for (let i = 0; i < 140; i++) run.step();
  const img = ctx.createImageData(w, h);
  const px = new Uint32Array(img.data.buffer);
  return () => {
    run.step();
    for (let j = 1, o = 0; j <= h; j++)
      for (let i = 1; i <= w; i++, o++) {
        // five flat tones, like a console palette
        const level = Math.min(5, Math.floor(Math.min(1, run.g.d[run.g.ix(i, j)]) * 6)) / 5;
        px[o] = RAMPS.ember[Math.round(level * 255)];
      }
    ctx.putImageData(img, 0, 0);
  };
};
