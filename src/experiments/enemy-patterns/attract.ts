import { P } from '../palette.ts';
import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';
import { beetle } from './draw.ts';

export const scene: Scene = (ctx, w, h) => (tick) => {
  const t = (tick % 45) / 45;
  const turn = Math.floor(tick / 45) % 3;
  ctx.fillStyle = P.ink;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = P.brown;
  ctx.fillRect(0, h - 10, w, 10);
  drawGuy(ctx, 11, h - 10, 1, 'stand');
  const arc = Math.sin(t * Math.PI);
  beetle(ctx, w - 15 - (turn === 0 ? arc * 14 : 0), h - 10 - (turn === 1 ? arc * 12 : 0), 0.5);
  if (turn === 2) {
    ctx.fillStyle = P.amber;
    ctx.fillRect(Math.round(w - 32 - t * 20), h - 18, 4, 4);
  }
  // a question mark over the middle: what next?
  ctx.fillStyle = P.orangeLight;
  for (const [x, y] of [[0, 0], [1, 0], [2, 0], [2, 1], [1, 2], [1, 4]]) ctx.fillRect(w / 2 - 3 + x * 2, 7 + y * 2, 2, 2);
};
