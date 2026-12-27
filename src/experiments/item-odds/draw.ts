import { drawGuy } from '../guy.ts';
import { PLACES, type Item } from '../../algo/itemOdds.ts';
import { ordinal } from './rules.ts';

export const W = 320;
export const H = 150;
const LANE = W / PLACES;
/** The middle of the kart at a place; 1st is on the right. */
const at = (place: number) => W - (place - 0.5) * LANE;
const RIVALS = ['#19b5a0', '#e5484d', '#8e7cf0', '#ffd65c', '#4f9cf9', '#f08bc0', '#7bc96f'];

type Box = (colour: string, dx: number, dy: number, w: number, h: number) => void;
const boxes = (ctx: CanvasRenderingContext2D, x: number, y: number): Box => (colour, dx, dy, w, h) => {
  ctx.fillStyle = colour;
  ctx.fillRect(Math.round(x + dx), Math.round(y + dy), w, h);
};

/** Our own little pictures of the items, about 20 pixels square, centred on x, y. */
export function icon(ctx: CanvasRenderingContext2D, item: Item, x: number, y: number) {
  const box = boxes(ctx, x, y);
  if (item === 'boost') {
    box('#ef8f1c', -6, -8, 12, 17);
    box('#f4e9d4', -6, -3, 12, 5);
    box('#a6abbd', -3, -11, 6, 3);
  } else if (item === 'oil') {
    box('#08080c', -11, 2, 22, 6);
    box('#08080c', -7, -1, 14, 12);
    box('#8e7cf0', -5, 2, 6, 2);
  } else if (item === 'puck') {
    box('#a6abbd', -10, -4, 20, 9);
    box('#f4e9d4', -8, -6, 16, 3);
    box('#19b5a0', -10, 0, 20, 2);
  } else if (item === 'seeker') {
    box('#e5484d', -8, -4, 13, 9);
    box('#e5484d', 5, -2, 4, 5);
    box('#f4e9d4', 0, -2, 3, 4);
    box('#ffd65c', -12, -2, 4, 5);
  } else if (item === 'shrink') {
    box('#4f9cf9', -10, -10, 20, 3);
    box('#4f9cf9', -10, 8, 20, 3);
    box('#f4e9d4', -5, -5, 10, 3);
    box('#f4e9d4', -5, 3, 10, 3);
    box('#f4e9d4', -2, -1, 4, 3);
  } else if (item === 'overdrive') {
    box('#ffd65c', 0, -11, 6, 7);
    box('#ffd65c', -4, -5, 7, 7);
    box('#ffd65c', -4, -1, 12, 4);
    box('#ffd65c', -1, 2, 6, 5);
    box('#ffd65c', -4, 7, 5, 5);
  } else {
    box('#8e7cf0', -5, -10, 10, 20);
    box('#8e7cf0', -10, -5, 20, 10);
    box('#f4e9d4', -3, -3, 6, 6);
  }
}

function kart(ctx: CanvasRenderingContext2D, x: number, y: number, colour: string) {
  const box = boxes(ctx, x, y);
  box(colour, -14, -14, 28, 8);
  box(colour, -8, -20, 12, 6);
  box('#08080c', -15, -8, 9, 8);
  box('#08080c', 6, -8, 9, 8);
}

/** You at `place` (it may be between two places while moving); `item` is what the box above shows. */
export function paint(ctx: CanvasRenderingContext2D, place: number, item?: Item) {
  const box = boxes(ctx, 0, 0);
  box('#12131b', 0, 0, W, H);
  box('#2b2c36', 0, 78, W, 52);
  box('#784421', 0, 130, W, H - 130);
  for (let x = 4; x < W; x += 24) box('#4a4d5c', x, 103, 12, 2);
  // the item box
  box('#ef8f1c', W / 2 - 24, 8, 48, 40);
  box('#1a1433', W / 2 - 21, 11, 42, 34);
  if (item) icon(ctx, item, W / 2, 28);
  ctx.font = 'bold 11px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f4e9d4';
  if (!item) ctx.fillText('?', W / 2, 29);
  const mine = Math.round(place);
  let rival = 0;
  for (let p = 1; p <= PLACES; p++) {
    if (p !== mine) kart(ctx, at(p), 108 + (p % 2) * 14, RIVALS[rival++]);
    ctx.fillStyle = p === mine ? '#ef8f1c' : '#f4e9d4';
    ctx.fillText(ordinal(p), at(p), 140);
  }
  const y = 108 + (mine % 2) * 14;
  drawGuy(ctx, at(place), y - 8, 2, 'stand');
  kart(ctx, at(place), y, '#ef8f1c');
}
