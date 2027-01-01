/**
 * The company's own character, 64 pixels tall, front on. One character per pixel, '.' is empty; his middle is column GUY_MID.
 * art.ts adds the homepage's other views of him, src/experiments/guy.ts the small versions for the demos.
 */
export const GUY_MID = 32;
export const GUY_COLORS: Record<string, string> = {
  a: '#9a94a6', // light edge on his hair, in the small versions only
  b: '#1b1820', // hair
  c: '#b9b4c0', // streaks in his hair
  d: '#c6895a', // skin
  e: '#ffffff', // eyes
  f: '#3c2e24', // mouth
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
  '...............................bbbbb.....bbbbbb.................',
  '............................bbbbbbb..bbbbbbbbbb.................',
  '..........................bbbbbbbbbbbbbbbbbbbb..................',
  '........................bbbbbbbbbbbbbbbbbbbbbbbbcccccb..........',
  '.....................bbbbbbbbbbbbbbbbbbbbbbbccccccccc...........',
  '....................bbbbbbbbbbbbbbbbbbbbbbbbccccccbbb...........',
  '...................bbbbbbbbbbcbbbbbbbbcccccccbbbbbbbb...........',
  '..................bbbbbbbbbbcbbbbbbbccccccccbbbbbbbbbbbbbbbb....',
  '.................bbbbbbbbbbccbbbbbccccccccccbbbbbbbbbbbbccbb....',
  '................bbbbbbbbbbccbbbbccccccccbbbbbbbbbbbbccccccb.....',
  '................bbbbbbbbbccbbbbcccccccbbbbbbbbcccccccccccc......',
  '...............bbbbbbbbbccbbbcccccbbbbbbbbbcccccccccccbbb.......',
  '...............bbbbbbbbcccbccccccbbbbbbcccccbbbbbbbbbbbb........',
  '...............bbbbbbbbccccccccbbbbbbccccccbbbbbbbbbb...........',
  '...............bbbbbbbcccccccbbbbbbccccccbbbbbbbbbb.............',
  '...............bbbbbbbcccddddddddddddddcbbbbbbbbbb..............',
  '...............bbbbbbddddddddddddddddddddddbbbbbb...............',
  '...............bbbdddddddddddddddddddddddddbb...................',
  '...............bbbdddddddddddddddddddddddddddd..................',
  '...............bbbddddddbbddddddddddddbbdddddd..................',
  '...............bbddddddbebbddddddddddbebbddddd..................',
  '................bddddddbbbbddddddddddbbbbddddd..................',
  '.................dddddddbbddddddddddddbbdddddd..................',
  '.................ddddddddddddddddddddddddddddd..................',
  '...................dddddddddddddddddddddddddd...................',
  '...................ddddddddddddddddddddddddd....................',
  '....................ddddddddffffffffdddddddd....................',
  '.....................dddddddffffffffddddddd.....................',
  '.......................dddddddddddddddddd.......................',
  '.........................dddddddddddddd.........................',
  '.................ggggggggggggggggggggggggggggg..................',
  '................gggggggggggggggggggggggggggggggg................',
  '...............gggggggggggggggggggggggggggggggggg...............',
  '...............gggggggggggggggggggggggggggggggggg...............',
  '...............gggggggghhhhhhhhhhhhhhhhhhgggggggg...............',
  '...............ggggggghhhhhhhhhhhhhhhhhhhhggggggg...............',
  '...............gggggggggggggggggggggggggggggggggg...............',
  '...............ggggggiiiiiiiiiiiiiiiiiiiiiigggggg...............',
  '...............gggggiiiiiiiiiiiiiiiiiiiiiiiiggggg...............',
  '...............gggggggggggggggggggggggggggggggggg...............',
  '...............gggggjjjjjjjjjjjjjjjjjjjjjjjjggggg...............',
  '...............ggggggjjjjjjjjjjjjjjjjjjjjjjgggggg...............',
  '...............gggggggggggggggggggggggggggggggggg...............',
  '...............gggggggkkkkkkkkkkkkkkkkkkkkggggggg...............',
  '...............ggggggggkkkkkkkkkkkkkkkkkkgggggggg...............',
  '...............gggggggggggggggggggggggggggggggggg...............',
  '...............ddddggggggggggggggggggggggggggdddd...............',
  '...............ddddggggggggggggggggggggggggggdddd...............',
  '...............ddddggggggggggggggggggggggggggdddd...............',
  '...............ddddggggggggggggggggggggggggggdddd...............',
  '...................gggggggggggggggggggggggggg...................',
  '...................gggggggggggggggggggggggggg...................',
  '...................gggggggggggggggggggggggggg...................',
  '...................llllllllllll..llllllllllll...................',
  '...................llllllllllll..llllllllllll...................',
  '...................llllllllllll..llllllllllll...................',
  '...................llllllllllll..llllllllllll...................',
  '...................llllllllllll..llllllllllll...................',
  '...................llllllllllll..llllllllllll...................',
  '...................llllllllllll..llllllllllll...................',
  '....................mmmmmmmmm......mmmmmmmmm....................',
  '....................mmmmmmmmm......mmmmmmmmm....................',
  '....................mmmmmmmmm......mmmmmmmmm....................',
  '....................mmmmmmmmm......mmmmmmmmm....................',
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
    53: [
      '..................llllllllllllllllllllllllllll..................',
      '.................llllllllllllllllllllllllllllll.................',
      '................llllllllllll........llllllllllll................',
      '...............llllllllllll..........llllllllllll...............',
      '..............llllllllllll............llllllllllll..............',
      '.............llllllllllll..............llllllllllll.............',
      '............llllllllllll................llllllllllll............',
      '.............mmmmmmmmmm..................mmmmmmmmmm.............',
      '.............mmmmmmmmmm..................mmmmmmmmmm.............',
      '.............mmmmmmmmmm..................mmmmmmmmmm.............',
      '.............mmmmmmmmmm..................mmmmmmmmmm.............',
    ],
  }),
  jump: patch(
    GUY_FRONT,
    {
      53: [
        '..................llllllllllllllllllllllllllll..................',
        '..................llllllllllllllllllllllllllll..................',
        '...............llllllllllllllllllllllllllllllllll...............',
        '...............llllllllllllllllllllllllllllllllll...............',
        '.............mmmmmmmmmmm................mmmmmmmmmmm.............',
        '.............mmmmmmmmmmm................mmmmmmmmmmm.............',
        '.............mmmmmmmmmmm................mmmmmmmmmmm.............',
        '.............mmmmmmmmmmm................mmmmmmmmmmm.............',
      ],
    },
    61,
  ),
  punch: patch(GUY_FRONT, {
    30: [
      '.................gggggggggggggggggggggggggggg...................',
      '................ggggggggggggggggggggggggggggg...................',
      '...............gggggggggggggggggggggggggggggg...................',
      '...............gggggggggggggggggggggggggggggg..........dddddddd.',
      '...............gggggggghhhhhhhhhhhhhhhhhhggggggggggggggdddddddd.',
      '...............ggggggghhhhhhhhhhhhhhhhhhhhgggggggggggggdddddddd.',
      '...............ggggggggggggggggggggggggggggggggggggggggdddddddd.',
      '...............ggggggiiiiiiiiiiiiiiiiiiiiiiggggggggggggdddddddd.',
      '...............gggggiiiiiiiiiiiiiiiiiiiiiiiigggggggggggdddddddd.',
      '...............ggggggggggggggggggggggggggggggggggggggggdddddddd.',
      '...............gggggjjjjjjjjjjjjjjjjjjjjjjjjgggggggggggdddddddd.',
      '...............ggggggjjjjjjjjjjjjjjjjjjjjjjgg...................',
      '...............gggggggggggggggggggggggggggggg...................',
      '...............gggggggkkkkkkkkkkkkkkkkkkkkggg...................',
      '...............ggggggggkkkkkkkkkkkkkkkkkkgggg...................',
      '...............gggggggggggggggggggggggggggggg...................',
      '...............ddddgggggggggggggggggggggggggg...................',
      '...............ddddgggggggggggggggggggggggggg...................',
      '...............ddddgggggggggggggggggggggggggg...................',
      '...............ddddgggggggggggggggggggggggggg...................',
    ],
  }),
  parry: patch(GUY_FRONT, {
    20: [
      '...............bbddddddbebbddddddddddbebbddddd....dddddddd......',
      '................bddddddbbbbddddddddddbbbbddddd....dddddddd......',
      '.................dddddddbbddddddddddddbbdddddd....dddddddd......',
      '.................ddddddddddddddddddddddddddddd....dddddddd......',
      '...................dddddddddddddddddddddddddd.....dddddddd......',
      '...................ddddddddddddddddddddddddd......dddddddd......',
      '....................ddddddddffffffffdddddddd......dddddddd......',
      '.....................dddddddffffffffddddddd.......dddddddd......',
      '.......................dddddddddddddddddd..........ggggggg......',
      '.........................dddddddddddddd............ggggggg......',
      '.................gggggggggggggggggggggggggggg......ggggggg......',
      '................ggggggggggggggggggggggggggggg......ggggggg......',
      '...............gggggggggggggggggggggggggggggg......ggggggg......',
      '...............ggggggggggggggggggggggggggggggggggggggggggg......',
      '...............gggggggghhhhhhhhhhhhhhhhhhggggggggggggggggg......',
      '...............ggggggghhhhhhhhhhhhhhhhhhhhgggggggggggggggg......',
      '...............ggggggggggggggggggggggggggggggggggggggggggg......',
      '...............ggggggiiiiiiiiiiiiiiiiiiiiiiggggggggggggggg......',
      '...............gggggiiiiiiiiiiiiiiiiiiiiiiiigggggggggggggg......',
      '...............ggggggggggggggggggggggggggggggggggggggggggg......',
      '...............gggggjjjjjjjjjjjjjjjjjjjjjjjjg...................',
      '...............ggggggjjjjjjjjjjjjjjjjjjjjjjgg...................',
      '...............gggggggggggggggggggggggggggggg...................',
      '...............gggggggkkkkkkkkkkkkkkkkkkkkggg...................',
      '...............ggggggggkkkkkkkkkkkkkkkkkkgggg...................',
      '...............gggggggggggggggggggggggggggggg...................',
      '...............ddddgggggggggggggggggggggggggg...................',
      '...............ddddgggggggggggggggggggggggggg...................',
      '...............ddddgggggggggggggggggggggggggg...................',
      '...............ddddgggggggggggggggggggggggggg...................',
    ],
  }),
};
