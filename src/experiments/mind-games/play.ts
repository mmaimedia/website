import { EQ } from '../../algo/fireball.ts';
import type { Mount } from '../types.ts';
import { paint } from './draw.ts';
import { jumpRate, OUTCOMES, play, ROUNDS, score, signed, summary, type Move, type Round } from './rules.ts';

const SCENE_MS = 700;

// The end screen carries the video and subscribe links itself, so this demo never calls onPlayed for the banner.
export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-mind="${name}"]`)!;
  const ctx = $<HTMLCanvasElement>('screen').getContext('2d')!;
  const share = $<HTMLButtonElement>('share');
  const byHand = $('byhand');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  let history: Round[] = [];
  let frame = 0;

  /** Jumps to the end of the scene being played. */
  function finish() {
    cancelAnimationFrame(frame);
    paint(ctx, history.at(-1), 1);
  }
  function animate(round: Round) {
    cancelAnimationFrame(frame);
    if (still.matches) return paint(ctx, round, 1);
    let start: number | undefined;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / SCENE_MS);
      paint(ctx, round, t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function show() {
    const last = history.at(-1);
    const done = history.length === ROUNDS;
    $('round').textContent = String(history.length);
    $('score').textContent = signed(score(history));
    $('result').textContent = last ? `${OUTCOMES[`${last.rival} ${last.you}`]} ${signed(last.points)}` : 'Pick your first move.';
    $('guess').textContent = last ? `Before you chose, it put your chance of jumping at ${Math.round(last.guess * 100)}%.` : 'It has not seen you move yet.';
    $('moves').hidden = done;
    $('end').hidden = !done;
    if (!done) return;
    const total = score(history);
    const who = total > 0 ? 'You out-read it' : total < 0 ? 'It read you' : 'Dead even';
    $('verdict').textContent = `${who}: ${signed(total)} points. You jumped ${Math.round(jumpRate(history) * 100)}% of the time; the video’s mix jumps ${EQ.jump * 100}%, at random, and averages ${EQ.value}.`;
  }

  function move(you: Move) {
    if (history.length === ROUNDS) return;
    const round = play(history, you);
    history.push(round);
    show();
    animate(round);
    if (history.length === ROUNDS) $('again').focus({ preventScroll: true });
  }

  function again() {
    history = [];
    byHand.hidden = true;
    share.textContent = 'Copy my result & comment on YouTube';
    show();
    finish();
    root.querySelector<HTMLButtonElement>('[data-move="jump"]')!.focus({ preventScroll: true });
  }

  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-move]')) b.addEventListener('click', () => move(b.dataset.move as Move), on);
  $('again').addEventListener('click', again, on);
  share.addEventListener('click', () => {
    const text = summary(history);
    const fallback = () => {
      byHand.hidden = false;
      const area = byHand.querySelector('textarea')!;
      area.value = text;
      area.select();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => (share.textContent = 'Copied: now paste it'), fallback);
    else fallback();
    window.open($<HTMLAnchorElement>('watch').href, '_blank', 'noopener');
  }, on);
  document.addEventListener('keydown', (e) => {
    const from = e.target as HTMLElement;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || from.closest('input, textarea')) return;
    // Arrows scroll the page, so they only play while the focus is on the demo.
    const inside = root.contains(from);
    const key = e.key.toLowerCase();
    const you = key === 'j' || (inside && key === 'arrowup') ? 'jump' : key === 's' || (inside && key === 'arrowdown') ? 'stay' : undefined;
    if (!you) return;
    e.preventDefault();
    move(you);
  }, on);
  show();
  finish();
  return { pause: finish, resume() {}, destroy: () => (cancelAnimationFrame(frame), stop.abort()) };
};
