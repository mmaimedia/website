/** Runs the small looping scenes on cabinet screens. Each scene lives in its demo's folder and loads when first seen. */
import type { Scene } from './types.ts';

const SCENES = import.meta.glob<Scene>('./*/attract.ts', { import: 'scene' });

/** Runs at 30 steps a second while the canvas is on screen. With reduced motion, draws one still frame. */
export function startAttract(canvas: HTMLCanvasElement, still: boolean) {
  const load = SCENES[`./${canvas.dataset.attract}/attract.ts`];
  const ctx = canvas.getContext('2d');
  if (!load || !ctx) return;
  let draw: ReturnType<Scene> | undefined;
  let loading = false;
  let tick = still ? 80 : 0;
  let last = 0;
  let id = 0;
  let seen = false;
  let paused = false;
  const loop = (t: number) => {
    id = requestAnimationFrame(loop);
    if (t - last < 32) return;
    last = t;
    draw!(++tick);
  };
  const sync = () => {
    cancelAnimationFrame(id);
    if (draw && seen && !paused && !still) id = requestAnimationFrame(loop);
  };
  const begin = async () => {
    loading = true;
    draw = (await load())(ctx, canvas.width, canvas.height);
    draw(tick);
    sync();
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !loading) begin();
    sync();
  }).observe(canvas);
  return { setPaused: (p: boolean) => ((paused = p), sync()) };
}
