import { P } from '../palette.ts';
import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';

/** He beats a stage, the bridge drops, he crosses. */
export const scene: Scene = (ctx, w, h) => (tick) => {
  const t = tick % 120;
  const box = (colour: string, x: number, y: number, bw: number, bh: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x), Math.round(y), bw, bh));
  const y = 22;
  box(P.teal900, 0, 0, w, h);
  for (const [x, wy] of [[27, 6], [33, 33], [28, 13]]) box(P.teal800, x, wy, 5, 1);
  for (const [x, bw] of [[0, 23], [39, w - 39]]) (box(P.creamDim, x, 5, bw, 31), box(P.tealDeep, x ? x + 2 : 0, 7, bw - 2, 27));
  box(P.sand, 0, y - 1, 23, 3);
  box(P.sand, 39, y - 1, 12, 3);
  const beaten = t > 30;
  box(P.ink, 8, y - 5, 11, 11);
  box(beaten ? P.teal500 : P.orangeHover, 9, y - 4, 9, 9);
  box(P.steel, 49, y - 9, 11, 13);
  for (const x of [49, 53, 58]) box(P.steel, x, y - 11, 2, 2);
  box(P.ink, 53, y - 2, 3, 6);
  const angle = (1 - Math.min(1, Math.max(0, (t - 32) / 14))) * 1.4;
  for (let d = 0; d <= 8; d++) {
    const wood = d % 4 < 2 ? P.brownLight : P.brown;
    box(wood, 23 + Math.cos(angle) * d - 1, y - 2 - Math.sin(angle) * d, 2, 5);
    box(wood, 39 - Math.cos(angle) * d - 1, y - 2 - Math.sin(angle) * d, 2, 5);
  }
  const go = Math.min(1, Math.max(0, (t - 52) / 40));
  drawGuy(ctx, 13 + go * 34, y + 4, 1, beaten && t < 48 ? 'parry' : go > 0 && go < 1 && t % 8 < 4 ? 'walk' : 'stand');
};
