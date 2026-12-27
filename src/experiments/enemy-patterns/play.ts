import { ending } from '../end.ts';
import type { Mount } from '../types.ts';
import { paint } from './draw.ts';
import { HALF, MOVES, NAMES, ROUNDS, scores, SEED, summary, TURNS, working, type Move } from './rules.ts';

const SCENE_MS = 700;

export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-enemy="${name}"]`)!;
  const ctx = $<HTMLCanvasElement>('screen').getContext('2d')!;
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
    if (!done) return;
    const won = after === HALF;
    end({
      outcome: won ? 'win' : 'lose',
      headline: won ? 'You called every move.' : 'The rule had them all.',
      you: [`${after} of ${HALF}`, `with the rule, and ${blind} of ${HALF} blind.`],
      video: ['Not random', `The seed and the rule give every move. A blind guess is right 1 time in ${MOVES.length} on average.`],
      note: `${won ? '' : `To win, call all ${HALF} moves once you can see the rule. `}Seed ${SEED} gives the same moves every time.`,
      share: summary(guesses),
    });
  }

  function guess(move: Move) {
    if (guesses.length === ROUNDS) return;
    guesses.push(move);
    show();
    animate(lastMove()!);
  }

  function again() {
    guesses = [];
    show();
    finish();
    root.querySelector<HTMLButtonElement>('[data-move]')!.focus({ preventScroll: true });
  }

  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-move]')) b.addEventListener('click', () => guess(b.dataset.move as Move), on);
  const end = ending(root, again, stop.signal);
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
