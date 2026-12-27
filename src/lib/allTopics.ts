import { TOPICS, type Topic } from '../data/topics';
import type { Demo } from '../experiments/types';
import { buildTopics, withSlugs } from './arcade';
import { cabinets, withDemos } from './topics';
import { getChannelVideos } from './youtube';

/** Every folder in src/experiments/ with a demo.ts, by slug. */
const DEMOS = Object.fromEntries(
  Object.entries(import.meta.glob<Demo>('../experiments/*/demo.ts', { eager: true, import: 'demo' })).map(([path, demo]) => [path.split('/').at(-2)!, demo]),
);

/** Channel uploads with page addresses filled in. Published at /videos.json and read back by the next build. */
export const getVideosWithSlugs = async () => withSlugs(TOPICS, await getChannelVideos());

/** Every topic, playable ones first: hand-written ones and automatic ones. */
export async function getTopics(): Promise<Topic[]> {
  const topics = buildTopics(TOPICS, await getVideosWithSlugs());
  for (const slug of Object.keys(DEMOS))
    if (!topics.some((t) => t.slug === slug)) console.warn(`[demos] src/experiments/${slug}/ matches no video, so it is not shown. The folder name must be a slug from /videos.json.`);
  return cabinets(withDemos(topics, DEMOS));
}
