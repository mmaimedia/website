import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';

/** He beats a stage, the bridge drops, he crosses. */
export const scene: Scene = (ctx, w, h) => (tick) => {
  const t = tick % 120;
  const box = (colour: string, x: number, y: number, bw: number, bh: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x), Math.round(y), bw, bh));
  const y = 22;
  box('#123a4d', 0, 0, w, h);
  for (const [x, wy] of [[27, 6], [33, 33], [28, 13]]) box('#1f5a6e', x, wy, 5, 1);
  for (const [x, bw] of [[0, 23], [39, w - 39]]) (box('#d9b26a', x, 5, bw, 31), box('#2f7a4a', x ? x + 2 : 0, 7, bw - 2, 27));
  box('#f0d9a0', 0, y - 1, 23, 3);
  box('#f0d9a0', 39, y - 1, 12, 3);
  const beaten = t > 30;
  box('#1c1b23', 8, y - 5, 11, 11);
  box(beaten ? '#19b5a0' : '#ef8f1c', 9, y - 4, 9, 9);
  box('#5b5f73', 49, y - 9, 11, 13);
  for (const x of [49, 53, 58]) box('#5b5f73', x, y - 11, 2, 2);
  box('#1c1b23', 53, y - 2, 3, 6);
  const angle = (1 - Math.min(1, Math.max(0, (t - 32) / 14))) * 1.4;
  for (let d = 0; d <= 8; d++) {
    const wood = d % 4 < 2 ? '#c6895a' : '#8a5a33';
    box(wood, 23 + Math.cos(angle) * d - 1, y - 2 - Math.sin(angle) * d, 2, 5);
    box(wood, 39 - Math.cos(angle) * d - 1, y - 2 - Math.sin(angle) * d, 2, 5);
  }
  const go = Math.min(1, Math.max(0, (t - 52) / 40));
  drawGuy(ctx, 13 + go * 34, y + 4, 1, beaten && t < 48 ? 'parry' : go > 0 && go < 1 && t % 8 < 4 ? 'walk' : 'stand');
};
