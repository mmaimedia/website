// The company's guy, the player character in our demos. The homepage and the end screen show him 64 pixels tall
// (src/lib/guyArt.ts); the demos' low-resolution pictures get smaller drawings of him, one canvas pixel per character.
import { GUY_ACTIONS, GUY_COLORS, GUY_MID, patch } from '../lib/guyArt.ts';

export type Pose = keyof typeof GUY_ACTIONS;
type Sheet = Record<Pose, string[]>;

// 17 tall: the light edge on his hair keeps it visible on our near-black rooms
const SMALL_STAND = [
  '...aaaa.aaa....',
  '..abbbbabccca..',
  '.abbbbbcccbbaaa',
  '.abbcbccbbbbcca',
  '.abccccbbcccba.',
  '.abddddddbba...',
  '.bdbdddbdd.....',
  '..ddddddd......',
  '...dfffd.......',
  '..ggggggg......',
  '.gghhhhhgg.....',
  '.ggggggggg.....',
  '.ggjjjjjgg.....',
  '.dgggggggd.....',
  '..lll.lll......',
  '..lll.lll......',
  '..mmm.mmm......',
];
const SMALL: Sheet = {
  stand: SMALL_STAND,
  walk: patch(SMALL_STAND, {
    14: ['..lllllll......', '.lll...lll.....', '.mmm...mmm.....'],
  }),
  jump: patch(
    SMALL_STAND,
    {
      14: ['.lllllllll.....', '.mmm...mmm.....'],
    },
    16,
  ),
  punch: patch(SMALL_STAND, {
    10: ['.gghhhhhggggdd.', '.gggggggggggdd.', '.ggjjjjjg......', '.dggggggg......'],
  }),
  parry: patch(SMALL_STAND, {
    7: ['..ddddddd.dd...', '...dfffd..dd...', '..ggggggg.gg...', '.gghhhhhgggg...', '.ggggggggg.....', '.ggjjjjjg......', '.dggggggg......'],
  }),
};

// 34 tall
const MIDDLE_STAND = [
  '.........aaaaa.aaa..........',
  '.......aabbbbbabbba.........',
  '.....aabbbbbbbbbbbbaaa......',
  '....abbbbbbbbbbbbccccba.....',
  '...abbbbbbcbbbccccbbbbaaaa..',
  '..abbbbbbcbbbccccbbbbbbbbca.',
  '..abbbbbccbccccbbbbbbcccca..',
  '..abbbbccbcccbbbbccccccba...',
  '..abbbccccbbbbcccbbbbaa.....',
  '..abbbccdddddddddcbbba......',
  '..abbdddddddddddddddba......',
  '...bbddebddddddebddd........',
  '....bddbbddddddbbddd........',
  '....dddddddddddddddd........',
  '.....dddddffffddddd.........',
  '.......dddddddddd...........',
  '....gggggggggggggggg........',
  '...gggggggggggggggggg.......',
  '...gggghhhhhhhhhhgggg.......',
  '...gggggggggggggggggg.......',
  '...gggiiiiiiiiiiiiggg.......',
  '...gggggggggggggggggg.......',
  '...gggjjjjjjjjjjjjggg.......',
  '...gggggggggggggggggg.......',
  '...ggggkkkkkkkkkkgggg.......',
  '...ddggggggggggggggdd.......',
  '...ddggggggggggggggdd.......',
  '.....gggggggggggggg.........',
  '.....llllll..llllll.........',
  '.....llllll..llllll.........',
  '.....llllll..llllll.........',
  '.....llllll..llllll.........',
  '.....mmmmm....mmmmm.........',
  '.....mmmmm....mmmmm.........',
];
const MIDDLE: Sheet = {
  stand: MIDDLE_STAND,
  walk: patch(MIDDLE_STAND, {
    28: [
      '....llllllllllllllll........',
      '...lllllll....lllllll.......',
      '..llllll........llllll......',
      '..llllll........llllll......',
      '..mmmmm..........mmmmm......',
      '..mmmmm..........mmmmm......',
    ],
  }),
  jump: patch(
    MIDDLE_STAND,
    {
      28: ['....llllllllllllllll........', '..llllllllllllllllllll......', '.mmmmmm..........mmmmmm.....', '.mmmmmm..........mmmmmm.....'],
    },
    32,
  ),
  punch: patch(MIDDLE_STAND, {
    0: [
      '.........aaaaa.aaa..............',
      '.......aabbbbbabbba.............',
      '.....aabbbbbbbbbbbbaaa..........',
      '....abbbbbbbbbbbbccccba.........',
      '...abbbbbbcbbbccccbbbbaaaa......',
      '..abbbbbbcbbbccccbbbbbbbbca.....',
      '..abbbbbccbccccbbbbbbcccca......',
      '..abbbbccbcccbbbbccccccba.......',
      '..abbbccccbbbbcccbbbbaa.........',
      '..abbbccdddddddddcbbba..........',
      '..abbdddddddddddddddba..........',
      '...bbddebddddddebddd............',
      '....bddbbddddddbbddd............',
      '....dddddddddddddddd............',
      '.....dddddffffddddd.............',
      '.......dddddddddd...............',
      '....gggggggggggggggg............',
      '...gggggggggggggggggg........ddd',
      '...gggghhhhhhhhhhgggggggggggdddd',
      '...gggggggggggggggggggggggggdddd',
      '...gggiiiiiiiiiiiiggggggggggdddd',
      '...ggggggggggggggggooooooooodddd',
      '...gggjjjjjjjjjjjjg.............',
      '...gggggggggggggggg.............',
      '...ggggkkkkkkkkkkgg.............',
      '...ddgggggggggggggg.............',
      '...ddgggggggggggggg.............',
      '.....gggggggggggggg.............',
      '.....llllll..llllll.............',
      '.....llllll..llllll.............',
      '.....llllll..llllll.............',
      '.....llllll..llllll.............',
      '.....mmmmm....mmmmm.............',
      '.....mmmmm....mmmmm.............',
    ],
  }),
  parry: patch(MIDDLE_STAND, {
    11: [
      '...bbddebddddddebddd..dddd..',
      '....bddbbddddddbbddd..dddd..',
      '....dddddddddddddddd..dddd..',
      '.....dddddffffddddd...dddd..',
      '.......dddddddddd.....gggg..',
      '....gggggggggggggggg..gggg..',
      '...ggggggggggggggggggggggg..',
      '...gggghhhhhhhhhhggggggggg..',
      '...ggggggggggggggggggggggg..',
      '...gggiiiiiiiiiiiigoooooo...',
      '...gggggggggggggggg.........',
      '...gggjjjjjjjjjjjjg.........',
      '...gggggggggggggggg.........',
      '...ggggkkkkkkkkkkgg.........',
      '...ddgggggggggggggg.........',
      '...ddgggggggggggggg.........',
    ],
  }),
};

