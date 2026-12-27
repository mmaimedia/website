// Our own night yard: a house, graves, lamps made of pumpkins, you (the guy), a robot teammate, monsters and neighbours.
import type { Moment, Place } from '../../algo/playerTwo.ts';
import { drawGuy } from '../guy.ts';

export const W = 256;
export const H = 224;

type Ctx = CanvasRenderingContext2D;
const box = (ctx: Ctx, colour: string, x: number, y: number, w: number, h: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x), Math.round(y), w, h));

/** (x, y) is the middle of the feet for all of these. */
export function robot(ctx: Ctx, x: number, y: number) {
  box(ctx, '#0f6e62', x - 5, y - 3, 3, 3);
  box(ctx, '#0f6e62', x + 2, y - 3, 3, 3);
  box(ctx, '#19b5a0', x - 6, y - 11, 12, 8);
  box(ctx, '#7ce8d8', x - 7, y - 21, 14, 9);
  box(ctx, '#10101a', x - 5, y - 19, 10, 5);
  box(ctx, '#ef8f1c', x - 3, y - 18, 2, 2);
  box(ctx, '#ef8f1c', x + 1, y - 18, 2, 2);
  box(ctx, '#7ce8d8', x, y - 24, 1, 3);
}
export function monster(ctx: Ctx, x: number, y: number) {
  box(ctx, '#3d5a2a', x - 4, y - 3, 3, 3);
  box(ctx, '#3d5a2a', x + 2, y - 3, 3, 3);
  box(ctx, '#6b4f8a', x - 5, y - 11, 10, 8);
  box(ctx, '#8fbf5a', x - 8, y - 10, 3, 2);
  box(ctx, '#8fbf5a', x + 5, y - 10, 3, 2);
  box(ctx, '#8fbf5a', x - 5, y - 19, 10, 8);
  box(ctx, '#10101a', x - 3, y - 17, 2, 2);
  box(ctx, '#10101a', x + 2, y - 16, 2, 2);
  box(ctx, '#10101a', x - 2, y - 13, 5, 1);
}
export function neighbour(ctx: Ctx, x: number, y: number) {
  box(ctx, '#4a2e19', x - 3, y - 3, 2, 3);
  box(ctx, '#4a2e19', x + 1, y - 3, 2, 3);
  box(ctx, '#c2408a', x - 5, y - 10, 10, 7);
  box(ctx, '#e8b98a', x - 4, y - 16, 8, 6);
  box(ctx, '#10101a', x - 2, y - 14, 1, 2);
  box(ctx, '#10101a', x + 2, y - 14, 1, 2);
  box(ctx, '#f4e9d4', x - 6, y - 18, 12, 2);
  box(ctx, '#f4e9d4', x - 3, y - 22, 6, 4);
}
function item(ctx: Ctx, x: number, y: number) {
  box(ctx, '#ffd24a', x - 4, y - 8, 8, 7);
  box(ctx, '#ef8f1c', x - 7, y - 6, 3, 3);
  box(ctx, '#ef8f1c', x + 4, y - 6, 3, 3);
  box(ctx, '#fff6c8', x - 2, y - 7, 2, 2);
}

function yard(ctx: Ctx) {
  box(ctx, '#17122e', 0, 0, W, H);
  box(ctx, '#211a40', 0, 40, W, H - 40);
  for (let i = 0; i < 90; i++) box(ctx, '#2f2757', (i * 71) % W, 46 + ((i * 37) % (H - 50)), 2, 1);
  for (let i = 0; i < 24; i++) box(ctx, '#8f89b8', (i * 97) % W, (i * i * 7) % 34, 1, 1);
  for (const [dx, dy, w, h] of [[3, 0, 8, 14], [1, 1, 12, 12], [0, 3, 14, 8]]) box(ctx, '#f4e9d4', 214 + dx, 8 + dy, w, h);
  box(ctx, '#c9ccd6', 218, 12, 3, 3);
  box(ctx, '#c9ccd6', 222, 17, 2, 2);
  // the house
  box(ctx, '#0e0b1f', 22, 20, 64, 24);
  for (let i = 0; i < 10; i++) box(ctx, '#0e0b1f', 22 + i * 3, 19 - i, 64 - i * 6, 1);
  for (const x of [32, 66]) box(ctx, '#ffd24a', x, 28, 9, 8);
  for (const [x, y] of [[130, 36], [160, 38], [190, 35]]) {
    box(ctx, '#57506f', x, y - 9, 9, 11);
    box(ctx, '#57506f', x + 1, y - 11, 7, 2);
  }
  for (const [x, y] of [[12, 208], [242, 200], [105, 44]]) {
    box(ctx, '#d86a10', x - 6, y - 8, 12, 9);
    box(ctx, '#2f7a4a', x - 1, y - 11, 2, 3);
    box(ctx, '#ffd24a', x - 4, y - 6, 2, 2);
    box(ctx, '#ffd24a', x + 2, y - 6, 2, 2);
    box(ctx, '#ffd24a', x - 3, y - 2, 6, 1);
  }
}

const tag = (ctx: Ctx, words: string, colour: string, x: number, y: number) => {
  ctx.font = '8px monospace';
  ctx.textAlign = 'center';
  const w = ctx.measureText(words).width + 4;
  const left = Math.min(W - w, Math.max(0, x - w / 2));
  box(ctx, '#10101a', left, y - 8, w, 10);
  ctx.fillStyle = colour;
  ctx.fillText(words, left + w / 2, y);
};

/** `you` and `mate` are where the two stand now; `numbers` labels each job with its button number. */
export function paint(ctx: Ctx, m: Moment, you: Place, mate: Place, numbers = true) {
  yard(ctx);
  const together = m.options.filter((o) => o.kind === 'rescue' || o.kind === 'engage');
  for (const o of m.options) {
    const [x, y] = o.at;
    if (o.kind === 'rescue') neighbour(ctx, x, y);
    else if (o.kind === 'grab') item(ctx, x, y);
    else {
      // a monster standing on the neighbour is drawn just beside them
      const onTop = together.some((t) => t !== o && t.at[0] === x && t.at[1] === y);
      monster(ctx, x + (onTop ? 9 : 0), y);
    }
  }
  drawGuy(ctx, you[0], you[1], 2, 'stand');
  robot(ctx, mate[0], mate[1]);
  tag(ctx, 'YOU', '#ef8f1c', you[0], you[1] + 10);
  tag(ctx, 'P2', '#7ce8d8', mate[0], mate[1] + 10);
  if (numbers)
    m.options.forEach((o, i) => {
      const same = m.options.findIndex((t) => t.at[0] === o.at[0] && t.at[1] === o.at[1]);
      tag(ctx, String(i + 1), '#f4e9d4', o.at[0] + (i - same) * 12, o.at[1] - 26);
    });
}
