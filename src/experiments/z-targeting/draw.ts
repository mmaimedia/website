import { CONE_HALF_DEG, ENEMIES, RADIUS, type V3 } from '../../algo/lockon.ts';
import { drawGuy } from '../guy.ts';
import { TARGET, type Lap } from './rules.ts';

export const W = 340;
export const H = 320;
const M = 19; // pixels in a meter
const px = (p: V3): [number, number] => [(p[0] + 5.9) * M, H - (p[2] + 4.3) * M];

/** Our own round sentry bot, seen from above. */
function bot(ctx: CanvasRenderingContext2D, x: number, y: number, body: string) {
  const box = (colour: string, dx: number, dy: number, w: number, h: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x + dx), Math.round(y + dy), w, h));
  box('#a6abbd', -11, -3, 22, 6);
  box(body, -8, -8, 16, 16);
  box('#12131b', -5, -4, 10, 5);
  box('#ffd65c', -3, -3, 2, 2);
  box('#ffd65c', 1, -3, 2, 2);
}

function path(ctx: CanvasRenderingContext2D, points: readonly V3[], colour: string, width: number, dash: number[] = []) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(...px(p)) : ctx.moveTo(...px(p))));
  ctx.stroke();
  ctx.setLineDash([]);
}

/** `others` are earlier paths to keep on screen: the lap by hand, and the drift with no correction. */
export function paint(ctx: CanvasRenderingContext2D, lap: Lap, others: { hand?: readonly V3[]; drift?: readonly V3[] } = {}) {
  ctx.fillStyle = '#12131b';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#20222d';
  for (let x = -5; x <= 11; x++) for (let z = -3; z <= 12; z++) ctx.fillRect(...px([x, 0, z]), 2, 2);

  const [tx, ty] = px(TARGET);
  ctx.strokeStyle = '#fdf6e3';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 5]);
  ctx.beginPath();
  ctx.arc(tx, ty, RADIUS * M, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.setLineDash([]);

  // Before the first locked step, the cone that picks the target.
  if (lap.locked && lap.trail.length === 1) {
    const [x, y] = px(lap.pos);
    const half = (CONE_HALF_DEG * Math.PI) / 180;
    ctx.fillStyle = 'rgba(45, 212, 191, 0.18)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, 10 * M, -Math.PI / 2 - half, -Math.PI / 2 + half);
    ctx.fill();
  }

  if (others.hand) path(ctx, others.hand, '#ff9a4d', 2);
  if (others.drift) path(ctx, others.drift, '#e5608a', 2, [6, 4]);
  path(ctx, lap.trail, lap.locked ? '#2dd4bf' : '#ff9a4d', 3);

  for (const e of ENEMIES) bot(ctx, ...px(e.pos), e.pos === TARGET ? '#b04600' : '#5d6275');
  ctx.strokeStyle = lap.locked ? '#2dd4bf' : '#ffd65c';
  ctx.lineWidth = 2;
  const r = 15;
  // corner brackets mark the target
  ctx.beginPath();
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      ctx.moveTo(tx + sx * r, ty + sy * (r - 7));
      ctx.lineTo(tx + sx * r, ty + sy * r);
      ctx.lineTo(tx + sx * (r - 7), ty + sy * r);
    }
  ctx.stroke();

  const [x, y] = px(lap.pos);
  if (lap.locked) path(ctx, [lap.pos, TARGET], '#2dd4bf', 1, [2, 3]);
  drawGuy(ctx, x, y + 6, 2, 'stand');
}
