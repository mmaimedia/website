import type { Mount } from '../types.ts';
import { paint } from './draw.ts';
import { HALF, MOVES, NAMES, ROUNDS, scores, SEED, summary, TURNS, working, type Move } from './rules.ts';

const SCENE_MS = 700;

// The end screen carries the video and subscribe links itself, so this demo never calls onPlayed for the banner.
export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-enemy="${name}"]`)!;
  const ctx = $<HTMLCanvasElement>('screen').getContext('2d')!;
  const share = $<HTMLButtonElement>('share');
  const byHand = $('byhand');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  let guesses: Move[] = [];
  let frame = 0;

  const lastMove = () => (guesses.length ? TURNS[guesses.length - 1].move : undefined);
  /** Jumps to the end of the scene being played. */
  function finish() {
    cancelAnimationFrame(frame);
    paint(ctx, lastMove(), 1);
  }
  function animate(move: Move) {
    cancelAnimationFrame(frame);
    if (still.matches) return paint(ctx, move, 1);
    let start: number | undefined;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / SCENE_MS);
      paint(ctx, move, t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function show() {
    const n = guesses.length;
    const done = n === ROUNDS;
    const ruled = n >= HALF;
    const last = n ? TURNS[n - 1] : undefined;
    const { blind, ruled: after } = scores(guesses);
    $('round').textContent = String(n);
    $('blind').textContent = `${blind} of ${Math.min(n, HALF)}`;
    $('after').textContent = ruled ? `${after} of ${n - HALF}` : 'not yet';
    $('result').textContent = last
      ? `It did: ${NAMES[last.move]}. You said ${NAMES[guesses[n - 1]]}: ${guesses[n - 1] === last.move ? 'right' : 'wrong'}.`
      : 'What will it do first?';
    $('working').textContent = n > HALF ? working(last!) : '';
    $('rule').hidden = !ruled || done;
    if (ruled && !done) $('number').textContent = String(TURNS[n].before);
    $('past').textContent = TURNS.slice(0, HALF).map((t) => t.roll).join(', ');
    $('moves').hidden = done;
    $('end').hidden = !done;
    if (!done) return;
    $('verdict').textContent = `Blind: ${blind} of ${HALF}. With the rule: ${after} of ${HALF}. A blind guess is right 1 time in ${MOVES.length} on average; the seed and the rule give every move. Try again: seed ${SEED} gives the same moves.`;
  }

  function guess(move: Move) {
    if (guesses.length === ROUNDS) return;
    guesses.push(move);
    show();
    animate(lastMove()!);
    if (guesses.length === ROUNDS) $('again').focus({ preventScroll: true });
  }

  function again() {
    guesses = [];
    byHand.hidden = true;
    share.textContent = 'Copy my result & comment on YouTube';
    show();
    finish();
    root.querySelector<HTMLButtonElement>('[data-move]')!.focus({ preventScroll: true });
  }

  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-move]')) b.addEventListener('click', () => guess(b.dataset.move as Move), on);
  $('again').addEventListener('click', again, on);
  share.addEventListener('click', () => {
    const text = summary(guesses);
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
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input, textarea')) return;
    const move = MOVES[Number(e.key) - 1];
    if (!move) return;
    e.preventDefault();
    guess(move);
  }, on);
  show();
  finish();
  return { pause: finish, resume() {}, destroy: () => (cancelAnimationFrame(frame), stop.abort()) };
};
