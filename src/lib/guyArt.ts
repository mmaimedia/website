/**
 * The company's own character, 62 pixels tall, front on. One character per pixel, '.' is empty; his middle is column GUY_MID.
 * art.ts adds the homepage's other views of him, src/experiments/guy.ts the small versions for the demos.
 */
export const GUY_MID = 32;
export const GUY_COLORS: Record<string, string> = {
  a: '#9a94a6', // outline
  b: '#1b1820', // hair
  c: '#b9b4c0', // streaks in his hair
  d: '#947057', // skin
  e: '#ffffff', // eyes
  f: '#3c2e24', // mouth
  g: '#103c11', // shirt
  o: '#0a2a0b', // shirt in shadow
  h: '#ffc15e', // stripes, top to bottom
  i: '#f7b05b',
  j: '#f7934c',
  k: '#cc5803',
  l: '#2c221b', // shorts
  m: '#fff6d0', // shoes
  n: '#c9b88c', // soles
};

export const GUY_FRONT = [
  '...............................aaaaa.....aaaaaa.................',
  '............................aaabbbbbaaaaabbbbbba................',
  '..........................aabbbbbbbaabbbbbbbbbba................',
  '........................aabbbbbbbbbbbbbbbbbbbbaaaaaaaa..........',
  '.....................aaabbbbbbbbbbbbbbbbbbbbbbbbcccccba.........',
  '....................abbbbbbbbbbbbbbbbbbbbbbbccccccccca..........',
  '...................abbbbbbbbbbbbbbbbbbbbbbbbccccccbbba..........',
  '..................abbbbbbbbbbcbbbbbbbbcccccccbbbbbbbbaaaaaaa....',
  '.................abbbbbbbbbbcbbbbbbbccccccccbbbbbbbbbbbbbbbba...',
  '................abbbbbbbbbbccbbbbbccccccccccbbbbbbbbbbbbccbba...',
  '...............abbbbbbbbbbccbbbbccccccccbbbbbbbbbbbbccccccba....',
  '...............abbbbbbbbbccbbbbcccccccbbbbbbbbcccccccccccca.....',
  '..............abbbbbbbbbccbbbcccccbbbbbbbbbcccccccccccbbba......',
  '..............abbbbbbbbcccbccccccbbbbbbcccccbbbbbbbbbbbba.......',
  '..............abbbbbbbbccccccccbbbbbbccccccbbbbbbbbbbaaa........',
  '..............abbbbbbbcccccccbbbbbbccccccbbbbbbbbbbaa...........',
  '..............abbbbbbbcccddddddddddddddcbbbbbbbbbba.............',
  '..............abbbbbbddddddddddddddddddddddbbbbbba..............',
  '..............abbbdddddddddddddddddddddddddbbaaaa...............',
  '..............abbbdddddddddddddddddddddddddddda.................',
  '..............abbbddddddbbddddddddddddbbdddddda.................',
  '..............abbddddddbebbddddddddddbebbddddda.................',
  '...............abddddddbbbbddddddddddbbbbddddda.................',
  '................adddddddbbddddddddddddbbdddddda.................',
  '................addddddddddddddddddddddddddddda.................',
  '.................aadddddddddddddddddddddddddda..................',
  '..................addddddddddddddddddddddddda...................',
  '...................addddddddffffffffdddddddda...................',
  '....................adddddddffffffffddddddda....................',
  '.....................aaddddddddddddddddddaa.....................',
  '..............aaaaaaaaaaaddddddddddddddaaaaaaaaaa...............',
  '.............agggggggggggggggggggggggggggggggggggaa.............',
  '............agggggggggggggggggggggggggggggggggggggga............',
  '...........agggggggggggggggggggggggggggggggggggggggga...........',
  '...........aggggggggggghhhhhhhhhhhhhhhhhhggggggggggga...........',
  '...........agggggggggghhhhhhhhhhhhhhhhhhhhgggggggggga...........',
  '...........agggggggggggggggggggggggggggggggggggggggga...........',
  '...........agggggggggiiiiiiiiiiiiiiiiiiiiiiggggggggga...........',
  '...........aggggggggiiiiiiiiiiiiiiiiiiiiiiiigggggggga...........',
  '...........agggggggggggggggggggggggggggggggggggggggga...........',
  '...........aggggggggjjjjjjjjjjjjjjjjjjjjjjjjgggggggga...........',
  '...........agggggggggjjjjjjjjjjjjjjjjjjjjjjggggggggga...........',
  '...........agggggggggggggggggggggggggggggggggggggggga...........',
  '...........aggggggggggkkkkkkkkkkkkkkkkkkkkgggggggggga...........',
  '...........agggggggggggkkkkkkkkkkkkkkkkkkggggggggggga...........',
  '...........agggggggggggggggggggggggggggggggggggggggga...........',
  '...........agggggggggggggggggggggggggggggggggggggggga...........',
  '...........addddggggggggggggggggggggggggggggggggdddda...........',
  '...........addddggggggggggggggggggggggggggggggggdddda...........',
  '...........addddggggggggggggggggggggggggggggggggdddda...........',
  '...........addddggggggggggggggggggggggggggggggggdddda...........',
  '............aaaalllllllllllllllaalllllllllllllllaaaa............',
  '...............alllllllllllllllaallllllllllllllla...............',
  '...............alllllllllllllllaallllllllllllllla...............',
  '...............alllllllllllllllaallllllllllllllla...............',
  '...............alllllllllllllllaallllllllllllllla...............',
  '................ammmmmmmmmmmmaa..aammmmmmmmmmmma................',
  '................ammmmmmmmmmmma....ammmmmmmmmmmma................',
  '................ammmmmmmmmmmma....ammmmmmmmmmmma................',
  '................ammmmmmmmmmmma....ammmmmmmmmmmma................',
  '................annnnnnnnnnnna....annnnnnnnnnnna................',
  '.................aaaaaaaaaaaa......aaaaaaaaaaaa.................',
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
    51: [
      '............aaaallllllllllllllllllllllllllllllllaaaa............',
      '..............alllllllllllllllaaaallllllllllllllla..............',
      '.............allllllllllllllla....allllllllllllllla.............',
      '............allllllllllllllla......allllllllllllllla............',
      '...........allllllllllllllla........allllllllllllllla...........',
      '..........ammmmmmmmmmmmaaaa..........aaaammmmmmmmmmmma..........',
      '..........ammmmmmmmmmmma................ammmmmmmmmmmma..........',
      '..........ammmmmmmmmmmma................ammmmmmmmmmmma..........',
      '..........ammmmmmmmmmmma................ammmmmmmmmmmma..........',
      '..........annnnnnnnnnnna................annnnnnnnnnnna..........',
      '...........aaaaaaaaaaaa..................aaaaaaaaaaaa...........',
    ],
  }),
  jump: patch(GUY_FRONT, {
    51: [
      '............aaallllllllllllllllllllllllllllllllllaaa............',
      '............alllllllllllllllllllllllllllllllllllllla............',
      '...........allllllllllllllllllaaaalllllllllllllllllla...........',
      '..........ammmmmmmmmmmmaaaaaaa....aaaaaaammmmmmmmmmmma..........',
      '..........ammmmmmmmmmmma................ammmmmmmmmmmma..........',
      '..........ammmmmmmmmmmma................ammmmmmmmmmmma..........',
      '..........annnnnnnnnnnna................annnnnnnnnnnna..........',
      '...........aaaaaaaaaaaa..................aaaaaaaaaaaa...........',
    ],
  }, 59),
  punch: patch(GUY_FRONT, {
    30: [
      '..............aaaaaaaaaaaddddddddddddddaaaaaaaaa................',
      '.............aggggggggggggggggggggggggggggggggggaa............aaaaa',
      '............agggggggggggggggggggggggggggggggggggggaaaaaaaaaaaaddddda',
      '...........aggggggggggggggggggggggggggggggggggggggggggggggggggdddddda',
      '...........aggggggggggghhhhhhhhhhhhhhhhhhgggggggggggggggggggggdddddda',
      '...........agggggggggghhhhhhhhhhhhhhhhhhhhggggggggggggggggggggfffddda',
      '...........aggggggggggggggggggggggggggggggggggggggggggggggggggdddddda',
      '...........agggggggggiiiiiiiiiiiiiiiiiiiiiigggggggggggggggggggdddddda',
      '...........aggggggggiiiiiiiiiiiiiiiiiiiiiiiiggggooooooooooooooddddda',
      '...........aggggggggggggggggggggggggggggggggggggggaaaaaaaaaaaaaaaaa',
      '...........aggggggggjjjjjjjjjjjjjjjjjjjjjjjjggggaa..............',
      '...........agggggggggjjjjjjjjjjjjjjjjjjjjjjggggga...............',
      '...........agggggggggggggggggggggggggggggggggggga...............',
      '...........aggggggggggkkkkkkkkkkkkkkkkkkkkgggggga...............',
      '...........agggggggggggkkkkkkkkkkkkkkkkkkggggggga...............',
      '...........agggggggggggggggggggggggggggggggggggga...............',
      '...........agggggggggggggggggggggggggggggggggggga...............',
      '...........addddgggggggggggggggggggggggggggggggga...............',
      '...........addddgggggggggggggggggggggggggggggggga...............',
      '...........addddgggggggggggggggggggggggggggggggga...............',
      '...........addddgggggggggggggggggggggggggggggggga...............',
      '............aaaalllllllllllllllaallllllllllllllla...............',
    ],
  }),
  parry: patch(GUY_FRONT, {
    15: [
      '..............abbbbbbbcccccccbbbbbbccccccbbbbbbbbbbaa...aaaaaa..',
      '..............abbbbbbbcccddddddddddddddcbbbbbbbbbba....adddddda.',
      '..............abbbbbbddddddddddddddddddddddbbbbbba....adddddddda',
      '..............abbbdddddddddddddddddddddddddbbaaaa.....adddddddda',
      '..............abbbdddddddddddddddddddddddddddda.......affffdddda',
      '..............abbbddddddbbddddddddddddbbdddddda.......adddddddda',
      '..............abbddddddbebbddddddddddbebbddddda.......adddddddda',
      '...............abddddddbbbbddddddddddbbbbddddda.......adddddddda',
      '................adddddddbbddddddddddddbbdddddda........agggggga.',
      '................addddddddddddddddddddddddddddda........agggggga.',
      '.................aadddddddddddddddddddddddddda.........agggggga.',
      '..................addddddddddddddddddddddddda..........agggggga.',
      '...................addddddddffffffffdddddddda..........agggggga.',
      '....................adddddddffffffffddddddda...........agggggga.',
      '.....................aaddddddddddddddddddaa............agggggga.',
      '..............aaaaaaaaaaaddddddddddddddaaaaaaaaa.......agggggga.',
      '.............aggggggggggggggggggggggggggggggggggaaaaaaaagggggga.',
      '............aggggggggggggggggggggggggggggggggggggggggggggggggga.',
      '...........agggggggggggggggggggggggggggggggggggggggggggggggggga.',
      '...........aggggggggggghhhhhhhhhhhhhhhhhhggggggggggggggggggggga.',
      '...........agggggggggghhhhhhhhhhhhhhhhhhhhgggggggggggggggggggga.',
      '...........agggggggggggggggggggggggggggggggggggggggggggggggggga.',
      '...........agggggggggiiiiiiiiiiiiiiiiiiiiiigggggggggggggggggaa..',
      '...........aggggggggiiiiiiiiiiiiiiiiiiiiiiiiggggooooooooaaaa....',
      '...........agggggggggggggggggggggggggggggggggggggggaaaaa........',
      '...........aggggggggjjjjjjjjjjjjjjjjjjjjjjjjggggaaa.............',
      '...........agggggggggjjjjjjjjjjjjjjjjjjjjjjggggga...............',
      '...........agggggggggggggggggggggggggggggggggggga...............',
      '...........aggggggggggkkkkkkkkkkkkkkkkkkkkgggggga...............',
      '...........agggggggggggkkkkkkkkkkkkkkkkkkggggggga...............',
      '...........agggggggggggggggggggggggggggggggggggga...............',
      '...........agggggggggggggggggggggggggggggggggggga...............',
      '...........addddgggggggggggggggggggggggggggggggga...............',
      '...........addddgggggggggggggggggggggggggggggggga...............',
      '...........addddgggggggggggggggggggggggggggggggga...............',
      '...........addddgggggggggggggggggggggggggggggggga...............',
      '............aaaalllllllllllllllaallllllllllllllla...............',
    ],
  }),
};
