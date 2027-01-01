/**
 * The mmai.media colours, the only ones a demo may use (tests/palette.test.ts). Canvas code imports `P`; styles use the
 * same names as CSS variables (`P.orangeLight` is `var(--p-orange-light)`), set on the page by DemoFrame.astro.
 * The base colours are tailwind.config.cjs and the arcade's; the rest are lighter and darker shades of them.
 */
export const P = {
  // dark neutrals
  black: '#000000',
  ink: '#0f1117',
  night: '#12131b',
  panel: '#1d1f28',
  raised: '#2a2c37',
  line: '#4a4d59',
  steel: '#555968',
  grey: '#9a97a2',
  // light neutrals
  mist: '#cfc7b8',
  creamDim: '#cfc3a8',
  sand: '#eadfca',
  cream: '#fdf6e3',
  white: '#ffffff',
  // orange, the logo colour
  orangeDeep: '#b04600',
  orange: '#d45500',
  orangeHover: '#e07a00',
  orangeLight: '#ff9a4d',
  amber: '#ffc48a',
  // brown
  brownDark: '#4a2413',
  brown: '#784421',
  brownLight: '#a5693f',
  // teal
  teal900: '#132f30',
  teal800: '#115459',
  tealDeep: '#0b756c',
  teal: '#0d9488',
  teal500: '#14b8a3',
  teal400: '#2dd4bf',
  teal300: '#5eead4',
  // see-through
  shade: 'rgba(15, 17, 23, 0.45)',
  tealVeil: 'rgba(45, 212, 191, 0.18)',
  // YouTube's own red, for the Subscribe button only
  ytRed: '#cc0000',
  ytRedEdge: '#ee3333',
  // art: the skin of the company's guy (src/lib/guyArt.ts)
  skin: '#c6895a',
} as const;

/**
 * Light mode for the page round a game: the names keep their jobs (`cream` is the text, `night` the page), the values change.
 * Canvas pictures use `P` and stay dark in both modes, like a real screen.
 */
export const LIGHT: Partial<Record<keyof typeof P, string>> = {
  ink: '#fffdf7',
  night: '#fdf6e3',
  panel: '#fffaf0',
  raised: '#ecdab3',
  line: '#8d8371',
  mist: '#5c5647',
  cream: '#1d1f28',
  orangeHover: '#b04600',
  orangeLight: '#b04600',
  teal800: '#bfe8dd',
  teal500: '#0b756c',
  teal400: '#0b756c',
};

const cssVars = (colours: Record<string, string>) =>
  Object.entries(colours)
    .map(([name, value]) => `--p-${name.replace(/[A-Z]|\d+/g, (part) => `-${part.toLowerCase()}`)}: ${value}`)
    .join('; ');

/** `P` as CSS variables, and the ones light mode replaces. */
export const CSS_VARS = cssVars(P);
export const LIGHT_VARS = cssVars(LIGHT);
