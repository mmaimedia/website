import { P } from '../palette.ts';
import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';

export const scene: Scene = (ctx, w, h) => (tick) => {
  const a = (tick % 90) * ((2 * Math.PI) / 90);
  const box = (colour: string, x: number, y: number, bw: number, bh: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x), Math.round(y), bw, bh));
  box(P.ink, 0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  for (let i = 0; i < 24; i++) box(P.line, cx + Math.cos((i * Math.PI) / 12) * 21, cy + Math.sin((i * Math.PI) / 12) * 14, 1, 1);
  // the bot, bracketed
  box(P.orangeDeep, cx - 4, cy - 4, 8, 8);
  box(P.amber, cx - 2, cy - 2, 1, 1);
  box(P.amber, cx + 1, cy - 2, 1, 1);
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      box(P.teal400, cx + sx * 7 - (sx > 0 ? 3 : 0), cy + sy * 7, 3, 1);
      box(P.teal400, cx + sx * 7, cy + sy * 7 - (sy > 0 ? 3 : 0), 1, 3);
    }
  const y = cy + Math.sin(a) * 14;
  drawGuy(ctx, cx + Math.cos(a) * 21, y + 8, 1, 'walk');
};
