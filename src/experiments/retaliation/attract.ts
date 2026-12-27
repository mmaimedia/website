import type { Scene } from '../types.ts';
import { drawGuy } from '../guy.ts';

export const scene: Scene = (ctx, w, h) => (tick) => {
  const t = (tick % 60) / 60;
  const floor = h - 10;
  const box = (colour: string, x: number, y: number, bw: number, bh: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x), Math.round(y), bw, bh));
  box('#0f1117', 0, 0, w, h);
  box('#784421', 0, floor, w, 10);
  // the teammate
  box('#19b5a0', w - 15, floor - 14, 11, 14);
  box('#19b5a0', w - 14, floor - 22, 9, 8);
  box('#ffd65c', w - 12, floor - 19, 2, 2);
  drawGuy(ctx, 10, floor, 1, 'stand');
  // the chest, and a coin flying to each side in turn
  box('#9a5a2d', w / 2 - 7, floor - 9, 14, 9);
  box('#ffd65c', w / 2 - 1, floor - 7, 2, 3);
  const side = tick % 120 < 60 ? -1 : 1;
  box('#ffd65c', w / 2 - 2 + side * t * (w / 2 - 14), floor - 12 - Math.sin(t * Math.PI) * 16, 4, 4);
};
