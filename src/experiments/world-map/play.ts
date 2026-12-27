import { beat, bit, fly, IDS, isOpen, lose, route, stages, VIDEO, walk, type SpotId, type State } from '../../algo/worldMap.ts';
import { ending } from '../end.ts';
import type { Mount } from '../types.ts';
import { H, paint, place, rest, W } from './draw.ts';
import { around, BEGIN, count, direction, LIMIT, name, neighbour, outcome, summary, type Dir } from './rules.ts';

const STEP_MS = 260;
const BRIDGE_MS = 450;
const KEYS: Record<string, Dir> = { a: 'left', w: 'up', s: 'down', d: 'right', arrowleft: 'left', arrowup: 'up', arrowdown: 'down', arrowright: 'right' };
const HELLO = 'Four turns are gone. You are at stage 7: get to the castle, top right.';

export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(id: string) => root.querySelector<T>(`[data-map="${id}"]`)!;
  const canvas = $<HTMLCanvasElement>('screen');
  const ctx = canvas.getContext('2d')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  let state: State = BEGIN;
  let over = false;
  let frame = 0;

  /** Jumps to the end of whatever is moving. */
  function finish() {
    cancelAnimationFrame(frame);
    paint(ctx, rest(state));
  }
  function animate(ms: number, draw: (t: number) => void) {
    cancelAnimationFrame(frame);
    if (still.matches) return finish();
    let start: number | undefined;
    const step = (now: number) => {
      start ??= now;
      const t = Math.min(1, (now - start) / ms);
      if (t === 1) return finish();
      draw(t);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function show(words: string) {
    const open = isOpen(state, state.at);
    const usable = (id: string, yes: boolean) => $(id).setAttribute('aria-disabled', String(!yes));
    $('turns').textContent = String(state.turns);
    $('stages').textContent = String(stages(state));
    $('result').textContent = words;
    $('around').textContent = around(state);
    $('beat-word').textContent = state.at === 'robot' ? 'Beat the robot' : 'Beat the stage';
    usable('beat', open);
    usable('lose', open);
    usable('fly', !!fly(state));
    $('fly-word').textContent = state.kite ? 'Fly over it' : state.flown ? 'Kite used' : 'No kite yet';

    const result = outcome(state);
    if (!result) return;
    over = true;
    const won = result === 'win';
    const best = state.flown ? VIDEO.skip : VIDEO.plain;
    const met = won && state.turns === best.turns;
    end({
      outcome: result,
      headline: !won ? (state.turns < LIMIT ? 'Nothing left to beat, and the bridge is up.' : 'Out of turns.') : met ? `${best.turns} turns, the same as the video.` : 'You made it to the castle.',
      you: [count(state.turns, 'turn'), `and ${count(stages(state), 'stage')}${state.flown ? ', one skipped' : ''}${won ? '.' : '. No castle.'}`],
      video: [count(best.turns, 'turn'), `and ${best.stages} stages${state.flown ? ', one skipped' : ', without items'}: the best on its map.`],
      note: `The map was counting your turns, odd or even, and nothing else. One bridge is down on even, the other on odd. ${won && state.flown && met ? 'The skip made the count odd at the last bridge.' : won && met ? `There is a faster way: ${VIDEO.skip.turns} turns, with the kite from the hut.` : 'Walking is free, so get to the last bridge after an odd number of turns.'}`,
      share: summary(state),
    });
  }

  function stroll(steps: State[]) {
    const from = place(state.at);
    const before = state;
    state = steps.at(-1)!;
    const got = state.kite && !before.kite;
    const spots = [from, ...steps.map((s) => place(s.at))];
    animate(STEP_MS * steps.length, (t) => {
      const i = Math.min(steps.length - 1, Math.floor(t * steps.length));
      const u = t * steps.length - i;
      const [a, b] = [spots[i], spots[i + 1]];
      paint(ctx, { ...rest(before), x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, pose: Math.floor(t * steps.length * 4) % 2 ? 'walk' : 'stand' });
    });
    show(got ? 'You found a kite. It can carry you over one stage.' : isOpen(state, state.at) ? `You are at ${name(state.at)}. Beat it to get past.` : `You walked to ${name(state.at)}.`);
  }
  function go(to: SpotId | undefined) {
    if (over) return;
    if (!to) return show('No path that way.');
    const next = walk(state, to);
    if (typeof next !== 'string') return stroll([next]);
    show(next === 'bridge' ? 'That bridge is up. Something has to change first.' : `${name(state.at)[0].toUpperCase()}${name(state.at).slice(1)} is in the way. Beat it, or go back ${direction(state.at, state.from)}.`);
  }
  function act(next: State | undefined, words: string) {
    if (over) return;
    if (!next) return show(isOpen(state, state.at) ? 'You have no kite for that.' : 'Nothing to beat here. Walk on.');
    const [was, now] = [bit(state), bit(next)];
    state = next;
    const settled = rest(state);
    if (was === now) finish();
    else animate(BRIDGE_MS, (t) => paint(ctx, { ...settled, pose: 'parry', bridges: now ? [1 - t, t] : [t, 1 - t] }));
    show(words);
  }
  const beatIt = () => act(beat(state), `You beat ${name(state.at)}. Both bridges moved.`);
  const loseIt = () => act(lose(state), `You lost a life at ${name(state.at)}. Both bridges moved.`);
  const flyIt = () => act(fly(state), `You flew over ${name(state.at)}. No turn, and the bridges stayed put.`);

  function again() {
    state = BEGIN;
    over = false;
    show(HELLO);
    finish();
    root.querySelector<HTMLButtonElement>('[data-dir="right"]')!.focus({ preventScroll: true });
  }

  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-dir]')) b.addEventListener('click', () => go(neighbour(state.at, b.dataset.dir as Dir)), on);
  $('beat').addEventListener('click', beatIt, on);
  $('lose').addEventListener('click', loseIt, on);
  $('fly').addEventListener('click', flyIt, on);
  // Tap a spot to walk there.
  canvas.addEventListener('click', (e) => {
    if (over) return;
    const r = canvas.getBoundingClientRect();
    const [x, y] = [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
    const far = (id: SpotId) => Math.hypot(place(id)[0] - x, place(id)[1] - y);
    const to = IDS.reduce((a, b) => (far(b) < far(a) ? b : a));
    if (far(to) > 18 || to === state.at) return;
    const steps = route(state, to);
    if (steps) stroll(steps);
    else if (typeof walk(state, to) === 'string' && walk(state, to) !== 'none') go(to);
    else show(`You cannot walk to ${name(to)} from here yet.`);
  }, on);
  const end = ending(root, again, stop.signal);
  document.addEventListener('keydown', (e) => {
    const from = e.target as HTMLElement;
    if (over || e.repeat || e.ctrlKey || e.metaKey || e.altKey || from.closest('input, textarea')) return;
    const key = e.key.toLowerCase();
    // Arrows scroll the page, so they only walk while the focus is on the demo.
    if (key.startsWith('arrow') && !root.contains(from)) return;
    const run = KEYS[key] ? () => go(neighbour(state.at, KEYS[key])) : { b: beatIt, l: loseIt, k: flyIt }[key];
    if (!run) return;
    e.preventDefault();
    run();
  }, on);
  show(HELLO);
  finish();
  return { pause: finish, resume() {}, destroy: () => (cancelAnimationFrame(frame), stop.abort()) };
};
