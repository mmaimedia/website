import { GRAB, SHARE, type Move } from '../../algo/retaliation.ts';
import type { Mount } from '../types.ts';
import { paint } from './draw.ts';
import { BEST_SCORE, matchRounds, OUTCOMES, play, ROUNDS, score, shuffle, summary, theirScore, TIT_FOR_TAT_SCORE, TOTAL_ROUNDS, WORDS, type Round } from './rules.ts';

const SCENE_MS = 700;

// The end screen carries the video and subscribe links itself, so this demo never calls onPlayed for the banner.
export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-loot="${name}"]`)!;
  const ctx = $<HTMLCanvasElement>('screen').getContext('2d')!;
  const share = $<HTMLButtonElement>('share');
  const byHand = $('byhand');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  let order = shuffle();
  let history: Round[] = [];
  let frame = 0;

  /** The picture of the latest round at time t. */
  function draw(t: number) {
    const match = matchRounds(history);
    const before = match.slice(0, -1);
    paint(ctx, match.at(-1), t, Math.floor(Math.max(0, history.length - 1) / ROUNDS), score(before), theirScore(before));
  }
  /** Jumps to the end of the scene being played. */
  function finish() {
    cancelAnimationFrame(frame);
    draw(1);
  }
  function animate() {
    cancelAnimationFrame(frame);
    if (still.matches) return draw(1);
    let start: number | undefined;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / SCENE_MS);
      draw(t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function show() {
    const match = matchRounds(history);
    const last = history.at(-1);
    const number = Math.max(1, Math.ceil(history.length / ROUNDS));
    const done = history.length === TOTAL_ROUNDS;
    const over = history.length > 0 && history.length % ROUNDS === 0;
    $('match').textContent = String(number);
    $('round').textContent = String(match.length);
    $('score').textContent = String(score(history));
    let text = last ? `${OUTCOMES[`${last.you} ${last.them}`]} You get ${last.yourPoints}, they get ${last.theirPoints}.` : 'Pick your first move.';
    if (over) text += ` Teammate ${number} was ${last!.mate.name.replace(/^The/, 'the')}: it ${last!.mate.rule}. This match: you ${score(match)}, them ${theirScore(match)}.`;
    if (over && !done) text += ' A new teammate steps up.';
    $('result').textContent = text;
    $('log').replaceChildren(
      ...match.map((r, i) => {
        const row = document.createElement('tr');
        for (const cell of [i + 1, WORDS[r.you], WORDS[r.them], `${r.yourPoints} / ${r.theirPoints}`]) row.insertCell().textContent = String(cell);
        return row;
      }),
    );
    $('moves').hidden = done;
    $('end').hidden = !done;
    if (!done) return;
    const total = score(history);
    const who = total >= BEST_SCORE ? 'The most possible' : total > TIT_FOR_TAT_SCORE ? 'You beat tit-for-tat' : total === TIT_FOR_TAT_SCORE ? 'You matched tit-for-tat' : 'Tit-for-tat does better';
    $('verdict').textContent = `${who}: you scored ${total}. Tit-for-tat in your seat scores ${TIT_FOR_TAT_SCORE}, and knowing who is who the most is ${BEST_SCORE}.`;
  }

  function move(you: Move) {
    if (history.length === TOTAL_ROUNDS) return;
    history.push(play(order, history, you));
    show();
    animate();
    if (history.length === TOTAL_ROUNDS) $('again').focus({ preventScroll: true });
  }

  function again() {
    order = shuffle();
    history = [];
    byHand.hidden = true;
    share.textContent = 'Copy my result & comment on YouTube';
    show();
    finish();
    root.querySelector<HTMLButtonElement>('[data-move="share"]')!.focus({ preventScroll: true });
  }

  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-move]')) b.addEventListener('click', () => move(b.dataset.move === 'grab' ? GRAB : SHARE), on);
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
    const key = e.key.toLowerCase();
    if (key !== 's' && key !== 'g') return;
    e.preventDefault();
    move(key === 'g' ? GRAB : SHARE);
  }, on);
  show();
  finish();
  return { pause: finish, resume() {}, destroy: () => (cancelAnimationFrame(frame), stop.abort()) };
};
