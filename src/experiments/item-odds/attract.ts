import { P } from '../palette.ts';
import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';
import { ITEMS } from '../../algo/itemOdds.ts';
import { icon } from './draw.ts';

export const scene: Scene = (ctx, w, h) => (tick) => {
  ctx.fillStyle = P.ink;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = P.raised;
  ctx.fillRect(0, h - 12, w, 12);
  ctx.fillStyle = P.orangeHover;
  ctx.fillRect(w - 27, 3, 24, 24);
  ctx.fillStyle = P.night;
  ctx.fillRect(w - 26, 4, 22, 22);
  icon(ctx, ITEMS[Math.floor(tick / 6) % ITEMS.length], w - 15, 15);
  drawGuy(ctx, 14, h - 14, 1, 'stand');
  ctx.fillStyle = P.orangeHover;
  ctx.fillRect(7, h - 16, 15, 5);
  ctx.fillStyle = P.cream;
  ctx.fillRect(7, h - 11, 4, 3);
  ctx.fillRect(18, h - 11, 4, 3);
  for (let x = w - ((tick * 2) % 20); x > -8; x -= 20) ctx.fillRect(x, h - 5, 8, 1);
};
