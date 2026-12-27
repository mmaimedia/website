import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';

export const scene: Scene = (ctx, w, h) => (tick) => {
  ctx.fillStyle = '#1d2440';
  ctx.fillRect(0, 0, w, h);
  for (let x = -((tick * 3) % 8); x < w; x += 8) {
    ctx.fillStyle = '#784421';
    ctx.fillRect(x, h - 10, 7, 10);
    ctx.fillStyle = '#ef8f1c';
    ctx.fillRect(x, h - 10, 7, 1);
  }
  drawGuy(ctx, 22, h - 10, 1, Math.floor(tick / 4) % 2 ? 'walk' : 'stand');
  // the unpainted edge closing in
  const gap = Math.max(0, (tick % 90) - 40) / 2;
  ctx.fillStyle = '#05050a';
  ctx.fillRect(w - gap, 0, gap, h);
  ctx.fillStyle = '#e5484d';
  for (let y = 2; y < h; y += 8) ctx.fillRect(w - gap + 2, y, 2, 2);
};
