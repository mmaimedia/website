import { GENESIS, load, multiplyRace, NES } from '../../algo/frameBudget.ts';
import { ending } from '../end.ts';
import { cap } from '../cap.ts';
import type { Mount } from '../types.ts';
import { paint } from './draw.ts';
import { fits, fps, GOAL, most, outcome, percent, START, summary, verdict, type Choice } from './rules.ts';

const HEADLINES = { win: 'Fast, yes. But not Sonic.', draw: 'Full speed, but not a full hill.', lose: 'The NES could not keep up.' };

export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-speed="${name}"]`)!;
  const ctx = $<HTMLCanvasElement>('screen').getContext('2d')!;
  const slider = $<HTMLInputElement>('slider');
  const table = $<HTMLButtonElement>('table');
  const go = $<HTMLButtonElement>('go');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  const choice: Choice = { runners: START, table: false };
  let frame = 0;
  let ended = false;
  /** Sixtieths of a second since the last picture, and the frames each machine has finished. */
  let last: number | undefined;
  let [nes, genesis] = [0, 0];

  function show() {
    slider.value = String(choice.runners);
    $('runners').textContent = String(choice.runners);
    table.setAttribute('aria-pressed', String(choice.table));
    $('table-state').textContent = choice.table ? 'on' : 'off';
    const loads = { nes: load(NES, choice.runners, choice.table), genesis: load(GENESIS, choice.runners) };
    for (const key of ['nes', 'genesis'] as const) {
      for (const part of ['game', 'runners', 'slopes'] as const) $(`${key}-${part}`).style.width = `${(loads[key][part] / loads[key].total) * loads[key].share * 100}%`;
      $(`${key}-used`).textContent = `${percent(loads[key].share)}%`;
      $(`${key}-used`).classList.toggle('over', loads[key].share > 1);
    }
    const text = verdict(choice);
    if ($('result').textContent !== text) $('result').textContent = text;
    paint(ctx, choice, nes, genesis);
  }

  /** `timed`: the demo's time ran out, so what stands is shown with no win or loss. */
  function finish(timed = false) {
    if (ended) return;
    ended = true;
    clock.reset();
    const result = outcome(choice);
    const used = load(NES, choice.runners, choice.table);
    end({
      outcome: timed ? 'shown' : result,
      headline: timed ? 'That was the frame budget.' : HEADLINES[result],
      you: [`${choice.runners} ${choice.runners === 1 ? 'runner' : 'runners'}`, `at ${fps(used.wait)} frames a second on the NES, ${choice.table ? 'on ramps with no loop.' : 'on real curves.'}`],
      video: [`${Math.round(multiplyRace())} to 1`, 'Roughly: multiplications the Genesis finishes while the NES does one.'],
      note: fits(choice)
        ? `By our estimate the NES carries ${most(false)} runners on real curves and ${most(true)} on ramps. The Genesis had the curves, the loop and most of its frame left.`
        : `It needed ${percent(used.share)}% of a frame. ${choice.table ? 'Try fewer runners.' : 'Try fewer runners, or the NES shortcut.'}`,
      share: summary(choice),
    });
  }

  const clock = cap(() => finish(true));

  function again() {
    ended = false;
    clock.reset();
    Object.assign(choice, { runners: START, table: false });
    show();
    slider.focus({ preventScroll: true });
  }

  function tick(t: number) {
    const passed = last === undefined ? 0 : Math.min(6, ((t - last) / 1000) * 60);
    last = t;
    genesis += passed / load(GENESIS, choice.runners).wait;
    nes += passed / load(NES, choice.runners, choice.table).wait;
    paint(ctx, choice, Math.floor(nes), Math.floor(genesis));
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(frame);
    last = undefined;
    clock.resume();
    if (!still.matches) frame = requestAnimationFrame(tick);
  }

  slider.addEventListener('input', () => ((choice.runners = Number(slider.value)), clock.start(), show()), on);
  slider.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.repeat) return;
    e.preventDefault();
    finish();
  }, on);
  table.addEventListener('click', () => ((choice.table = !choice.table), clock.start(), show()), on);
  go.addEventListener('click', () => finish(), on);
  still.addEventListener('change', resume, on);
  const end = ending(root, again, stop.signal);
  go.disabled = false;
  show();
  resume();
  // The canvas labels use the pixel font, which may still be loading.
  document.fonts.load('8px "Press Start 2P"').then(() => !stop.signal.aborted && show());
  return { pause: () => (cancelAnimationFrame(frame), clock.pause()), resume, destroy: () => (cancelAnimationFrame(frame), clock.reset(), stop.abort()) };
};
