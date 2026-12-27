import { gap, NUDGE, plume, stir, tune } from '../../algo/plume.ts';
import type { FluidRun } from '../../algo/fluid.ts';
import { RAMPS } from './ramp.ts';
import type { Mount } from '../types.ts';

const STEP_MS = 1000 / 60;
/** Grid heights, best first. Slow devices step down until the smoke is smooth. */
const HEIGHTS = [96, 76, 60, 46];
/** Time spent actually playing before the page suggests the video. */
const PLAY_MS = 10_000;

export const mount: Mount = (root, onPlayed) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-smoke="${name}"]`)!;
  const tank = $('tank');
  const canvases = [...tank.querySelectorAll('canvas')];
  const [visc, swirl] = [$<HTMLInputElement>('visc'), $<HTMLInputElement>('swirl')];
  const [twinBtn, pauseBtn, againBtn] = [$('twin'), $('pause'), $('again')];
  const [split, pct] = [$('split'), $('pct')];
  const stop = new AbortController();
  const on = { signal: stop.signal };

  let level = innerWidth < 700 ? 1 : 0;
  let runs: FluidRun[] = [];
  let images: ImageData[] = [];
  let twin = false;
  let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = true;

  function reset(warm: number) {
    const h = HEIGHTS[level];
    const shown = canvases.slice(0, twin ? 2 : 1);
    runs = shown.map((c, k) => {
      const w = Math.max(36, Math.min(Math.round(h * 2.4), Math.round((h * c.clientWidth) / Math.max(1, c.clientHeight))));
      c.width = w;
      c.height = h;
      return plume(w, h, k * NUDGE);
    });
    images = runs.map((r) => new ImageData(r.g.w, r.g.h));
    for (let i = 0; i < warm; i++) step();
    draw();
  }

  function step() {
    for (const r of runs) {
      tune(r, Number(visc.value), Number(swirl.value));
      r.step();
    }
  }

  function draw() {
    runs.forEach((r, k) => {
      const { g } = r;
      const px = new Uint32Array(images[k].data.buffer);
      const ramp = k ? RAMPS.teal : RAMPS.ember;
      for (let j = 1, o = 0; j <= g.h; j++)
        for (let i = 1, at = g.ix(1, j); i <= g.w; i++, at++, o++) px[o] = ramp[Math.min(255, (255 * (1 - Math.exp(-1.15 * Math.max(0, g.d[at])))) | 0)];
      canvases[k].getContext('2d')!.putImageData(images[k], 0, 0);
    });
    if (twin) pct.textContent = `${(gap(runs[0], runs[1]) * 100).toFixed(1)}%`;
  }

  let raf = 0;
  let last = 0;
  let due = 0;
  let cost = 0;
  let frames = 0;
  function loop(t: number) {
    raf = requestAnimationFrame(loop);
    // A tab coming back, or a slow frame, never causes a burst of catch-up steps.
    due = Math.min(2 * STEP_MS, due + t - last);
    last = t;
    if (due < STEP_MS) return;
    const from = performance.now();
    while (due >= STEP_MS) {
      step();
      due -= STEP_MS;
    }
    draw();
    cost += performance.now() - from;
    if (++frames === 45) {
      if (cost / frames > 11 && level < HEIGHTS.length - 1) {
        level++;
        reset(twin ? 0 : 160);
      }
      cost = frames = 0;
    }
  }
  function sync() {
    cancelAnimationFrame(raf);
    pauseBtn.textContent = running ? 'Pause' : 'Play';
    if (!running || !active) return;
    due = cost = frames = 0;
    raf = requestAnimationFrame((t) => {
      last = t;
      loop(t);
    });
  }

  // Only time spent interacting counts: gaps longer than a second are the visitor doing something else.
  let played = 0;
  let lastTouch = 0;
  function touched(bonus = 0) {
    if (played >= PLAY_MS) return;
    const now = performance.now();
    if (now - lastTouch < 1000) played += now - lastTouch;
    played += bonus;
    lastTouch = now;
    if (played >= PLAY_MS) onPlayed();
  }

  let at: { c: Element; x: number; y: number } | null = null;
  tank.addEventListener('pointermove', (e) => {
    const c = (e.target as Element).closest('canvas');
    if (!c) return;
    const box = c.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    if (at?.c === c) for (const r of runs) stir(r, x, y, (x - at.x) * r.g.w * 0.7, (y - at.y) * r.g.h * 0.7);
    at = { c, x, y };
    touched();
  }, on);
  for (const end of ['pointerleave', 'pointerup', 'pointercancel']) tank.addEventListener(end, () => (at = null), on);

  twinBtn.addEventListener('click', () => {
    twin = !twin;
    twinBtn.setAttribute('aria-pressed', String(twin));
    canvases[1].hidden = split.hidden = !twin;
    reset(twin ? 0 : 160);
    touched(3000);
  }, on);
  pauseBtn.addEventListener('click', () => {
    running = !running;
    sync();
  }, on);
  againBtn.addEventListener('click', () => {
    reset(0);
    touched(1000);
  }, on);
  // The same stir without a pointer: a gust from a random side.
  $('stir').addEventListener('click', () => {
    const side = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < 5; i++) for (const r of runs) stir(r, 0.5 - side * (0.24 - i * 0.1), 0.62 - i * 0.05, side * 5, -1.5);
    if (!running) (step(), draw());
    touched(1500);
  }, on);
  for (const s of [visc, swirl]) s.addEventListener('input', () => touched(), on);

  // Rotating a phone or resizing the window changes the tank's shape. Height-only changes (the phone's address bar) don't count.
  let width = tank.clientWidth;
  const ro = new ResizeObserver(() => {
    if (Math.abs(tank.clientWidth - width) < 2) return;
    width = tank.clientWidth;
    reset(twin ? 0 : 160);
  });
  ro.observe(tank);

  reset(160);
  sync();
  return {
    pause: () => ((active = false), sync()),
    resume: () => ((active = true), sync()),
    destroy: () => (stop.abort(), ro.disconnect(), cancelAnimationFrame(raf)),
  };
};
