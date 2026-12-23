/**
 * Best thumbnail YouTube has for a video. Resolved once, at build time; Astro then resizes it and serves it from this site.
 * If YouTube has none (a video was deleted) or cannot be reached, a picture of our own stands in, so the site still builds.
 */
import type { ImageMetadata } from 'astro';
import fallback from '../assets/no-thumbnail.png';

const cache = new Map<string, Promise<string | ImageMetadata>>();

async function exists(url: string): Promise<boolean> {
  for (let i = 1; i <= 3; i++) {
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (res.status < 500) return res.ok;
    } catch {
      // network error: try again
    }
    await new Promise((r) => setTimeout(r, 500 * i));
  }
  return false;
}

async function pick(id: string, names: string[]) {
  for (const name of names) {
    const url = `https://i.ytimg.com/vi/${id}/${name}.jpg`;
    if (await exists(url)) return url;
  }
  console.warn(`[thumbs] No thumbnail for ${id}; using our own picture. Is the video still public?`);
  return fallback;
}

function once(key: string, make: () => Promise<string | ImageMetadata>) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key)!;
}

export const wideThumb = (id: string) => once(`w${id}`, () => pick(id, ['maxresdefault', 'hqdefault']));
export const tallThumb = (id: string) => once(`t${id}`, () => pick(id, ['oardefault', 'hqdefault']));
