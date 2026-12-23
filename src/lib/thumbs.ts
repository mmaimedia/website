/** Best thumbnail YouTube has for a video. Resolved once, at build time; Astro then resizes it and serves it from this site. */
const cache = new Map<string, Promise<string>>();

async function pick(id: string, names: string[]): Promise<string> {
  for (const name of names) {
    const url = `https://i.ytimg.com/vi/${id}/${name}.jpg`;
    const res = await fetch(url, { method: 'HEAD' });
    if (res.ok) return url;
  }
  throw new Error(`YouTube has no thumbnail for ${id}`);
}

function once(key: string, make: () => Promise<string>) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key)!;
}

export const wideThumb = (id: string) => once(`w${id}`, () => pick(id, ['maxresdefault', 'hqdefault']));
export const tallThumb = (id: string) => once(`t${id}`, () => pick(id, ['oardefault', 'hqdefault']));
