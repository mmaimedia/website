// Our own night yard: a house, graves, lamps made of pumpkins, you (the guy), a robot teammate, monsters and neighbours.
import { P } from '../palette.ts';
import type { Moment, Place } from '../../algo/playerTwo.ts';
import { drawGuy } from '../guy.ts';

export const W = 256;
export const H = 224;

type Ctx = CanvasRenderingContext2D;
const box = (ctx: Ctx, colour: string, x: number, y: number, w: number, h: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x), Math.round(y), w, h));

/** (x, y) is the middle of the feet for all of these. */
export function robot(ctx: Ctx, x: number, y: number) {
  box(ctx, P.tealDeep, x - 5, y - 3, 3, 3);
  box(ctx, P.tealDeep, x + 2, y - 3, 3, 3);
  box(ctx, P.teal500, x - 6, y - 11, 12, 8);
  box(ctx, P.teal300, x - 7, y - 21, 14, 9);
  box(ctx, P.ink, x - 5, y - 19, 10, 5);
  box(ctx, P.orangeHover, x - 3, y - 18, 2, 2);
  box(ctx, P.orangeHover, x + 1, y - 18, 2, 2);
  box(ctx, P.teal300, x, y - 24, 1, 3);
}
export function monster(ctx: Ctx, x: number, y: number) {
  box(ctx, P.brownDark, x - 4, y - 3, 3, 3);
  box(ctx, P.brownDark, x + 2, y - 3, 3, 3);
  box(ctx, P.brown, x - 5, y - 11, 10, 8);
  box(ctx, P.brownLight, x - 8, y - 10, 3, 2);
  box(ctx, P.brownLight, x + 5, y - 10, 3, 2);
  box(ctx, P.brownLight, x - 5, y - 19, 10, 8);
  box(ctx, P.ink, x - 3, y - 17, 2, 2);
  box(ctx, P.ink, x + 2, y - 16, 2, 2);
  box(ctx, P.ink, x - 2, y - 13, 5, 1);
}
export function neighbour(ctx: Ctx, x: number, y: number) {
  box(ctx, P.brownDark, x - 3, y - 3, 2, 3);
  box(ctx, P.brownDark, x + 1, y - 3, 2, 3);
  box(ctx, P.orangeLight, x - 5, y - 10, 10, 7);
  box(ctx, P.skin, x - 4, y - 16, 8, 6);
  box(ctx, P.ink, x - 2, y - 14, 1, 2);
  box(ctx, P.ink, x + 2, y - 14, 1, 2);
  box(ctx, P.cream, x - 6, y - 18, 12, 2);
  box(ctx, P.cream, x - 3, y - 22, 6, 4);
}
function item(ctx: Ctx, x: number, y: number) {
  box(ctx, P.amber, x - 4, y - 8, 8, 7);
  box(ctx, P.orangeHover, x - 7, y - 6, 3, 3);
  box(ctx, P.orangeHover, x + 4, y - 6, 3, 3);
  box(ctx, P.cream, x - 2, y - 7, 2, 2);
}

function yard(ctx: Ctx) {
  box(ctx, P.night, 0, 0, W, H);
  box(ctx, P.panel, 0, 40, W, H - 40);
  for (let i = 0; i < 90; i++) box(ctx, P.raised, (i * 71) % W, 46 + ((i * 37) % (H - 50)), 2, 1);
  for (let i = 0; i < 24; i++) box(ctx, P.grey, (i * 97) % W, (i * i * 7) % 34, 1, 1);
  for (const [dx, dy, w, h] of [[3, 0, 8, 14], [1, 1, 12, 12], [0, 3, 14, 8]]) box(ctx, P.cream, 214 + dx, 8 + dy, w, h);
  box(ctx, P.mist, 218, 12, 3, 3);
  box(ctx, P.mist, 222, 17, 2, 2);
  // the house
  box(ctx, P.black, 22, 20, 64, 24);
  for (let i = 0; i < 10; i++) box(ctx, P.black, 22 + i * 3, 19 - i, 64 - i * 6, 1);
  for (const x of [32, 66]) box(ctx, P.amber, x, 28, 9, 8);
  for (const [x, y] of [[130, 36], [160, 38], [190, 35]]) {
    box(ctx, P.line, x, y - 9, 9, 11);
    box(ctx, P.line, x + 1, y - 11, 7, 2);
  }
  for (const [x, y] of [[12, 208], [242, 200], [105, 44]]) {
    box(ctx, P.orange, x - 6, y - 8, 12, 9);
    box(ctx, P.teal, x - 1, y - 11, 2, 3);
    box(ctx, P.amber, x - 4, y - 6, 2, 2);
    box(ctx, P.amber, x + 2, y - 6, 2, 2);
    box(ctx, P.amber, x - 3, y - 2, 6, 1);
  }
}

const tag = (ctx: Ctx, words: string, colour: string, x: number, y: number) => {
  ctx.font = '8px monospace';
  ctx.textAlign = 'center';
  const w = ctx.measureText(words).width + 4;
  const left = Math.min(W - w, Math.max(0, x - w / 2));
  box(ctx, P.ink, left, y - 8, w, 10);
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
  tag(ctx, 'YOU', P.orangeHover, you[0], you[1] + 10);
  tag(ctx, 'P2', P.teal300, mate[0], mate[1] + 10);
  if (numbers)
    m.options.forEach((o, i) => {
      const same = m.options.findIndex((t) => t.at[0] === o.at[0] && t.at[1] === o.at[1]);
      tag(ctx, String(i + 1), P.cream, o.at[0] + (i - same) * 12, o.at[1] - 26);
    });
}
