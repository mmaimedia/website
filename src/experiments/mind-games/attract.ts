import { P } from '../palette.ts';
import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';

export const scene: Scene = (ctx, w, h) => (tick) => {
  const t = (tick % 60) / 60;
  ctx.fillStyle = P.ink;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = P.brown;
  ctx.fillRect(0, h - 10, w, 10);
  ctx.fillStyle = P.grey;
  ctx.fillRect(w - 13, h - 24, 9, 14);
  ctx.fillRect(w - 12, h - 31, 7, 6);
  ctx.fillStyle = P.amber;
  ctx.fillRect(w - 11, h - 29, 2, 2);
  const jump = Math.max(0, Math.sin((t - 0.25) * 2 * Math.PI));
  drawGuy(ctx, 11, h - 10 - Math.round(jump * 13), 1, jump ? 'jump' : 'stand');
  ctx.fillStyle = P.amber;
  ctx.fillRect(Math.round(w - 18 - t * w), h - 19, 5, 5);
};