// 52 tall: the full drawing without these rows and columns, chosen so that eyes and stripes stay even, and the light edge on his hair
const LESS_ROWS = new Set([2, 9, 13, 16, 23, 28, 32, 45, 47, 51, 54, 57, 62]);
const LESS_COLUMNS = new Set([13, 18, 27, 31, 36, 45, 50, 56]);
const shrink = (rows: string[]) => rows.filter((_, y) => !LESS_ROWS.has(y)).map((row) => [...row].filter((_, x) => !LESS_COLUMNS.has(x)).join(''));
const HAIR = /[bc]/;
const edged = (rows: string[]) => {
  const all = ['.'.repeat(rows[0].length), ...rows];
  const hair = (x: number, y: number) => y < 18 && HAIR.test(all[y]?.[x] ?? '');
  return all.map((row, y) => [...row].map((c, x) => (c === '.' && (hair(x, y + 1) || hair(x, y - 1) || hair(x + 1, y) || hair(x - 1, y)) ? 'a' : c)).join(''));
};
const LARGE = Object.fromEntries(Object.entries(GUY_ACTIONS).map(([pose, rows]) => [pose, edged(shrink(rows))])) as Sheet;

/** His four sizes, each with the column of his middle: 17, 34, 52 and 64 pixels tall. */
export const SIZES: Record<1 | 2 | 3 | 4, { mid: number; poses: Sheet }> = {
  1: { mid: 5.5, poses: SMALL },
  2: { mid: 12, poses: MIDDLE },
  3: { mid: 28, poses: LARGE },
  4: { mid: GUY_MID, poses: GUY_ACTIONS },
};

/** x: the middle of him, y: his feet, size: see SIZES. */
export function drawGuy(ctx: CanvasRenderingContext2D, x: number, y: number, size: keyof typeof SIZES, pose: Pose) {
  const { mid, poses } = SIZES[size];
  const grid = poses[pose];
  const left = Math.round(x - mid);
  const top = Math.round(y) - grid.length;
  grid.forEach((line, row) => {
    for (let i = 0, n = 1; i < line.length; i += n, n = 1) {
      while (line[i + n] === line[i]) n++;
      const colour = GUY_COLORS[line[i]];
      if (!colour) continue;
      ctx.fillStyle = colour;
      ctx.fillRect(left + i, top + row, n, 1);
    }
  });
}
