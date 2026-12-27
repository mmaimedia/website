/** Smoke color ramps in the site palette, as 256 packed ABGR pixels for direct use in ImageData. */
type RGB = [number, number, number];

function ramp(stops: RGB[]): Uint32Array {
  return Uint32Array.from({ length: 256 }, (_, i) => {
    const t = (i / 255) * (stops.length - 1);
    const k = Math.min(stops.length - 2, Math.floor(t));
    const [r, g, b] = stops[k].map((c, n) => Math.round(c + (stops[k + 1][n] - c) * (t - k)));
    return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  });
}

export const RAMPS = {
  ember: ramp([[15, 17, 23], [92, 42, 16], [212, 85, 0], [255, 154, 77], [253, 246, 227]]),
  teal: ramp([[15, 17, 23], [17, 66, 68], [13, 148, 136], [94, 234, 212], [240, 253, 250]]),
};
