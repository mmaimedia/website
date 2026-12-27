import { blank, GENESIS, NES, start, type Machine, type Screen } from '../../algo/frameBudget.ts';
import { drawGuy } from '../guy.ts';

export const W = 320;
export const H = 196;
const VIEW = 84;
const GROUND = VIEW - 14;

/** One machine's screen: our own hills and brick ground as far as they are painted, static beyond. */
function strip(ctx: CanvasRenderingContext2D, m: Machine, s: Screen, top: number, moving: boolean) {
  const left = (W - m.width) / 2;
  const gap = Math.round(blank(s, m));
  ctx.save();
  ctx.translate(left, top);
  ctx.beginPath();
  ctx.rect(0, 0, m.width, VIEW);
  ctx.clip();
  ctx.fillStyle = '#1d2440';
  ctx.fillRect(0, 0, m.width, VIEW);
  const at = (every: number) => -(s.camera % every);
  ctx.fillStyle = '#1f5a3a';
  for (let x = at(96) ; x < m.width; x += 96) (ctx.fillRect(x + 12, GROUND - 16, 40, 16), ctx.fillRect(x + 22, GROUND - 24, 20, 8));
  for (let x = at(16); x < m.width; x += 16) {
    ctx.fillStyle = '#784421';
    ctx.fillRect(x, GROUND, 15, VIEW - GROUND);
    ctx.fillStyle = '#ef8f1c';
    ctx.fillRect(x, GROUND, 15, 2);
  }
  if (gap > 0) {
    const from = m.width - gap;
    ctx.fillStyle = '#05050a';
    ctx.fillRect(from, 0, gap, VIEW);
    ctx.fillStyle = '#e5484d';
    for (let y = 0; y < VIEW; y += 8) for (let x = from + ((y / 8) % 2) * 8; x < m.width; x += 16) ctx.fillRect(x, y, 4, 4);
  }
  // drawn last, so you still see him when the level is missing
  drawGuy(ctx, m.width / 2, GROUND, 2, moving && Math.floor(s.camera / 24) % 2 ? 'walk' : 'stand');
  ctx.restore();
  ctx.fillStyle = '#f4e9d4';
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(m.name.toUpperCase(), Math.max(left, 4), top - 3);
}

export function paint(ctx: CanvasRenderingContext2D, screens: { nes: Screen; genesis: Screen } | undefined, moving = false) {
  ctx.fillStyle = '#12131b';
  ctx.fillRect(0, 0, W, H);
  strip(ctx, NES, screens?.nes ?? start(NES), 12, moving);
  strip(ctx, GENESIS, screens?.genesis ?? start(GENESIS), 110, moving);
}
