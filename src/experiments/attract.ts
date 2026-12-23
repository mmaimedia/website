/** Small looping scenes for playable cabinet screens. Drawn at the screen's own chunky resolution. */
import { FluidRun } from '../algo/fluid.ts';
import { RAMPS } from './ramp.ts';

type Scene = (ctx: CanvasRenderingContext2D, w: number, h: number) => (tick: number) => void;

const smoke: Scene = (ctx, w, h) => {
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

const bosses: Scene = (ctx, w, h) => {
  const at = (k: number) => {
    const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
    return [Math.round(w / 2 + Math.cos(a) * 24), Math.round(h / 2 - 3 + Math.sin(a) * 14)];
  };
  return (tick) => {
    const pos = Math.floor(tick / 14) % 10; // two beats of rest once the loop is closed
    ctx.fillStyle = '#0f1117';
    ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 8; k++) {
      const [x, y] = at(k);
      const [nx, ny] = at(k + 1);
      for (let s = 1; s < 5; s++) {
        ctx.fillStyle = k < pos ? '#2dd4bf' : '#343741';
        ctx.fillRect(Math.round(x + ((nx - x) * s) / 5), Math.round(y + ((ny - y) * s) / 5), 1, 1);
      }
    }
    for (let k = 0; k < 8; k++) {
      const [x, y] = at(k);
      ctx.fillStyle = k === pos ? '#fdf6e3' : k < pos ? '#0d9488' : '#d45500';
      ctx.fillRect(x - 2, y - 2, 5, 5);
    }
  };
};

const SCENES: Record<string, Scene> = { smoke, 'boss-order': bosses };

/** Runs at 30 steps a second while the canvas is on screen. With reduced motion, draws one still frame. */
export function startAttract(canvas: HTMLCanvasElement, still: boolean) {
  const scene = SCENES[canvas.dataset.attract ?? ''];
  const ctx = canvas.getContext('2d');
  if (!scene || !ctx) return;
  const draw = scene(ctx, canvas.width, canvas.height);
  let tick = still ? 80 : 0;
  draw(tick);
  if (still) return;
  let last = 0;
  let id = 0;
  const loop = (t: number) => {
    id = requestAnimationFrame(loop);
    if (t - last < 32) return;
    last = t;
    draw(++tick);
  };
  let seen = false;
  let paused = false;
  const sync = () => {
    cancelAnimationFrame(id);
    if (seen && !paused) id = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => ((seen = e.isIntersecting), sync())).observe(canvas);
  return { setPaused: (p: boolean) => ((paused = p), sync()) };
}
