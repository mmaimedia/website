import { P } from '../palette.ts';
import { drawGuy, type Pose } from '../guy.ts';
import type { Round } from './rules.ts';

export const W = 320;
export const H = 150;
const FLOOR = 128;
const YOU = 70;
const IT = 250;

/** The rival: our own boxy practice robot. `up` is its arm raised to swat a jumper. */
function robot(ctx: CanvasRenderingContext2D, x: number, y: number, up: boolean, hit: boolean) {
  const box = (colour: string, dx: number, dy: number, w: number, h: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x + dx), Math.round(y + dy), w, h));
  const body = hit ? P.cream : P.grey;
  box(P.raised, -9, -8, 6, 8);
  box(P.raised, 3, -8, 6, 8);
  box(body, -11, -30, 22, 22);
  box(P.teal500, -5, -22, 10, 6);
  box(body, -8, -44, 16, 12);
  box(P.amber, -6, -40, 4, 4);
  box(P.amber, 1, -40, 4, 4);
  box(P.mist, -2, -50, 3, 6);
  if (up) (box(P.mist, -19, -54, 7, 30), box(P.orangeHover, -21, -62, 11, 9));
  else (box(P.mist, -21, -28, 10, 7), box(P.orangeHover, -27, -29, 7, 9));
}

function orb(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = P.orange;
  ctx.fillRect(Math.round(x) - 7, y - 5, 14, 10);
  ctx.fillRect(Math.round(x) - 5, y - 7, 10, 14);
  ctx.fillStyle = P.amber;
  ctx.fillRect(Math.round(x) - 4, y - 4, 8, 8);
}

/** The picture at time t (0 to 1) of a round; no round means both standing, waiting. */
export function paint(ctx: CanvasRenderingContext2D, round: Round | undefined, t: number) {
  ctx.fillStyle = P.night;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = P.panel;
  for (let x = 8; x < W; x += 40) ctx.fillRect(x, 40 + ((x / 40) % 2) * 14, 24, FLOOR - 40);
  ctx.fillStyle = P.brown;
  ctx.fillRect(0, FLOOR, W, H - FLOOR);

  let x = YOU;
  let y = FLOOR;
  let pose: Pose = 'stand';
  let up = false;
  let hit = false;
  let shot: number | undefined;
  if (round) {
    const air = (p: number) => FLOOR - Math.sin(Math.min(1, p) * Math.PI) * 66;
    const after = t > 0.65;
    if (round.rival === 'fireball' && round.you === 'jump') {
      shot = IT - 34 - t * 260;
      x = YOU + Math.min(1, t / 0.75) * 140;
      y = air(t / 0.75);
      pose = t < 0.75 ? 'jump' : 'punch';
      hit = t >= 0.75;
    } else if (round.rival === 'fireball') {
      pose = 'parry';
      if (t < 0.6) shot = IT - 34 - (t / 0.6) * (IT - 34 - YOU - 14);
      else x = YOU - Math.min(1, (t - 0.6) / 0.3) * 24;
    } else if (round.you === 'jump') {
      up = t > 0.4;
      // up and toward the rival, swatted down and back
      x = after ? 180 - ((t - 0.65) / 0.35) * 70 : YOU + (t / 0.65) * 110;
      y = after ? FLOOR - 50 * (1 - (t - 0.65) / 0.35) : FLOOR - Math.sin((t / 0.65) * Math.PI * 0.6) * 62;
      pose = 'jump';
    } else {
      x = YOU + Math.min(1, t / 0.8) * 60;
      pose = t < 0.8 && Math.floor(t * 12) % 2 ? 'walk' : 'stand';
    }
  }
  robot(ctx, IT, FLOOR, up, hit);
  drawGuy(ctx, x, y, 3, pose);
  if (shot !== undefined) orb(ctx, shot, FLOOR - 24);
}
