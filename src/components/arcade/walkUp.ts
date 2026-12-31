/**
 * Starting a game: the company's guy walks out in front of the chosen cabinet, turns his back to us, takes the controls and
 * plays, then the camera goes into the screen and the demo's page opens. Another click or key press skips straight to the game.
 */
import type { PlayerPose } from './art.ts';

const STEP_MS = 110;
const PLAY_MS = 90;
/** If anything stalls, the game still opens. */
const LIMIT_MS = 4500;

export function walkUp(room: HTMLElement) {
  const guy = room.querySelector<HTMLElement>('li.player');
  const main = room.closest('main');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!guy || !main) return;

  let run: AbortController | undefined;
  let moves: Animation[] = [];
  let zoomed: HTMLElement | undefined;

  const pose = (name: PlayerPose) => guy.querySelectorAll<SVGGElement>('g').forEach((g) => g.classList.toggle('on', g.dataset.pose === name));
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const move = (el: Element, to: Keyframe[], duration: number, easing = 'linear') => {
    const m = el.animate(to, { duration, easing, fill: 'forwards' });
    moves.push(m);
    return m.finished.catch(() => {}); // cancelled: reset() has put everything back
  };
  /** Swaps between poses until `during` is over. */
  const act = async (poses: PlayerPose[], ms: number, during: Promise<unknown>, signal: AbortSignal) => {
    let i = 0;
    const next = () => !signal.aborted && pose(poses[i++ % poses.length]);
    next();
    const id = setInterval(next, ms);
    await during;
    clearInterval(id);
  };

  const reset = () => {
    run?.abort();
    run = undefined;
    moves.forEach((m) => m.cancel());
    moves = [];
    zoomed?.classList.remove('zoomed');
    room.classList.remove('playing');
    pose('front');
  };

  async function play(cab: HTMLAnchorElement, signal: AbortSignal) {
    const screen = cab.querySelector<HTMLElement>('.screen')!;
    const at = 'calc(var(--cab) * var(--at))';
    // nearer to us, so bigger: 0.73 of a cabinet wide puts his hands on the controls
    const near = 'scale(calc(0.73 / var(--wide)))';
    const out = `translate(${at}, 34px) ${near}`;
    const front = `translate(0, 34px) ${near}`;

    await act(['frontStepA', 'frontStepB'], STEP_MS, move(guy!, [{ transform: `translate(${at}, 0)` }, { transform: out }], 330), signal);
    await act(['sideStepA', 'sideStepB'], STEP_MS, move(guy!, [{ transform: out }, { transform: front }], 550), signal);
    pose('back');
    await move(guy!, [{ transform: front }, { transform: `translate(0, 14px) ${near}` }], 170);
    if (signal.aborted) return;
    pose('grab');
    await wait(180);
    if (signal.aborted) return;

    // the camera: the whole page grows round the screen until the screen covers the window, passing over his shoulder
    const s = screen.getBoundingClientRect();
    const m = main!.getBoundingClientRect();
    const [w, h] = [document.documentElement.clientWidth, window.innerHeight];
    const [x, y] = [s.left + s.width / 2, s.top + s.height / 2];
    main!.style.transformOrigin = `${x - m.left}px ${y - m.top}px`;
    const zoom = async () => {
      await wait(560);
      if (signal.aborted) return;
      move(guy!, [{ opacity: 1 }, { opacity: 0 }], 420, 'ease-in');
      await move(main!, [{ transform: 'none' }, { transform: `translate(${w / 2 - x}px, ${h / 2 - y}px) scale(${Math.max(w / s.width, h / s.height) * 1.02})` }], 650, 'cubic-bezier(0.6, 0, 0.8, 0.6)');
    };
    await act(['playLeft', 'grab', 'playRight', 'playLeft', 'playRight', 'grab'], PLAY_MS, zoom(), signal);
    if (signal.aborted) return;
    zoomed = cab;
    cab.classList.add('zoomed');
  }

  // The lane has already had its say: a swipe, or a click that only turns the ring, arrives here prevented.
  room.addEventListener('click', (e) => {
    const cab = (e.target as Element).closest<HTMLAnchorElement>('a.cab');
    if (!cab || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (run || calm.matches || cab.closest('li')!.dataset.slot !== '0') return; // the link opens at once
    e.preventDefault();
    run = new AbortController();
    const { signal } = run;
    let gone = false;
    const go = () => {
      if (gone || signal.aborted) return;
      gone = true;
      location.href = cab.href;
    };
    document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: cab.href }));
    room.classList.add('playing');
    cab.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    setTimeout(() => {
      window.addEventListener('pointerdown', go, { signal });
      window.addEventListener('keydown', (k) => (k.key === 'Escape' ? reset() : go()), { signal });
    });
    setTimeout(go, LIMIT_MS);
    play(cab, signal).then(go, go);
  });

  // The browser may keep this page for the Back button: leave it as it was.
  window.addEventListener('pagehide', reset);
  // Only a started game melts into its page; other links open as usual.
  window.addEventListener('pageswap', (e) => {
    const change = (e as Event & { viewTransition?: { ready: Promise<void>; finished: Promise<void>; skipTransition(): void } }).viewTransition;
    // skipping rejects these; that is fine
    change?.ready.catch(() => {});
    change?.finished.catch(() => {});
    if (!zoomed) change?.skipTransition();
  });
}
