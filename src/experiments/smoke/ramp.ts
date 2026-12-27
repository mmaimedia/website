/** Smoke color ramps in the site palette, as 256 packed ABGR pixels for direct use in ImageData. */
import { P } from '../palette.ts';

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function ramp(colours: string[]): Uint32Array {
  const stops = colours.map(rgb);
  return Uint32Array.from({ length: 256 }, (_, i) => {
    const t = (i / 255) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(t));
    const [r, g, b] = stops[k].map((c, n) => Math.round(c + (stops[k + 1][n] - c) * (t - k)));
    return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  });
}

export const RAMPS = {
  ember: ramp([P.ink, P.brownDark, P.orange, P.orangeLight, P.cream]),
  teal: ramp([P.ink, P.teal900, P.teal, P.teal300, P.white]),
};
