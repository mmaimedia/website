import type { Mount } from '../types.ts';
import { paint } from './draw.ts';
import { distance, done, drift, meters, move, newLap, progress, summary, type Lap } from './rules.ts';

const FRAME_MS = 50;
const DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] } as const;
type Dir = keyof typeof DIRS;
const KEYS: Record<string, Dir> = { w: 'up', s: 'down', a: 'left', d: 'right', arrowup: 'up', arrowdown: 'down', arrowleft: 'left', arrowright: 'right' };

// The end screen carries the video and subscribe links itself, so this demo never calls onPlayed for the banner.
export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-lock="${name}"]`)!;
  const screen = $<HTMLCanvasElement>('screen');
  const ctx = screen.getContext('2d')!;
  const share = $<HTMLButtonElement>('share');
  const byHand = $('byhand');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  const straight = drift();
  /** What is holding each direction down: a key or a pointer. */
  const held = new Map<string, Dir>();
  let lap: Lap = newLap(false);
  let hand: Lap | undefined;
  let timer: number | undefined;

  function show() {
    const over = done(lap);
    paint(ctx, lap, { hand: hand?.trail, drift: over && lap.locked ? straight.points : undefined });
    $('distance').textContent = meters(distance(lap));
    $('progress').textContent = `${Math.floor(progress(lap) * 100)}%`;
    for (const b of root.querySelectorAll<HTMLElement>('[data-dir]')) b.classList.toggle('held', [...held.values()].includes(b.dataset.dir as Dir));
  }

  function words() {
    $('mode').textContent = lap.locked ? 'Lap 2: locked on' : 'Lap 1: by hand';
    $('help').textContent = lap.locked
      ? 'Left and right now go around the bot, up and down go toward and away from it.'
      : 'Arrows move you on the map. Hold two to go diagonally.';
    const over = done(lap);
    $('pad').hidden = over;
    $('next').hidden = !(over && !lap.locked);
    $('end').hidden = !(over && lap.locked);
    if (!over) $('result').textContent = lap.locked ? 'Locked on to the marked bot. Hold left or right.' : 'Start walking, either way round.';
    else if (!lap.locked) $('result').textContent = `Lap done. You strayed up to ${meters(lap.off)} from the 5 m line.`;
    else {
      $('result').textContent = `Locked on, you strayed ${meters(lap.off)}.`;
      $('verdict').textContent = `By hand: ${meters(hand!.off)} off the line. Locked on: ${meters(lap.off)}. The dashed path is the same lap in straight steps with no correction: it ends ${meters(straight.end)} away, the video’s “almost 5.8 meters”.`;
    }
  }

  function release() {
    held.clear();
    clearInterval(timer);
    timer = undefined;
  }

  function frame() {
    const sum = [0, 0];
    for (const dir of new Set(held.values())) DIRS[dir].forEach((v, i) => (sum[i] += v));
    move(lap, sum[0], sum[1]);
    const over = done(lap);
    if (over) release();
    show();
    if (!over) return;
    words();
    $(lap.locked ? 'again' : 'next').focus({ preventScroll: true });
  }

  function press(source: string, dir: Dir) {
    if (done(lap) || held.get(source) === dir) return;
    held.set(source, dir);
    // the first press steps at once, so a tap moves too
    if (timer === undefined) {
      timer = window.setInterval(frame, FRAME_MS);
      frame();
    } else show();
  }

  function lift(source: string) {
    if (!held.delete(source)) return;
    if (!held.size) release();
    show();
  }

  function start(locked: boolean) {
    release();
    lap = newLap(locked);
    if (!locked) hand = undefined;
    byHand.hidden = true;
    share.textContent = 'Copy my result & comment on YouTube';
    words();
    show();
    screen.focus({ preventScroll: true });
  }

  const lockOn = () => {
    if (!done(lap) || lap.locked) return;
    hand = lap;
    start(true);
  };

  for (const b of root.querySelectorAll<HTMLButtonElement>('[data-dir]')) {
    const dir = b.dataset.dir as Dir;
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      b.setPointerCapture(e.pointerId);
      press(`pointer ${e.pointerId}`, dir);
    }, on);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) b.addEventListener(type, (e) => lift(`pointer ${e.pointerId}`), on);
    b.addEventListener('contextmenu', (e) => e.preventDefault(), on);
    // Enter or Space held on a focused arrow holds it too.
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      press(`button ${dir}`, dir);
    }, on);
    b.addEventListener('keyup', () => lift(`button ${dir}`), on);
    b.addEventListener('blur', () => lift(`button ${dir}`), on);
  }
  $('next').addEventListener('click', lockOn, on);
  $('restart').addEventListener('click', () => start(false), on);
  $('again').addEventListener('click', () => start(false), on);
  share.addEventListener('click', () => {
    const text = summary(hand!, lap);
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
    if (e.ctrlKey || e.metaKey || e.altKey || from.closest('input, textarea')) return;
    const key = e.key.toLowerCase();
    if (key === 'l') return lockOn();
    const dir = KEYS[key];
    // Arrows scroll the page, so they only play while the focus is on the demo.
    if (!dir || (key.startsWith('arrow') && !root.contains(from)) || done(lap)) return;
    e.preventDefault();
    press(`key ${key}`, dir);
  }, on);
  document.addEventListener('keyup', (e) => lift(`key ${e.key.toLowerCase()}`), on);
  const pause = () => {
    release();
    show();
  };
  window.addEventListener('blur', pause, on);
  words();
  show();
  return { pause, resume() {}, destroy: () => (release(), stop.abort()) };
};
