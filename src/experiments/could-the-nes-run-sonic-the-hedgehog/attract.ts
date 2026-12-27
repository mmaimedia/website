import { P } from '../palette.ts';
import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';

const up = (x: number) => 7 * (1 - Math.cos((x / 62) * 2 * Math.PI));

export const scene: Scene = (ctx, w, h) => (tick) => {
  ctx.fillStyle = P.teal900;
  ctx.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x++) {
    const top = Math.round(h - 8 - up(x));
    ctx.fillStyle = P.brown;
    ctx.fillRect(x, top, 1, h - top);
    ctx.fillStyle = P.orangeHover;
    ctx.fillRect(x, top, 1, 1);
  }
  // runners join one by one until the frame is over full, and everything slows down
  const t = tick % 180;
  const crowd = 1 + Math.min(3, Math.floor(t / 35));
  const moved = t < 105 ? t * 2 : 210 + Math.floor((t - 105) / 6) * 4;
  for (let i = 0; i < crowd; i++) {
    const x = (moved + i * 20) % (w + 16) - 8;
    drawGuy(ctx, x, Math.round(h - 8 - up(Math.max(0, Math.min(w, x)))), 1, Math.floor(moved / 8 + i) % 2 ? 'walk' : 'stand');
  }
  const over = crowd === 4;
  ctx.fillStyle = P.ink;
  ctx.fillRect(3, 3, 44, 5);
  ctx.fillStyle = over ? P.orange : P.teal500;
  ctx.fillRect(3, 3, over ? 55 : crowd * 13, 5);
  ctx.fillStyle = P.cream;
  ctx.fillRect(47, 2, 1, 7);
};
