import { BOSSES } from '../../algo/megaman6.ts';
import { perfectOrder, weaknessFights } from '../../algo/bossOrder.ts';
import { ending } from '../end.ts';
import type { Mount } from '../types.ts';
import { outcome } from './rules.ts';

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
    const k = weaknessFights(BOSSES, order).length;
    for (const b of buttons) {
      const boss = BOSSES.find((x) => x.name === b.dataset.pick)!;
      const i = order.indexOf(boss.name);
      // aria-disabled, not disabled, so keyboard focus stays put after a pick
      b.setAttribute('aria-disabled', String(i >= 0));
      b.classList.toggle('hit', i >= 0);
      b.querySelector('b')!.textContent = i >= 0 ? `${i + 1}. ${boss.name}` : boss.name;
      b.querySelector('span')!.textContent = i >= 0 ? 'Beaten' : `Weak to ${weapon(boss.weakTo)}`;
    }
    bars.forEach((bar) => bar.classList.toggle('me', outcome(order) === 'win' && Number(bar.dataset.bar) === k));
    result.textContent = order.length ? `You have ${weapon(order.at(-1)!)}. Who is weak to it? (${k} of 7)` : 'Pick your first boss';
  }

  function finish(shown = false) {
    const k = weaknessFights(BOSSES, order).length;
    const perfect = outcome(order) === 'win';
    const missed = BOSSES.find((b) => b.name === order.at(-1))!;
    end({
      outcome: shown ? 'shown' : perfect ? 'win' : 'lose',
      headline: shown ? 'This is a perfect run.' : perfect ? 'A perfect run.' : `${missed.name} was the hard way.`,
      you: [`${k} of 7`, shown ? 'weakness fights, in an order we picked for you.' : perfect ? 'weakness fights. No order does better.' : 'weakness fights before your first miss.'],
      video: [`${counts[7]} of 40,320`, 'orders are perfect: 7 weakness fights of 7.'],
      note: shown ? `The order: ${order.join(', ')}. Now find one that starts with another boss.` : perfect ? undefined : `${missed.name} is weak to ${weapon(missed.weakTo)}. After the first fight, pick the boss who is weak to the weapon you just won.`,
      share: shown ? undefined : `I hit ${k} of 7 weaknesses in a row in my Mega Man 6 boss order. Only ${counts[7]} of the 40,320 possible orders hit all 7.`,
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
      if (outcome(order)) finish();
    }, on);
  $('clear').addEventListener('click', () => ((order = []), paint()), on);
  $('show').addEventListener('click', () => {
    order = perfectOrder(BOSSES, BOSSES[Math.floor(Math.random() * BOSSES.length)].name);
    paint();
    finish(true);
  }, on);
  paint();
  return { pause() {}, resume() {}, destroy: () => stop.abort() };
};
