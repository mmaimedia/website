import type { Topic } from '../data/topics.ts';

const newest = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);
const playable = (topics: Topic[]) =>
  topics.filter((t) => t.experiment).sort((a, b) => newest(a.experiment!.date, b.experiment!.date));

/** Arcade order: playable cabinets by experiment date (the newest is the first thing visitors see, however old its video is), then video cabinets by video date. */
export function cabinets(topics: Topic[]): Topic[] {
  return [...playable(topics), ...topics.filter((t) => !t.experiment).sort((a, b) => newest(a.videoDate, b.videoDate))];
}

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const shortUrl = (id: string) => `https://www.youtube.com/shorts/${id}`;
