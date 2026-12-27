import type { Topic } from '../data/topics.ts';
import type { Demo } from '../experiments/types.ts';

const newest = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);

/** Makes topics playable. `demos` maps a topic's slug to its demo; a demo's own wording and look win over the topic's. */
export function withDemos(topics: Topic[], demos: Record<string, Demo>): Topic[] {
  return topics.map((t) => {
    if (!demos[t.slug]) return t;
    const { date, ...look } = demos[t.slug];
    return { ...t, ...look, experiment: { date } };
  });
}

/** The PLAY lane: playable topics by video release date, newest first. */
export const playLane = (topics: Topic[]): Topic[] => watchLane(topics).filter((t) => t.experiment);

/** The WATCH lane: every full video, playable or not, newest first. */
export const watchLane = (topics: Topic[]): Topic[] => [...topics].sort((a, b) => newest(a.videoDate, b.videoDate));

/** Every topic once: the PLAY lane, then the videos without a demo, newest first. */
export const cabinets = (topics: Topic[]): Topic[] => [...playLane(topics), ...watchLane(topics).filter((t) => !t.experiment)];

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const shortUrl = (id: string) => `https://www.youtube.com/shorts/${id}`;
