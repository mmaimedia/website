import { P } from '../palette.ts';
import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';
import { monster, neighbour, robot } from './draw.ts';

/** He and his teammate split up: one stops the monster, one fetches the neighbour. */
export const scene: Scene = (ctx, w, h) => (tick) => {
  const t = tick % 120;
  ctx.fillStyle = P.night;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = P.panel;
  ctx.fillRect(0, 14, w, h - 14);
  ctx.fillStyle = P.cream;
  ctx.fillRect(50, 3, 5, 5);
  const go = Math.min(1, t / 60);
  if (t < 75) monster(ctx, 52, 24);
  neighbour(ctx, 52 - (t > 60 ? Math.min(30, t - 60) : 0), 40);
  drawGuy(ctx, 12 + go * 24, 26, 1, t > 60 && t < 90 ? 'punch' : go < 1 && t % 8 < 4 ? 'walk' : 'stand');
  robot(ctx, 9 + go * 32, 41);
};
