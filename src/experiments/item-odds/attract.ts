import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';
import { ITEMS } from '../../algo/itemOdds.ts';
import { icon } from './draw.ts';

export const scene: Scene = (ctx, w, h) => (tick) => {
  ctx.fillStyle = '#0f1117';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#2b2c36';
  ctx.fillRect(0, h - 12, w, 12);
  ctx.fillStyle = '#ef8f1c';
  ctx.fillRect(w - 27, 3, 24, 24);
  ctx.fillStyle = '#1a1433';
  ctx.fillRect(w - 26, 4, 22, 22);
  icon(ctx, ITEMS[Math.floor(tick / 6) % ITEMS.length], w - 15, 15);
  drawGuy(ctx, 14, h - 14, 1, 'stand');
  ctx.fillStyle = '#ef8f1c';
  ctx.fillRect(7, h - 16, 15, 5);
  ctx.fillStyle = '#f4e9d4';
  ctx.fillRect(7, h - 11, 4, 3);
  ctx.fillRect(18, h - 11, 4, 3);
  for (let x = w - ((tick * 2) % 20); x > -8; x -= 20) ctx.fillRect(x, h - 5, 8, 1);
};
