/**
 * The company's own character, 65 pixels tall, front on. One character per pixel, '.' is empty; his middle is column GUY_MID.
 * art.ts adds the homepage's other views of him, src/experiments/guy.ts the small versions for the demos.
 */
export const GUY_MID = 32;
export const GUY_COLORS: Record<string, string> = {
  a: '#9a94a6', // light edge on his hair, in the small versions only
  b: '#1b1820', // hair
  c: '#848484', // grey in the front of his hair
  d: '#c6895a', // skin
  f: '#3c2e24', // mouth, and the catch of light in his eyes
  g: '#103c11', // shirt
  o: '#0a2a0b', // shirt in shadow
  h: '#ffc15e', // stripes, top to bottom
  i: '#f7b05b',
  j: '#f7934c',
  k: '#cc5803',
  l: '#2d231b', // trousers
  m: '#fff6d0', // shoes
};

export const GUY_FRONT = [
  '...........................bb...................................',
  '..........................bb.bbbbbb.......b.....................',
  '.........................bb.bbbbb..bb..ccbb.....................',
  '........................bbb.bbb.b.bbbb.cbb......................',
  '......................bbbbbbbbbbbbbbb..cb.......................',
  '.......................bbbbbbbbbbbbbb.bcb.......................',
  '.......................bbbbbbbbbbbbbbcccb.bb....................',
  '.....................bbbbbbbbbbbbcbbcccb..b.....................',
  '....................b.bbbbbbbbbbccbccccb.bbb....................',
  '...................b.bbbbbbbbbbcccbcccbbbbbbbb..................',
  '...................bbbbbbbbbbbccbbbccbbbccbbb...................',
  '..................bbbbbbbbbbcccbbbcccbbcccbbb...................',
  '..................bbbbbbbbbccbbbbcccbbcccbbbb...................',
  '..................bbbbbbbbccccbbbccbbcccbbbbb...................',
  '..................bbbbbbbcccccbcccccccccbbbb.b..................',
  '..................bbbbbbbccccbbbbccbccbbbbbbbb..................',
  '..................bbbbbddddddddbbddbbdbbbbbbb...................',
  '..................bbbbdddddddddddddddddddbbb....................',
  '...................bbbddddddddddddddddddddb.....................',
  '...................bbdddddbbddddddddbbddddbb....................',
  '...................bdddddbfbbddddddbfbbdddb.....................',
  '...................ddddddbbbbddddddbbbbdddd.....................',
  '...................dddddddbbddddddddbbddddd.....................',
  '...................dddddddddddddddddddddddd.....................',
  '...................dddddddddddddddddddddddd.....................',
  '......................dddddddddddddddddddd......................',
  '......................ddddddddddddddddddd.......................',
  '.......................dddddffffffffddddd.......................',
  '.......................dddddffffffffdddd........................',
  '........................dddddddddddddddd........................',
  '..........................dddddddddddd..........................',
  '....................ggggggggggddddggggggggg.....................',
  '...................gggggggggggggggggggggggggg...................',
  '..................gggggggggggggggggggggggggggg..................',
  '..................gggggggggggggggggggggggggggg..................',
  '..................gggggggghhhhhhhhhhhhgggggggg..................',
  '..................ggggggghhhhhhhhhhhhhhggggggg..................',
  '..................gggggggggggggggggggggggggggg..................',
  '..................ggggggiiiiiiiiiiiiiiiigggggg..................',
  '..................gggggiiiiiiiiiiiiiiiiiiggggg..................',
  '..................gggggggggggggggggggggggggggg..................',
  '..................gggggjjjjjjjjjjjjjjjjjjggggg..................',
  '..................ggggggjjjjjjjjjjjjjjjjgggggg..................',
  '..................gggggggggggggggggggggggggggg..................',
  '..................gggggggkkkkkkkkkkkkkkggggggg..................',
  '..................ggggggggkkkkkkkkkkkkgggggggg..................',
  '..................gggggggggggggggggggggggggggg..................',
  '..................ddddggggggggggggggggggggdddd..................',
  '..................ddddggggggggggggggggggggdddd..................',
  '..................ddddggggggggggggggggggggdddd..................',
  '..................ddddggggggggggggggggggggdddd..................',
  '......................gggggggggggggggggggg......................',
  '......................gggggggggggggggggggg......................',
  '......................gggggggggggggggggggg......................',
  '......................lllllllll..lllllllll......................',
  '......................lllllllll..lllllllll......................',
  '......................lllllllll..lllllllll......................',
  '......................lllllllll..lllllllll......................',
  '......................lllllllll..lllllllll......................',
  '......................lllllllll..lllllllll......................',
  '......................lllllllll..lllllllll......................',
  '.......................mmmmmm......mmmmmm.......................',
  '.......................mmmmmm......mmmmmm.......................',
  '.......................mmmmmm......mmmmmm.......................',
  '.......................mmmmmm......mmmmmm.......................',
];

