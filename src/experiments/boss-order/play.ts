import { BOSSES } from '../../algo/megaman6.ts';
import { perfectOrder, weaknessFights } from '../../algo/bossOrder.ts';
import { ending } from '../end.ts';
import type { Mount } from '../types.ts';

export const mount: Mount = (root) => {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-boss="${name}"]`)!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-pick]')];
  const bars = [...root.querySelectorAll<HTMLElement>('[data-bar]')];
  const counts: number[] = JSON.parse($('bars').dataset.counts!);
  const result = $('result');
  const stop = new AbortController();
  const on = { signal: stop.signal };
  const weapon = (boss: string) => BOSSES.find((b) => b.name === boss)!.gives;
  let order: string[] = [];

  function paint() {
    const hits = weaknessFights(BOSSES, order);
    const done = order.length === BOSSES.length;
    const k = hits.length;
    for (const b of buttons) {
      const boss = BOSSES.find((x) => x.name === b.dataset.pick)!;
      const i = order.indexOf(boss.name);
      // aria-disabled, not disabled, so keyboard focus stays put after a pick
      b.setAttribute('aria-disabled', String(i >= 0));
      b.classList.toggle('hit', hits.includes(boss.name));
      b.classList.toggle('hard', i >= 0 && !hits.includes(boss.name));
      b.querySelector('b')!.textContent = i >= 0 ? `${i + 1}. ${boss.name}` : boss.name;
      b.querySelector('span')!.textContent = i < 0 ? `Weak to ${weapon(boss.weakTo)}` : hits.includes(boss.name) ? 'Hit his weakness' : 'Beaten the hard way';
    }
    bars.forEach((bar) => bar.classList.toggle('me', done && Number(bar.dataset.bar) === k));
    const left = BOSSES.length - order.length;
    if (!order.length) result.textContent = 'Pick your first boss';
    else if (!done) result.textContent = `${k} weakness ${k === 1 ? 'fight' : 'fights'} so far, ${left} ${left === 1 ? 'boss' : 'bosses'} to go`;
    else if (k === BOSSES.length - 1) result.textContent = `Perfect. Only ${counts[k]} of 40,320 orders do this.`;
    else result.textContent = `${k} of 7. ${counts.slice(k + 1).reduce((a, b) => a + b, 0).toLocaleString('en-US')} orders beat yours.`;
  }

  function finish(shown = false) {
    const k = weaknessFights(BOSSES, order).length;
    const perfect = k === BOSSES.length - 1;
    const better = counts.slice(k + 1).reduce((a, b) => a + b, 0).toLocaleString('en-US');
    end({
      outcome: shown ? 'shown' : perfect ? 'win' : 'lose',
      headline: shown ? 'This is a perfect run.' : perfect ? 'A perfect run.' : 'Not a perfect run.',
      you: [`${k} of 7`, shown ? 'weakness fights, in an order we picked for you.' : perfect ? 'weakness fights. No order does better.' : `weakness fights. ${better} orders do better.`],
      video: [`${counts[7]} of 40,320`, 'orders are perfect: 7 weakness fights of 7.'],
      note: shown ? `The order: ${order.join(', ')}. Now find one that starts with another boss.` : perfect ? undefined : 'The first fight is always the hard way. After it, look for the boss who is weak to the weapon you just won.',
      share: shown ? undefined : `I hit ${k} of 7 weaknesses in my Mega Man 6 boss order. Only ${counts[7]} of the 40,320 possible orders hit all 7.`,
    });
  }
  const clear = () => {
    order = [];
    paint();
    buttons[0].focus({ preventScroll: true });
  };
  const end = ending(root, clear, stop.signal);

  for (const b of buttons)
    b.addEventListener('click', () => {
      if (order.includes(b.dataset.pick!)) return;
      order.push(b.dataset.pick!);
      paint();
      if (order.length === BOSSES.length) finish();
    }, on);
  $('undo').addEventListener('click', () => (order.pop(), paint()), on);
  $('clear').addEventListener('click', () => ((order = []), paint()), on);
  $('show').addEventListener('click', () => {
    order = perfectOrder(BOSSES, BOSSES[Math.floor(Math.random() * BOSSES.length)].name);
    paint();
    finish(true);
  }, on);
  paint();
  return { pause() {}, resume() {}, destroy: () => stop.abort() };
};
