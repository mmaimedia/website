import { bit, IDS, isOpen, PATHS, SPOTS, type SpotId, type State } from '../../algo/worldMap.ts';
import { drawGuy, type Pose } from '../guy.ts';

export const W = 320;
export const H = 204;
const CX = 34;
const CY = 32;
/** The middle of a column and row, in pixels. */
const px = (c: number) => Math.round(24 + c * CX);
const py = (r: number) => Math.round(22 + r * CY - CY / 2);
export const place = (id: SpotId): [number, number] => [px(SPOTS[id].at[0]), py(SPOTS[id].at[1])];

export interface View {
  state: State;
  x: number;
  y: number;
  pose: Pose;
  /** How far each bridge is down, 0 to 1: the one for zero, then the one for one. */
  bridges: readonly [number, number];
}
/** You standing still, bridges settled. */
export function rest(state: State): View {
  const [x, y] = place(state.at);
  const b = bit(state);
  return { state, x, y, pose: 'stand', bridges: [1 - b, b] };
}

/** Our islands: first and last column, first and last row. */
const LAND = [[0, 1, 2, 5], [2, 3, 4, 3], [2, 5, 4, 5], [4, 3, 6, 5], [4, 1, 4, 1], [8, 1, 8, 5]];
const TREES = [[1, 1.95], [0.8, 4], [1.2, 4.3], [1.1, 5], [5, 3.6], [5.3, 4.1], [4.9, 4.4]];
const WAVES = [[3, 2], [5.6, 1.9], [6.8, 2.3], [7, 3.6], [6.9, 4.4], [5.4, 0.9], [2.9, 4.05], [3.1, 1.6], [6.6, 1.2], [6.9, 5.45]];
const FONT: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['###', '..#', '###', '#..', '###'],
  '3': ['###', '..#', '.##', '..#', '###'], '4': ['#.#', '#.#', '###', '..#', '..#'], '5': ['###', '#..', '###', '..#', '###'],
  '6': ['###', '#..', '###', '#.#', '###'], '7': ['###', '..#', '..#', '.#.', '.#.'], '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '###'],
};

