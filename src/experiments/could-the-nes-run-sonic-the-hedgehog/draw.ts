import { P } from '../palette.ts';
import { GENESIS, load, NES, SONIC, split } from '../../algo/frameBudget.ts';
import { drawGuy, type Pose } from '../guy.ts';
import { fps, MAX, type Choice } from './rules.ts';
import { CURVED, GROUND, LOOP, RAMPS, walk, WIDTH, type Spot } from './track.ts';

export const W = WIDTH;
const VIEW = 96;
const HEAD = 14;
export const H = 2 * (VIEW + HEAD);
const FLOOR = 78;
const curved = walk(CURVED);
const ramps = walk(RAMPS);

const sprites = new Map<Pose, HTMLCanvasElement>();
function sprite(pose: Pose) {
  let c = sprites.get(pose);
  if (!c) {
    c = Object.assign(document.createElement('canvas'), { width: 12, height: 17 });
    drawGuy(c.getContext('2d')!, 5.5, 17, 1, pose);
    sprites.set(pose, c);
  }
  return c;
}

function hills(ctx: CanvasRenderingContext2D, table: boolean) {
  const line = (points: [number, number][]) => points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, FLOOR - y));
  const ground = table ? RAMPS : GROUND;
  ctx.beginPath();
  line(ground);
  ctx.lineTo(W, VIEW);
  ctx.lineTo(0, VIEW);
  ctx.fillStyle = P.brown;
  ctx.fill();
  if (!table) {
    ctx.beginPath();
    ctx.arc(LOOP.x, FLOOR - LOOP.r, LOOP.r + 3, 0, 2 * Math.PI);
    ctx.strokeStyle = P.brown;
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.strokeStyle = P.orangeHover;
  ctx.lineWidth = 2;
  ctx.beginPath();
  line(ground);
  ctx.stroke();
  if (table) return;
  ctx.beginPath();
  ctx.arc(LOOP.x, FLOOR - LOOP.r, LOOP.r + 1, 0, 2 * Math.PI);
  ctx.stroke();
}

function arrow(ctx: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, colour: string) {
  const long = Math.hypot(dx, dy);
  if (long < 4) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.fillStyle = colour;
  ctx.fillRect(0, -1, long - 4, 2);
  ctx.beginPath();
  ctx.moveTo(long, 0);
  ctx.lineTo(long - 6, -4);
  ctx.lineTo(long - 6, 4);
  ctx.fill();
  ctx.restore();
}

/** One machine. `moved` is how many of its own frames it has finished. */
function strip(ctx: CanvasRenderingContext2D, name: string, wait: number, choice: Choice, moved: number, top: number) {
  const track = choice.table ? ramps : curved;
  ctx.save();
  ctx.translate(0, top);
  ctx.fillStyle = P.night;
  ctx.fillRect(0, 0, W, HEAD);
  ctx.translate(0, HEAD);
  ctx.beginPath();
  ctx.rect(0, 0, W, VIEW);
  ctx.clip();
  ctx.fillStyle = P.teal900;
  ctx.fillRect(0, 0, W, VIEW);
  hills(ctx, choice.table);
  let first: Spot = track[0];
  for (let i = choice.runners - 1; i >= 0; i--) {
    // slots are spread over the track so a new runner never lands on another
    const at = track[Math.floor(40 + ((i * 7) % MAX) * (track.length / MAX) + moved * SONIC) % track.length];
    if (i === 0) first = at;
    ctx.save();
    ctx.translate(at.x, FLOOR - at.y);
    ctx.rotate((-at.angle / 256) * 2 * Math.PI);
    ctx.drawImage(sprite(Math.floor(moved / 5 + i) % 2 ? 'walk' : 'stand'), -6, -17);
    ctx.restore();
  }
  const { across, up } = split(SONIC, first.angle);
  const lean = (first.angle / 256) * 2 * Math.PI;
  const [x, y] = [first.x - 9 * Math.sin(lean), FLOOR - first.y - 9 * Math.cos(lean)];
  arrow(ctx, x, y, across * 5, 0, P.teal400);
  arrow(ctx, x, y, 0, -up * 5, P.amber);
  ctx.restore();
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = P.cream;
  ctx.fillText(name.toUpperCase(), 4, top + 11);
  ctx.fillStyle = wait > 1 ? P.orangeLight : P.cream;
  ctx.textAlign = 'right';
  ctx.fillText(`${fps(wait)} PICTURES A SECOND`, W - 4, top + 11);
  ctx.textAlign = 'left';
}

/** `nes` and `genesis` count the frames each machine has finished. */
export function paint(ctx: CanvasRenderingContext2D, choice: Choice, nes: number, genesis: number) {
  ctx.imageSmoothingEnabled = false;
  strip(ctx, NES.name, load(NES, choice.runners, choice.table).wait, choice, nes, 0);
  strip(ctx, GENESIS.name, load(GENESIS, choice.runners).wait, { ...choice, table: false }, genesis, VIEW + HEAD);
}
