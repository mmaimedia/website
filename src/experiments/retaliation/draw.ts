import { P } from '../palette.ts';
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
const HOODS = [P.teal500, P.orangeLight, P.creamDim];

type Box = (colour: string, x: number, y: number, w: number, h: number) => void;

/** The teammate: our own hooded looter with a sack. `reach` is its arm out for the loot. */
function mate(box: Box, x: number, hood: string, reach: boolean) {
  box(P.raised, x - 9, FLOOR - 9, 6, 9);
  box(P.raised, x + 3, FLOOR - 9, 6, 9);
  box(hood, x - 11, FLOOR - 30, 22, 22);
  box(hood, x - 9, FLOOR - 46, 18, 17);
  box(P.ink, x - 7, FLOOR - 42, 12, 10);
  box(P.amber, x - 5, FLOOR - 39, 3, 3);
  box(P.amber, x + 1, FLOOR - 39, 3, 3);
  box(P.brown, x + 9, FLOOR - 24, 10, 14);
  if (reach) box(hood, x - 27, FLOOR - 24, 17, 6);
}

function coin(box: Box, x: number, y: number) {
  box(P.orangeHover, x - 4, y - 3, 8, 6);
  box(P.amber, x - 3, y - 2, 6, 3);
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
  box(P.night, 0, 0, W, H);
  for (let x = 14; x < W; x += 48) box(P.panel, x, 18 + ((x / 48) % 2) * 10, 28, FLOOR - 18);
  box(P.brownDark, 0, FLOOR, W, H - FLOOR);

  box(P.brown, MID - 20, FLOOR - 20, 40, 20);
  box(P.orangeHover, MID - 3, FLOOR - 16, 6, 8);
  if (round) {
    box(P.ink, MID - 18, FLOOR - 24, 36, 5);
    box(P.brown, MID - 20, FLOOR - 38, 40, 8);
  } else box(P.brownLight, MID - 20, FLOOR - 28, 40, 8);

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
