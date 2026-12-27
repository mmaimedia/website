import { P } from '../palette.ts';
import type { Scene } from '../types.ts';

export const scene: Scene = (ctx, w, h) => {
  const at = (k: number) => {
    const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
    return [Math.round(w / 2 + Math.cos(a) * 24), Math.round(h / 2 - 3 + Math.sin(a) * 14)];
  };
  return (tick) => {
    const pos = Math.floor(tick / 14) % 10; // two beats of rest once the loop is closed
    ctx.fillStyle = P.ink;
    ctx.fillRect(0, 0, w, h);
    for (let k = 0; k < 8; k++) {
      const [x, y] = at(k);
      const [nx, ny] = at(k + 1);
      for (let s = 1; s < 5; s++) {
        ctx.fillStyle = k < pos ? P.teal400 : P.line;
        ctx.fillRect(Math.round(x + ((nx - x) * s) / 5), Math.round(y + ((ny - y) * s) / 5), 1, 1);
      }
    }
    for (let k = 0; k < 8; k++) {
      const [x, y] = at(k);
      ctx.fillStyle = k === pos ? P.cream : k < pos ? P.teal : P.orange;
      ctx.fillRect(x - 2, y - 2, 5, 5);
    }
  };
};