/** A copy of `base` with some rows replaced: { first row: [rows] }. `height` cuts it short. */
export const patch = (base: string[], changes: Record<number, string[]>, height = base.length) => {
  const rows = [...base];
  for (const [at, lines] of Object.entries(changes)) rows.splice(+at, lines.length, ...lines);
  return rows.slice(0, height);
};

/** What he does in the demos. */
export const GUY_ACTIONS = {
  stand: GUY_FRONT,
  walk: patch(GUY_FRONT, {
    54: [
      '.....................llllllllllllllllllllll.....................',
      '....................llllllllllllllllllllllll....................',
      '...................lllllllll........lllllllll...................',
      '..................lllllllll..........lllllllll..................',
      '.................lllllllll............lllllllll.................',
      '................lllllllll..............lllllllll................',
      '...............lllllllll................lllllllll...............',
      '................mmmmmm...................mmmmmm.................',
      '................mmmmmm...................mmmmmm.................',
      '................mmmmmm...................mmmmmm.................',
      '................mmmmmm...................mmmmmm.................',
    ],
  }),
  jump: patch(
    GUY_FRONT,
    {
      54: [
        '.....................llllllllllllllllllllll.....................',
        '.....................llllllllllllllllllllll.....................',
        '..................llllllllllllllllllllllllllll..................',
        '..................llllllllllllllllllllllllllll..................',
        '................mmmmmmmm................mmmmmmmm................',
        '................mmmmmmmm................mmmmmmmm................',
        '................mmmmmmmm................mmmmmmmm................',
        '................mmmmmmmm................mmmmmmmm................',
      ],
    },
    62,
  ),
  punch: patch(GUY_FRONT, {
    31: [
      '....................ggggggggggddddgggggggg......................',
      '...................ggggggggggggggggggggggg......................',
      '..................gggggggggggggggggggggggg......................',
      '..................gggggggggggggggggggggggg......................',
      '..................gggggggghhhhhhhhhhhhggggggggggggggggddddddd...',
      '..................ggggggghhhhhhhhhhhhhhgggggggggggggggddddddd...',
      '..................ggggggggggggggggggggggggggggggggggggddddddd...',
      '..................ggggggiiiiiiiiiiiiiiiiggggggggggggggddddddd...',
      '..................gggggiiiiiiiiiiiiiiiiiigggggggggggggddddddd...',
      '..................ggggggggggggggggggggggggggggggggggggddddddd...',
      '..................gggggjjjjjjjjjjjjjjjjjjg............ddddddd...',
      '..................ggggggjjjjjjjjjjjjjjjjgg......................',
      '..................gggggggggggggggggggggggg......................',
      '..................gggggggkkkkkkkkkkkkkkggg......................',
      '..................ggggggggkkkkkkkkkkkkgggg......................',
      '..................gggggggggggggggggggggggg......................',
      '..................ddddgggggggggggggggggggg......................',
      '..................ddddgggggggggggggggggggg......................',
      '..................ddddgggggggggggggggggggg......................',
      '..................ddddgggggggggggggggggggg......................',
    ],
  }),
  parry: patch(GUY_FRONT, {
    21: [
      '...................ddddddbbbbddddddbbbbdddd....ddddddd..........',
      '...................dddddddbbddddddddbbddddd....ddddddd..........',
      '...................dddddddddddddddddddddddd....ddddddd..........',
      '...................dddddddddddddddddddddddd....ddddddd..........',
      '......................dddddddddddddddddddd.....ddddddd..........',
      '......................ddddddddddddddddddd......ddddddd..........',
      '.......................dddddffffffffddddd......ddddddd..........',
      '.......................dddddffffffffdddd.......ddddddd..........',
      '........................dddddddddddddddd.......gggggg...........',
      '..........................dddddddddddd.........gggggg...........',
      '....................ggggggggggddddgggggggg.....gggggg...........',
      '...................ggggggggggggggggggggggg.....gggggg...........',
      '..................gggggggggggggggggggggggg.....gggggg...........',
      '..................ggggggggggggggggggggggggggggggggggg...........',
      '..................gggggggghhhhhhhhhhhhggggggggggggggg...........',
      '..................ggggggghhhhhhhhhhhhhhgggggggggggggg...........',
      '..................ggggggggggggggggggggggggggggggggggg...........',
      '..................ggggggiiiiiiiiiiiiiiiiggggggggggggg...........',
      '..................gggggiiiiiiiiiiiiiiiiiigggggggggggg...........',
      '..................gggggggggggggggggggggggg......................',
      '..................gggggjjjjjjjjjjjjjjjjjjg......................',
      '..................ggggggjjjjjjjjjjjjjjjjgg......................',
      '..................gggggggggggggggggggggggg......................',
      '..................gggggggkkkkkkkkkkkkkkggg......................',
      '..................ggggggggkkkkkkkkkkkkgggg......................',
      '..................gggggggggggggggggggggggg......................',
      '..................ddddgggggggggggggggggggg......................',
      '..................ddddgggggggggggggggggggg......................',
      '..................ddddgggggggggggggggggggg......................',
      '..................ddddgggggggggggggggggggg......................',
    ],
  }),
};
