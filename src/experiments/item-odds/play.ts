import { bigChance, ITEMS, NAMES, type Item } from '../../algo/itemOdds.ts';
import { ending } from '../end.ts';
import type { Mount } from '../types.ts';
import { paint } from './draw.ts';
import { bigRolls, BOXES, ordinal, outcome, percent, play, summary, told, winChance, type Turn } from './rules.ts';

const SPIN_MS = 500;
const MOVE_MS = 400;

export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-odds="${name}"]`)!;
  const ctx = $<HTMLCanvasElement>('screen').getContext('2d')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  const starts = [...root.querySelectorAll<HTMLButtonElement>('[data-start]')];
  const roll = $<HTMLButtonElement>('roll');
  let start = 8;
  let turns: Turn[] = [];
  let frame = 0;
  const place = () => turns.at(-1)?.to ?? start;

  /** Jumps to the end of the scene being played. */
  function finish() {
    cancelAnimationFrame(frame);
    paint(ctx, place(), turns.at(-1)?.item);
  }
  /** The box spins, then your kart moves. */
  function animate(turn: Turn) {
    cancelAnimationFrame(frame);
    if (still.matches) return finish();
    let begun: number | undefined;
    const step = (now: number) => {
      begun ??= now;
      const ms = now - begun;
      if (ms >= SPIN_MS + MOVE_MS) return finish();
      const item: Item = ms < SPIN_MS ? ITEMS[Math.floor(ms / 70) % ITEMS.length] : turn.item;
      paint(ctx, turn.from + (turn.to - turn.from) * Math.max(0, (ms - SPIN_MS) / MOVE_MS), item);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function show() {
    const last = turns.at(-1);
    const now = place();
    $('box').textContent = String(turns.length);
    $('place').textContent = ordinal(now);
    $('result').textContent = last ? told(last) : `From ${ordinal(start)}: ${percent(bigChance(start))} a powerful first item, ${percent(winChance(start))} chance to win.`;
    $('rolls').textContent = turns.length ? `So far: ${turns.map((t) => NAMES[t.item]).join(', ')}.` : 'Choose any starting place.';
    $('from').textContent = ordinal(now);
    for (const row of root.querySelectorAll<HTMLElement>('[data-item]')) {
      row.querySelector('[data-cell="grade"]')!.textContent = row.dataset.grades![now - 1];
      row.querySelector('[data-cell="chance"]')!.textContent = `${row.dataset.chances!.split(',')[now - 1]}%`;
    }
    for (const b of starts) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.start) === start));
      b.disabled = turns.length > 0;
    }
    if (turns.length < BOXES) return;
    const result = outcome(now);
    end({
      outcome: result,
      headline: result === 'win' ? `You won from ${ordinal(start)}.` : result === 'draw' ? `On the podium in ${ordinal(now)}.` : `You finished ${ordinal(now)}.`,
      you: [ordinal(now), `from ${ordinal(start)}. ${bigRolls(turns)} of your ${BOXES} boxes held a powerful item.`],
      video: ['8th', 'has the best odds of a powerful item. The further back, the better; it gives no numbers.'],
      note: `By our weights a box holds a powerful item ${percent(bigChance(1))} of the time in 1st and ${percent(bigChance(8))} in 8th. So our race is won ${percent(winChance(1))} of the time from 1st and ${percent(winChance(8))} from 8th: the better items make up much of the gap, not all of it.`,
      share: summary(start, turns),
    });
  }

  function open() {
    if (turns.length === BOXES) return;
    const turn = play(place());
    turns.push(turn);
    show();
    animate(turn);
  }

  function pick(p: number) {
    if (turns.length) return;
    start = p;
    show();
    finish();
  }

  function again() {
    turns = [];
    show();
    finish();
    roll.focus({ preventScroll: true });
  }

  for (const b of starts) b.addEventListener('click', () => pick(Number(b.dataset.start)), on);
  roll.addEventListener('click', open, on);
  const end = ending(root, again, stop.signal);
  document.addEventListener('keydown', (e) => {
    const from = e.target as HTMLElement;
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || from.closest('input, textarea')) return;
    // Space already presses a focused button or link; only elsewhere on the demo do we take it over.
    const spare = root.contains(from) && !from.closest('button, a, [data-end="panel"]');
    if (/^[1-8]$/.test(e.key)) pick(Number(e.key));
    else if (e.key.toLowerCase() === 'r' || (e.key === ' ' && spare)) open();
    else return;
    e.preventDefault();
  }, on);
  show();
  finish();
  return { pause: finish, resume() {}, destroy: () => (cancelAnimationFrame(frame), stop.abort()) };
};
