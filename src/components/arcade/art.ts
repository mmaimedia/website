/** Pixel art as text: one character per pixel, '.' is empty. Original MMAI Media artwork. */
import type { IconId } from '../../data/topics.ts';

export const ICONS: Record<IconId, string[]> = {
  stick: ['....###....', '...#####...', '...#####...', '....###....', '.....#.....', '.....#.....', '.....#.....', '..#######..', '.#########.', '.#########.', '...........'],
  star: ['.....#.....', '.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '...#####...', '..###.###..', '..##...##..', '.#.......#.'],
  heart: ['...........', '.###...###.', '#####.#####', '###########', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
  flame: ['.....#.....', '....##.....', '....###..#.', '.#.####.##.', '.##########', '###########', '####.######', '###...#####', '.##....###.', '..##..###..', '...#####...'],
  ring: ['....###....', '..##...##..', '.#.......#.', '.#.......#.', '#....#....#', '#...###...#', '#....#....#', '.#.......#.', '.#.......#.', '..##...##..', '....###....'],
  map: ['###.....###', '#.#.....#.#', '###..#..###', '.#..###..#.', '.#...#...#.', '.#########.', '.....#.....', '....###....', '....#.#....', '....###....', '...........'],
  wheel: ['...#####...', '..#######..', '.###...###.', '###..#..###', '##...#...##', '##.#####.##', '##...#...##', '###..#..###', '.###...###.', '..#######..', '...#####...'],
  dice: ['###########', '#.........#', '#.##...##.#', '#.##...##.#', '#.........#', '#....#....#', '#.........#', '#.##...##.#', '#.##...##.#', '#.........#', '###########'],
  target: ['###.....###', '##.......##', '#....#....#', '.....#.....', '.....#.....', '..#######..', '.....#.....', '.....#.....', '#....#....#', '##.......##', '###.....###'],
  bolt: ['......###..', '.....###...', '....###....', '...###.....', '..#######..', '.#######...', '....###....', '...###.....', '..###......', '.###.......', '.#.........'],
  swap: ['.......#...', '.......##..', '##########.', '###########', '##########.', '...........', '.##########', '###########', '.##########', '..##.......', '...#.......'],
  pair: ['..##...##..', '.####.####.', '.####.####.', '..##...##..', '...........', '.####.####.', '###########', '###########', '###########', '.##.#.#.##.', '.##.#.#.##.'],
  chip: ['..#.#.#.#..', '..#.#.#.#..', '###########', '..#.....#..', '###.###.###', '..#.###.#..', '###.###.###', '..#.....#..', '###########', '..#.#.#.#..', '..#.#.#.#..'],
};

/** The company's own character, from the video thumbnails. */
export const PLAYER = {
  rows: ['....aaba...', '...aabaaa..', '..aabaabbbb', '.aababbaaa.', '.accccccca.', '..ckccckc..', '..ccccccc..', '...cdddc...', '....ccc....', '.eeeeeeeee.', 'eefffffffee', 'eeeeeeeeeee', 'eefffffffee', 'ceeeeeeeeec', '.hhhhhhhhh.', '.hhhh.hhhh.', '.iiii.iiii.'],
  colors: { a: '#3a3648', b: '#9a97a2', c: '#c6895a', d: '#7a3a2d', e: '#1f5a3a', f: '#ef8f1c', h: '#6b4425', i: '#f4f1ea', k: '#000000' } as Record<string, string>,
};

/** The same character seen from other sides, 15 wide so raised arms fit: two more pixels on each side than PLAYER. */
const wide = (rows: string[]) => rows.map((row) => `..${row}..`);
const FRONT = PLAYER.rows.slice(0, 15);
const BACK_HEAD = ['...abaa....', '..aaabaa...', 'bbbbaabaa..', '.aaabbabaa.'];
const BACK = [...BACK_HEAD, '.aaaabaaaa.', '..aaabaaa..', '..caaaaac..', '...aaaaa...', '....ccc....', ...PLAYER.rows.slice(9)];
const SIDE = ['...aabaa...', '..aabaaaa..', '..abaabbbbb', '..aababbaa.', '..aaaccccc.', '..aaacckcc.', '...aaccccc.', '...acccddc.', '....cccc...', '...eeeeee..', '...ffeefff.', '...eeeeeee.', '...ffeefff.', '...eecceee.', '...hhhhhh..'];
/** Back to us, hands up on the controls. Each hand is up (on the panel) or a pixel higher (pushing). */
const hands = (left: boolean, right: boolean) => {
  const [l3, l4] = left ? ['.cc', '.ee'] : ['...', '.cc'];
  const [r3, r4] = right ? ['cc.', 'ee.'] : ['...', 'cc.'];
  return [
    ...wide(BACK_HEAD.slice(0, 3)), `${l3}aaabbabaa${r3}`, `${l4}aaaabaaaa${r4}`, '.ee.aaabaaa.ee.', '.ee.caaaaac.ee.', '.eee.aaaaa.eee.', '..eee.ccc.eee..',
    '..eeeeeeeeeee..', '...efffffffe...', '...eeeeeeeee...', '...efffffffe...', '...eeeeeeeee...', '...hhhhhhhhh...', '...hhhh.hhhh...', '...iiii.iiii...',
  ];
};
export const POSES = {
  front: wide(PLAYER.rows),
  frontStepA: wide([...FRONT, '.hhhh.iiii.', '.iiii......']),
  frontStepB: wide([...FRONT, '.iiii.hhhh.', '......iiii.']),
  sideStepA: wide([...SIDE, '..hhh.hhh..', '.iii...iii.']),
  sideStepB: wide([...SIDE, '....hhhh...', '....iiiii..']),
  back: wide(BACK),
  grab: hands(false, false),
  playLeft: hands(true, false),
  playRight: hands(false, true),
};
export type PlayerPose = keyof typeof POSES;

/** Merge runs of the same pixel into SVG path data, so an 11 x 11 icon is one small path. */
export function pixelPath(rows: string[], char: string, x0 = 0, y0 = 0): string {
  let d = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== char) continue;
      let n = 1;
      while (row[x + n] === char) n++;
      d += `M${x0 + x} ${y0 + y}h${n}v1h-${n}z`;
      x += n - 1;
    }
  });
  return d;
}
