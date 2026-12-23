import type { Topic } from '../data/topics.ts';

const newest = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);
const playable = (topics: Topic[]) =>
  topics.filter((t) => t.experiment).sort((a, b) => newest(a.experiment!.date, b.experiment!.date));

/** The topic the homepage opens on: the most recently released experiment, however old its video is. */
export function featured(topics: Topic[]): Topic {
  const [first] = playable(topics);
  if (!first) throw new Error('No topic has an experiment to feature');
  return first;
}

/** Arcade order: playable cabinets by experiment date, then video cabinets by video date. */
export function cabinets(topics: Topic[]): Topic[] {
  return [...playable(topics), ...topics.filter((t) => !t.experiment).sort((a, b) => newest(a.videoDate, b.videoDate))];
}

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const shortUrl = (id: string) => `https://www.youtube.com/shorts/${id}`;
