import { CUTOFF, SESSION, type Place } from '../../algo/playerTwo.ts';
import { ending } from '../end.ts';
import type { Mount } from '../types.ts';
import { paint } from './draw.ts';
import { LEVEL, NEIGHBOURS, outcome, play, START, summary, type State, type Turn } from './rules.ts';

const WALK_MS = 500;
const percent = (p: number) => (p < 0.01 ? 'under 1%' : `${Math.round(p * 100)}%`);

export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(id: string) => root.querySelector<T>(`[data-two="${id}"]`)!;
  const ctx = $<HTMLCanvasElement>('screen').getContext('2d')!;
  const jobs = [...root.querySelectorAll<HTMLButtonElement>('[data-job]')];
  const next = $<HTMLButtonElement>('next');
  const slider = $<HTMLInputElement>('cut');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  let state: State = START;
  /** The turn on show, once you have picked. */
  let turn: (Turn & { mine: number; cutoff: number }) | undefined;
  let frame = 0;

  const moment = () => LEVEL[turn ? turn.next.step - 1 : state.step];
  /** Both walk a good way towards their jobs; `t` runs from 0 to 1. */
  function draw(t: number) {
    const m = moment();
    const toward = (from: Place, i: number, aside: number): Place => {
      const to = m.options[i].at;
      return [from[0] + (to[0] + aside - from[0]) * t * 0.8, from[1] + (to[1] - from[1]) * t * 0.8];
    };
    if (!turn) return paint(ctx, m, m.p1, m.p2);
    paint(ctx, m, toward(m.p1, turn.mine, -12), toward(m.p2, turn.mate.pick, 12), false);
  }
  function finish() {
    cancelAnimationFrame(frame);
    draw(1);
  }
  function walk() {
    cancelAnimationFrame(frame);
    if (still.matches) return finish();
    let start: number | undefined;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / WALK_MS);
      draw(t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function show() {
    const m = moment();
    const s = turn?.next ?? state;
    $('step').textContent = String(turn ? s.step : s.step + 1);
    $('you').textContent = String(s.you);
    $('mate').textContent = String(s.mate);
    jobs.forEach((b, i) => {
      const o = m.options[i];
      b.hidden = !o;
      if (!o) return;
      b.setAttribute('aria-disabled', String(!!turn));
      b.toggleAttribute('data-mine', turn?.mine === i);
      b.toggleAttribute('data-theirs', turn?.mate.pick === i);
      b.querySelector('.words')!.textContent = o.words;
      b.querySelector('.marks')!.textContent = turn ? [percent(o.p), turn.mine === i && 'you', turn.mate.pick === i && 'Player 2'].filter(Boolean).join(' · ') : '';
    });
    next.hidden = !turn;
    next.textContent = turn && outcome(turn.next) ? 'See the end' : 'Next moment';
    $('result').textContent = turn ? turn.words : 'Pick your job.';
    if (!turn) return void ($('verdict').textContent = '');
    const { by } = turn.mate;
    const conf = m.confidence.toFixed(2);
    const cut = turn.cutoff.toFixed(2);
    $('verdict').textContent =
      (by === 'kev' ? `Player 2 was ${conf} sure, at least ${cut}. It uses its pick.` : `Player 2 was ${conf} sure, under ${cut}. The rules pick.`) +
      (m.late ? ' (In the video this pick came too late.)' : '');
  }

  function pick(mine: number) {
    if (turn || !LEVEL[state.step].options[mine] || outcome(state)) return;
    const cutoff = Number(slider.value);
    turn = { ...play(state, mine, cutoff), mine, cutoff };
    show();
    walk();
    next.focus({ preventScroll: true });
  }
  function advance() {
    if (!turn) return;
    state = turn.next;
    const result = outcome(state);
    if (!result) {
      turn = undefined;
      show();
      finish();
      return jobs[0].focus({ preventScroll: true });
    }
    cancelAnimationFrame(frame);
    const out = result !== 'lose';
    end({
      outcome: result,
      headline: result === 'win' ? 'Everybody made it home.' : out ? 'You both made it, but not everybody.' : state.you < 1 ? 'You went down.' : 'Player 2 went down.',
      you: [`${state.saved} of ${NEIGHBOURS}`, `neighbours home, after ${state.step} of ${LEVEL.length} moments.`],
      video: [`${SESSION.saved} of ${SESSION.of}`, 'neighbours saved in the video’s game.'],
      note: `The rules always save the neighbour first. Player 2 does not. Move the slider and compare.`,
      share: summary(state),
    });
  }
  function again() {
    state = START;
    turn = undefined;
    show();
    finish();
    jobs[0].focus({ preventScroll: true });
  }

  jobs.forEach((b, i) => b.addEventListener('click', () => pick(i), on));
  next.addEventListener('click', advance, on);
  slider.addEventListener('input', () => ($('cut-value').textContent = Number(slider.value).toFixed(2)), on);
  const end = ending(root, again, stop.signal);
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('textarea')) return;
    const i = Number(e.key) - 1;
    if (i >= 0 && i < jobs.length) pick(i);
  }, on);
  slider.value = String(CUTOFF);
  show();
  finish();
  return { pause: finish, resume() {}, destroy: () => (cancelAnimationFrame(frame), stop.abort()) };
};
