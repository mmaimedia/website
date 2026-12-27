import { GENESIS, MARIO, NES, SONIC, start, step } from '../../algo/frameBudget.ts';
import { ending } from '../end.ts';
import type { Mount } from '../types.ts';
import { paint } from './draw.ts';
import { best, limit, outcome, over, RUN_FRAMES, RUNS, summary, used, verdict } from './rules.ts';

const HEADLINES = { win: 'You found the NES screen’s limit.', draw: 'Sonic’s speed fits, but there was more.', lose: 'The screen could go much faster.' };

export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-speed="${name}"]`)!;
  const ctx = $<HTMLCanvasElement>('screen').getContext('2d')!;
  const slider = $<HTMLInputElement>('slider');
  const go = $<HTMLButtonElement>('run');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  let speeds: number[] = [];
  let frame = 0;
  /** Set while a run is playing: ends it at once. */
  let finish: (() => void) | undefined;
  let screens: { nes: ReturnType<typeof start>; genesis: ReturnType<typeof start> } | undefined;

  const chosen = () => Number(slider.value);
  function choose(v: number) {
    slider.value = String(v);
    $('speed').textContent = String(chosen());
  }

  function show() {
    const last = speeds.at(-1);
    $('runs').textContent = String(speeds.length);
    $('best').textContent = String(best(speeds));
    $('result').textContent = last ? verdict(last) : 'Pick a speed, then run.';
    for (const [key, m] of [['nes', NES], ['genesis', GENESIS]] as const) {
      const share = last ? used(m, last) : 0;
      $(`${key}-bar`).style.width = `${Math.min(100, share)}%`;
      $(`${key}-bar`).classList.toggle('over', share > 100);
      $(`${key}-used`).textContent = last ? `${share}%` : 'not run yet';
    }
  }

  function done() {
    finish = undefined;
    go.disabled = false;
    show();
    if (!over(speeds)) return;
    const result = outcome(speeds);
    end({
      outcome: result,
      headline: HEADLINES[result],
      you: [`${best(speeds)} px`, 'a frame, the fastest your NES screen kept up with.'],
      video: [`${SONIC} px`, `a frame for Sonic, and ${MARIO} for Mario.`],
      note: `In our one-column-a-frame model the NES screen keeps up to ${limit(NES)} and the Genesis to ${limit(GENESIS)}, so screen painting alone does not rule out Sonic’s speed.`,
      share: summary(speeds),
    });
  }

  function launch() {
    if (finish || over(speeds)) return;
    const speed = chosen();
    speeds.push(speed);
    go.disabled = true;
    $('result').textContent = `Running at ${speed} px a frame…`;
    let now = { nes: start(NES), genesis: start(GENESIS) };
    let frames = 0;
    const advance = (to: number) => {
      for (; frames < to; frames++) now = { nes: step(now.nes, NES, speed), genesis: step(now.genesis, GENESIS, speed) };
      screens = now;
      paint(ctx, screens, to < RUN_FRAMES);
    };
    finish = () => {
      cancelAnimationFrame(frame);
      advance(RUN_FRAMES);
      done();
    };
    if (still.matches) return finish();
    let began: number | undefined;
    const tick = (t: number) => {
      began ??= t;
      const to = Math.floor(((t - began) / 1000) * 60);
      if (to >= RUN_FRAMES) return finish!();
      advance(to);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  function again() {
    speeds = [];
    screens = undefined;
    choose(MARIO);
    show();
    paint(ctx, screens);
    slider.focus({ preventScroll: true });
  }

  slider.addEventListener('input', () => choose(chosen()), on);
  slider.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.repeat) return;
    e.preventDefault();
    launch();
  }, on);
  go.addEventListener('click', launch, on);
  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-preset]')) b.addEventListener('click', () => choose(b.dataset.preset === 'sonic' ? SONIC : MARIO), on);
  const end = ending(root, again, stop.signal);
  go.disabled = false;
  choose(MARIO);
  show();
  paint(ctx, screens);
  // The canvas labels use the pixel font, which may still be loading.
  document.fonts.load('8px "Press Start 2P"').then(() => !finish && paint(ctx, screens));
  return { pause: () => finish?.(), resume() {}, destroy: () => (cancelAnimationFrame(frame), stop.abort()) };
};