export function paint(ctx: CanvasRenderingContext2D, v: View) {
  const s = v.state;
  const box = (colour: string, x: number, y: number, w: number, h: number) => ((ctx.fillStyle = colour), ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)));
  /** A block with its corners cut. */
  const slab = (colour: string, x: number, y: number, w: number, h: number, cut: number) => (box(colour, x + cut, y, w - 2 * cut, h), box(colour, x, y + cut, w, h - 2 * cut));
  const kite = (x: number, y: number) => {
    for (let i = 0; i < 5; i++) (box('#ef8f1c', x - i, y + i, 2 * i + 1, 1), box('#ffd65c', x - 4 + i, y + 4 + i, 9 - 2 * i, 1));
    box('#fdf6e3', x, y + 9, 1, 2);
    box('#fdf6e3', x + 1, y + 11, 1, 2);
  };
  const number = (text: string, x: number, y: number, colour: string) => {
    const left = x - (text.length * 8 - 2) / 2;
    [...text].forEach((d, i) => FONT[d].forEach((line, r) => [...line].forEach((c, q) => c === '#' && box(colour, left + i * 8 + q * 2, y - 5 + r * 2, 2, 2))));
  };

  // sea and islands
  box('#123a4d', 0, 0, W, H);
  for (const [c, r] of WAVES) (box('#1f5a6e', px(c) - 6, py(r), 5, 2), box('#1f5a6e', px(c) - 1, py(r) + 2, 5, 2), box('#1f5a6e', px(c) + 4, py(r), 5, 2));
  for (const [colour, grow, dy] of [['#0c2937', 16, 5], ['#d9b26a', 16, 0], ['#2f7a4a', 13, -1]] as const)
    for (const [c0, r0, c1, r1] of LAND) slab(colour, px(c0) - grow, py(r0) - grow + dy, px(c1) - px(c0) + 2 * grow, py(r1) - py(r0) + 2 * grow, 4);
  for (const [c, r] of TREES) {
    box('#4a2e19', px(c) - 1, py(r) + 3, 3, 5);
    slab('#1f5a3a', px(c) - 6, py(r) - 7, 13, 11, 3);
    box('#4c9a62', px(c) - 3, py(r) - 5, 4, 2);
  }

  // paths, then the bridges over the gaps
  for (const p of PATHS) {
    const [ax, ay] = place(p.a);
    const [bx, by] = place(p.b);
    if (p.bridge === undefined) {
      const [x, y] = [Math.min(ax, bx), Math.min(ay, by)];
      box('#f0d9a0', x - 3, y - 3, Math.abs(bx - ax) + 6, Math.abs(by - ay) + 6);
      continue;
    }
    // each half swings on its own bank
    const [left, right] = [ax + 15, bx - 15];
    box('#f0d9a0', ax, ay - 3, 15, 6);
    box('#f0d9a0', right, ay - 3, 15, 6);
    const half = (right - left) / 2;
    const angle = (1 - v.bridges[p.bridge]) * (Math.PI / 2) * 0.9;
    for (let d = 0; d <= half; d += 1) {
      const lift = Math.sin(angle) * d;
      const run = Math.cos(angle) * d;
      const wood = Math.floor(d / 4) % 2 ? '#c6895a' : '#8a5a33';
      box(wood, left + run - 1, ay - 5 - lift, 3, 10);
      box(wood, right - run - 2, ay - 5 - lift, 3, 10);
    }
    for (const x of [left - 3, right - 1]) (box('#4a2e19', x, ay - 8, 4, 15), box('#ffd65c', x, ay - 10, 4, 2));
  }

  for (const id of IDS) {
    const [x, y] = place(id);
    const open = isOpen(s, id);
    switch (SPOTS[id].kind) {
      case 'stage':
        slab('#1c1b23', x - 11, y - 10, 22, 21, 2);
        slab(open ? '#ef8f1c' : '#19b5a0', x - 9, y - 8, 18, 17, 1);
        if (open) number(id.slice(1), x, y, '#1a1433');
        else if (s.flown === id) kite(x, y - 6);
        else for (let i = 0; i < 9; i++) box('#f4e9d4', x - 6 + i * 1.4, i < 3 ? y + i * 1.4 : y + 5 - (i - 2) * 1.5, 3, 3);
        break;
      case 'fork':
        slab('#f0d9a0', x - 6, y - 6, 12, 12, 2);
        break;
      case 'camp':
        for (let i = 0; i < 13; i++) box(i % 4 < 2 ? '#fdf6e3' : '#c0392b', x - i, y - 9 + i, 2 * i + 1, 1);
        box('#1c1b23', x - 2, y - 2, 5, 6);
        break;
      case 'hut':
        box('#8a5a33', x - 9, y - 4, 18, 12);
        for (let i = 0; i < 8; i++) box('#6b4bb0', x - 4 - i, y - 12 + i, 9 + 2 * i, 1);
        box('#1c1b23', x - 3, y, 6, 8);
        if (!s.kite && !s.flown) kite(x, y - 13);
        break;
      case 'robot':
        slab('#f0d9a0', x - 10, y - 8, 20, 18, 3);
        if (!open) {
          // what is left of it
          box('#7a7f94', x - 8, y + 3, 9, 5);
          box('#a6abbd', x + 2, y + 5, 6, 3);
          break;
        }
        box('#2c2b38', x - 5, y + 5, 4, 4);
        box('#2c2b38', x + 2, y + 5, 4, 4);
        box('#7a7f94', x - 7, y - 5, 14, 11);
        box('#19b5a0', x - 3, y - 1, 6, 3);
        box('#7a7f94', x - 5, y - 13, 10, 7);
        box('#ffd65c', x - 3, y - 11, 2, 2);
        box('#ffd65c', x + 1, y - 11, 2, 2);
        box('#ef8f1c', x - 11, y - 3, 4, 6);
        break;
      case 'castle':
        box('#5b5f73', x - 13, y - 8, 26, 18);
        for (const dx of [-13, -5, 3, 9]) box('#5b5f73', x + dx, y - 12, 4, 4);
        box('#7a7f94', x - 13, y - 6, 26, 2);
        box('#1c1b23', x - 4, y, 8, 10);
        box('#fdf6e3', x, y - 23, 1, 15);
        box('#ef8f1c', x + 1, y - 23, 8, 5);
    }
  }
  slab('rgba(12, 20, 30, 0.45)', v.x - 7, v.y + 6, 14, 5, 1);
  drawGuy(ctx, v.x, v.y + 9, 1, v.pose);
}
