// The company's guy, the player character in our demos. The homepage and the end screen show him 62 pixels tall
// (src/lib/guyArt.ts); the demos' low-resolution pictures get smaller drawings of him, one canvas pixel per character.
import { GUY_ACTIONS, GUY_COLORS, GUY_MID, patch } from '../lib/guyArt.ts';

export type Pose = keyof typeof GUY_ACTIONS;
type Sheet = Record<Pose, string[]>;

// 17 tall: the light edge on his hair keeps it visible on our near-black rooms
const HEAD = [
  '...aaaa.aaa....',
  '..abbbbabccca..',
  '.abbbbbcccbbaaa',
  '.abbcbccbbbbccb',
  '.abccccbbcccbb.',
  '.abdddddddbb...',
  '.bdbdddbdd.....',
  '..ddddddd......',
  '...dfffd.......',
];
const BODY = ['.ggggggggg.', 'gghhhhhhhgg', 'ggggggggggg', 'ggjjjjjjjgg', 'dgggggggggd'];
const LEGS = ['.llll.llll.', '.mmmm.mmmm.', '.mmmm.mmmm.'];
const SMALL: Sheet = {
  stand: [...HEAD, ...BODY, ...LEGS],
  walk: [...HEAD, ...BODY, '.lllllllll.', 'mmmm...mmmm', 'mmmm...mmmm'],
  jump: [...HEAD, ...BODY, 'lllllllllll', 'mmmm...mmmm'],
  punch: [...HEAD, '.ggggggggg.', 'gghhhhhhhggggdd', 'gggggggggggggdd', 'ggjjjjjjjg.', 'dggggggggg.', ...LEGS],
  parry: [...HEAD.slice(0, 7), '..ddddddd..dd', '...dfffd...dd', '.ggggggggg.gg', 'gghhhhhhhgggg', 'ggggggggggg', 'ggjjjjjjjg.', 'dggggggggg.', ...LEGS],
};

// 34 tall
const MID_STAND = [
  '.........aaaaa.aaa..........',
  '.......aabbbbbabbba.........',
  '.....aabbbbbbbbbbbbaaa......',
  '....abbbbbbbbbbbbccccba.....',
  '...abbbbbbcbbbccccbbbbaaaa..',
  '..abbbbbbcbbbccccbbbbbbbbca.',
  '..abbbbbccbccccbbbbbbcccca..',
  '..abbbbccbcccbbbbccccccba...',
  '..abbbcccccbbbbcccbbbbaa....',
  '..abbbccdddddddddcbbbba.....',
  '..abbdddddddddddddddba......',
  '..abbddebddddddebddda.......',
  '..abdddbbddddddbbddda.......',
  '...adddddddddddddddda.......',
  '....adddddffffddddda........',
  '.....aaddddddddddaa.........',
  '..aaaaaaddddddddaaaaaa......',
  '.agggggggggggggggggggga.....',
  'agggggggggggggggggggggga....',
  'agggggghhhhhhhhhhgggggga....',
  'agggggggggggggggggggggga....',
  'aggggiiiiiiiiiiiiiigggga....',
  'agggggggggggggggggggggga....',
  'aggggjjjjjjjjjjjjjjgggga....',
  'agggggggggggggggggggggga....',
  'agggggkkkkkkkkkkkkggggga....',
  'addggggggggggggggggggdda....',
  'addggggggggggggggggggdda....',
  '.aallllllllaallllllllaa.....',
  '..allllllllaalllllllla......',
  '..ammmmmmma..ammmmmmma......',
  '..ammmmmmma..ammmmmmma......',
  '..annnnnnna..annnnnnna......',
  '...aaaaaaa....aaaaaaa.......',
];
const MIDDLE: Sheet = {
  stand: MID_STAND,
  walk: patch(MID_STAND, {
    28: [
      '.aallllllllllllllllllaa.....',
      '.allllllllaaaalllllllla.....',
      'ammmmmmmaa....aammmmmmma....',
      'ammmmmmma......ammmmmmma....',
      'annnnnnna......annnnnnna....',
      '.aaaaaaa........aaaaaaa.....',
    ],
  }),
  jump: patch(MID_STAND, {
    28: [
      '.alllllllllllllllllllla.....',
      'ammmmmmmaaaaaaaammmmmmma....',
      'ammmmmmma......ammmmmmma....',
      'annnnnnna......annnnnnna....',
      '.aaaaaaa........aaaaaaa.....',
    ],
  }, 33),
  punch: patch(MID_STAND, {
    16: [
      '..aaaaaaddddddddaaaaa.......',
      '.agggggggggggggggggggaaaaaaaaaaa',
      'aggggggggggggggggggggggggggggddda',
      'agggggghhhhhhhhhhggggggggggggfdda',
      'aggggggggggggggggggggggggggggddda',
      'aggggiiiiiiiiiiiiiiggooooooooddda',
      'aggggggggggggggggggggaaaaaaaaaaa',
      'aggggjjjjjjjjjjjjjjgga......',
      'agggggggggggggggggggga......',
      'agggggkkkkkkkkkkkkggga......',
      'addgggggggggggggggggga......',
      'addgggggggggggggggggga......',
      '.aallllllllaalllllllla......',
    ],
  }),
  parry: patch(MID_STAND, {
    9: [
      '..abbbccdddddddddcbbbba.aaaaa',
      '..abbdddddddddddddddba.addddda',
      '..abbddebddddddebddda..affddda',
      '..abdddbbddddddbbddda..addddda',
      '...adddddddddddddddda..addddda',
      '....adddddffffddddda....aggga',
      '.....aaddddddddddaa.....aggga',
      '..aaaaaaddddddddaaaaa...aggga',
      '.agggggggggggggggggggaaaaggga',
      'aggggggggggggggggggggggggggga',
      'agggggghhhhhhhhhhggggggggggga',
      'aggggggggggggggggggggggggggga',
      'aggggiiiiiiiiiiiiiiggoooooaa',
      'aggggggggggggggggggggaaaaa..',
      'aggggjjjjjjjjjjjjjjgga......',
      'agggggggggggggggggggga......',
      'agggggkkkkkkkkkkkkggga......',
      'addgggggggggggggggggga......',
      'addgggggggggggggggggga......',
      '.aallllllllaalllllllla......',
    ],
  }),
};

// 51 tall: the full drawing without these rows and columns, chosen so that eyes, stripes and outline stay even
const LESS_ROWS = new Set([2, 8, 12, 18, 25, 33, 45, 49, 53, 54, 58]);
const LESS_COLUMNS = new Set([13, 18, 27, 31, 36, 45, 50, 56]);
const shrink = (rows: string[]) => rows.filter((_, y) => !LESS_ROWS.has(y)).map((row) => [...row].filter((_, x) => !LESS_COLUMNS.has(x)).join(''));
const LARGE = Object.fromEntries(Object.entries(GUY_ACTIONS).map(([pose, rows]) => [pose, shrink(rows)])) as Sheet;

/** His four sizes, each with the column of his middle: 17, 34, 51 and 62 pixels tall. */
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
