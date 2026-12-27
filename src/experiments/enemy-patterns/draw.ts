import { P } from '../palette.ts';
import { drawGuy } from '../guy.ts';
import type { Move } from './rules.ts';

export const W = 320;
export const H = 150;
const FLOOR = 128;
const YOU = 60;
const IT = 240;

/** The enemy: our own lantern-headed beetle. x is its middle, y its feet. */
export function beetle(ctx: CanvasRenderingContext2D, x: number, y: number, s = 1) {
  const box = (colour: string, dx: number, dy: number, w: number, h: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x + dx * s), Math.round(y + dy * s), Math.round(w * s), Math.round(h * s)));
  for (const leg of [-16, -5, 9]) box(P.mist, leg, -8, 7, 8);
  box(P.teal, -18, -28, 36, 20);
  box(P.teal400, -12, -34, 24, 6);
  box(P.teal800, -1, -34, 2, 26);
  box(P.orangeLight, -26, -26, 10, 14);
  box(P.cream, -24, -23, 3, 3);
  box(P.mist, -21, -36, 2, 10);
  box(P.amber, -24, -41, 7, 6);
}

/** The picture at time t (0 to 1) of a move; no move means both standing, waiting. */
export function paint(ctx: CanvasRenderingContext2D, move: Move | undefined, t: number) {
  ctx.fillStyle = P.night;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = P.panel;
  for (let x = 8; x < W; x += 40) ctx.fillRect(x, 40 + ((x / 40) % 2) * 14, 24, FLOOR - 40);
  ctx.fillStyle = P.brown;
  ctx.fillRect(0, FLOOR, W, H - FLOOR);

  const arc = Math.sin(t * Math.PI);
  let x = IT;
  let y = FLOOR;
  if (move === 'charge') x = IT - arc * 120;
  if (move === 'jump') y = FLOOR - arc * 60;
  drawGuy(ctx, YOU, FLOOR, 3, 'stand');
  beetle(ctx, x, y);
  if (move === 'spit') {
    // the shot stays in the air at the end, so the still picture shows it too
    const sx = IT - 32 - t * 110;
    ctx.fillStyle = P.orange;
    ctx.fillRect(Math.round(sx) - 7, FLOOR - 26, 14, 14);
    ctx.fillStyle = P.amber;
    ctx.fillRect(Math.round(sx) - 4, FLOOR - 23, 8, 8);
  }
  if (move === 'guard') {
    ctx.fillStyle = P.cream;
    ctx.fillRect(IT - 38, FLOOR - 46, 6, 46);
    ctx.fillStyle = P.amber;
    ctx.fillRect(IT - 36, FLOOR - 40, 2, 34);
  }
  if (move) {
    ctx.fillStyle = P.cream;
    ctx.font = 'bold 14px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(move.toUpperCase(), W / 2, 22);
  }
}
