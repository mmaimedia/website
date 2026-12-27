import { drawGuy } from '../guy.ts';
import { GRAB } from '../../algo/retaliation.ts';
import type { Round } from './rules.ts';

export const W = 320;
export const H = 150;
const FLOOR = 122;
const YOU = 52;
const THEM = 268;
const MID = W / 2;
/** One hood colour per match, so a new teammate looks new without giving away who it is. */
const HOODS = ['#19b5a0', '#9b6fd4', '#c9546a'];

type Box = (colour: string, x: number, y: number, w: number, h: number) => void;

/** The teammate: our own hooded looter with a sack. `reach` is its arm out for the loot. */
function mate(box: Box, x: number, hood: string, reach: boolean) {
  box('#2c2b38', x - 9, FLOOR - 9, 6, 9);
  box('#2c2b38', x + 3, FLOOR - 9, 6, 9);
  box(hood, x - 11, FLOOR - 30, 22, 22);
  box(hood, x - 9, FLOOR - 46, 18, 17);
  box('#1c1b23', x - 7, FLOOR - 42, 12, 10);
  box('#ffd65c', x - 5, FLOOR - 39, 3, 3);
  box('#ffd65c', x + 1, FLOOR - 39, 3, 3);
  box('#784421', x + 9, FLOOR - 24, 10, 14);
  if (reach) box(hood, x - 27, FLOOR - 24, 17, 6);
}

function coin(box: Box, x: number, y: number) {
  box('#d48a00', x - 4, y - 3, 8, 6);
  box('#ffd65c', x - 3, y - 2, 6, 3);
}

/** A pile of `n` coins, five to a column, growing from x in the direction `step`. */
const spot = (n: number, x: number, step: number) => [x + Math.floor(n / 5) * 10 * step, FLOOR + 22 - (n % 5) * 6] as const;

/**
 * The picture at time t (0 to 1) of a round: the chest opens and the coins fly. `yours` and `theirs` are the coins each
 * held in this match before the round. With no round, the chest is shut.
 */
export function paint(ctx: CanvasRenderingContext2D, round: Round | undefined, t: number, match: number, yours: number, theirs: number) {
  const box: Box = (colour, x, y, w, h) => {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  box('#12131b', 0, 0, W, H);
  for (let x = 14; x < W; x += 48) box('#1b1d28', x, 18 + ((x / 48) % 2) * 10, 28, FLOOR - 18);
  box('#3a2b20', 0, FLOOR, W, H - FLOOR);

  box('#784421', MID - 20, FLOOR - 20, 40, 20);
  box('#d48a00', MID - 3, FLOOR - 16, 6, 8);
  if (round) {
    box('#1c1b23', MID - 18, FLOOR - 24, 36, 5);
    box('#784421', MID - 20, FLOOR - 38, 40, 8);
  } else box('#9a5a2d', MID - 20, FLOOR - 28, 40, 8);

  const taking = !!round && t < 0.9;
  mate(box, THEM, HOODS[match % HOODS.length], taking && round!.them === GRAB);
  drawGuy(ctx, YOU, FLOOR, 3, taking && round!.you === GRAB ? 'punch' : 'stand');

  const piles = [
    { had: yours, got: round?.yourPoints ?? 0, x: 8, step: 1 },
    { had: theirs, got: round?.theirPoints ?? 0, x: W - 8, step: -1 },
  ];
  for (const { had, got, x, step } of piles) {
    for (let n = 0; n < had; n++) coin(box, ...spot(n, x, step));
    for (let n = 0; n < got; n++) {
      const p = Math.min(1, Math.max(0, (t - n * 0.07) / 0.6));
      const [tx, ty] = spot(had + n, x, step);
      if (p > 0) coin(box, MID + (tx - MID) * p, FLOOR - 24 + (ty - FLOOR + 24) * p - Math.sin(p * Math.PI) * 46);
    }
  }
}
