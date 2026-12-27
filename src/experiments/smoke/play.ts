import { gap, NUDGE, plume, stir, tune } from '../../algo/plume.ts';
import type { FluidRun } from '../../algo/fluid.ts';
import { RAMPS } from './ramp.ts';
import { APART, CALM, ease, FREE, outcome, SECONDS, STEPS_PER_SECOND, type Setting } from './challenge.ts';
import { CAP_MS, cap } from '../cap.ts';
import { ending } from '../end.ts';
import type { Mount } from '../types.ts';

const STEP_MS = 1000 / 60;
/** Grid heights, best first. Slow devices step down until the smoke is smooth. */
const HEIGHTS = [96, 76, 60, 46];

export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-smoke="${name}"]`)!;
  const tank = $('tank');
  const canvases = [...tank.querySelectorAll('canvas')];
  const [visc, swirl] = [$<HTMLInputElement>('visc'), $<HTMLInputElement>('swirl')];
  const [twinBtn, pauseBtn, againBtn] = [$('twin'), $('pause'), $('again')];
  const [split, pct, left, result] = [$('split'), $('pct'), $('left'), $('result')];
  const stop = new AbortController();
  const on = { signal: stop.signal };

  let level = innerWidth < 700 ? 1 : 0;
  let runs: FluidRun[] = [];
  let images: ImageData[] = [];
  /** On during the twin challenge. */
  let twin = false;
  let steps = 0;
  let over = false;
  /** What the challenge tank is at, on its way to the sliders. */
  let now: Setting = { ...CALM };
  let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = true;

  function reset(warm: number) {
    steps = 0;
    over = false;
    now = { ...CALM };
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
    const want = { stickiness: Number(visc.value), swirl: Number(swirl.value) };
    now = twin ? ease(now, want) : want;
    for (const r of runs) {
      tune(r, now.stickiness, now.swirl);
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
    if (!twin) return;
    pct.textContent = percent();
    left.textContent = `${Math.max(0, Math.ceil(SECONDS - steps / STEPS_PER_SECOND))} s`;
  }
  const percent = () => `${(gap(runs[0], runs[1]) * 100).toFixed(1)}%`;

  /** Ends the challenge if it is decided, and leaves the last picture standing. */
  function judge() {
    const how = twin && !over && outcome(gap(runs[0], runs[1]), steps);
    if (!how) return;
    over = true;
    running = false;
    sync();
    const won = how === 'win';
    const seconds = Math.round(steps / STEPS_PER_SECOND);
    result.textContent = won ? 'The twins came apart.' : 'Time is up.';
    end({
      outcome: how,
      headline: won ? 'You broke the twins apart.' : 'Still twins.',
      you: [percent(), won ? `different after ${seconds} seconds, from a nudge of 0.001.` : `different after ${seconds} seconds. You needed ${APART * 100}%.`],
      video: ['1 millionth', 'off in one box’s speed, and the smoke still parted ways.'],
      note: won ? 'Swirls make a tiny difference grow. That is why real smoke is so hard to predict.' : 'Sticky smoke without swirl stays calm, so the tiny difference dies out. Turn the swirl up and the stickiness down.',
      share: won
        ? `I made two copies of the same smoke ${percent()} different in ${seconds} seconds. They started a nudge of 0.001 apart.`
        : `My two copies of the same smoke were still ${percent()} different after ${seconds} seconds. They started a nudge of 0.001 apart.`,
    });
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
      steps++;
      due -= STEP_MS;
    }
    draw();
    judge();
    if (over) return;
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

  let at: { c: Element; x: number; y: number } | null = null;
  tank.addEventListener('pointermove', (e) => {
    const c = (e.target as Element).closest('canvas');
    if (!c) return;
    const box = c.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    if (at?.c === c) for (const r of runs) stir(r, x, y, (x - at.x) * r.g.w * 0.7, (y - at.y) * r.g.h * 0.7);
    at = { c, x, y };
  }, on);
  for (const end of ['pointerleave', 'pointerup', 'pointercancel']) tank.addEventListener(end, () => (at = null), on);

  function challenge(start: boolean) {
    twin = start;
    const set = start ? CALM : FREE;
    visc.value = String(set.stickiness);
    swirl.value = String(set.swirl);
    twinBtn.textContent = start ? 'Back to one smoke' : 'Twin challenge';
    result.textContent = start ? 'Both start calm. Move the sliders: the tank follows slowly. Stirring alone keeps twins alike.' : 'Drag through the smoke.';
    tank.classList.toggle('twin', start);
    free.reset();
    canvases[1].hidden = split.hidden = !start;
    reset(start ? 0 : 160);
    if (start) running = true;
    sync();
  }
  function again() {
    if (capped) running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    challenge(!capped);
    capped = false;
    (twin ? visc : twinBtn).focus({ preventScroll: true });
  }
  const end = ending(root, again, stop.signal);
  /** Free play has no win or lose, so it ends by itself. The challenge has its own clock. */
  let capped = false;
  const free = cap(() => {
    capped = true;
    running = false;
    sync();
    end({
      outcome: 'shown',
      headline: 'That was the smoke.',
      you: [`${CAP_MS / 1000} s`, 'of live smoke, with your stirring and your sliders.'],
      video: ['1 millionth', 'off in one box’s speed, and the smoke still parted ways.'],
      note: 'Try again, then press Twin challenge to race two copies apart.',
    });
  });
  const played = () => {
    if (!twin && !capped) free.start();
  };
  for (const el of [visc, swirl]) el.addEventListener('input', played, on);
  for (const el of [pauseBtn, againBtn, $('stir')]) el.addEventListener('click', played, on);
  tank.addEventListener('pointerdown', played, on);
  twinBtn.addEventListener('click', () => challenge(!twin), on);
  pauseBtn.addEventListener('click', () => {
    running = !running;
    sync();
  }, on);
  againBtn.addEventListener('click', () => {
    reset(0);
  }, on);
  // The same stir without a pointer: a gust from a random side.
  $('stir').addEventListener('click', () => {
    const side = Math.random() < 0.5 ? -1 : 1;
    for (let i = 0; i < 5; i++) for (const r of runs) stir(r, 0.5 - side * (0.24 - i * 0.1), 0.62 - i * 0.05, side * 5, -1.5);
    if (!running) (step(), draw());
  }, on);

  // Rotating a phone or resizing the window changes the tank's shape. Height-only changes (the phone's address bar) don't count.
  let width = tank.clientWidth;
  const ro = new ResizeObserver(() => {
    if (!tank.clientWidth || Math.abs(tank.clientWidth - width) < 2) return; // 0: hidden behind the end screen
    width = tank.clientWidth;
    if (!over) reset(twin ? 0 : 160);
  });
  ro.observe(tank);

  reset(160);
  sync();
  return {
    pause: () => ((active = false), free.pause(), sync()),
    resume: () => ((active = true), free.resume(), sync()),
    destroy: () => (free.reset(), stop.abort(), ro.disconnect(), cancelAnimationFrame(raf)),
  };
};
