import { TOPICS, type Topic } from '../data/topics';
import { buildTopics, withSlugs } from './arcade';
import { cabinets } from './topics';
import { getChannelVideos } from './youtube';

/** Channel uploads with page addresses filled in. Published at /videos.json and read back by the next build. */
export const getVideosWithSlugs = async () => withSlugs(TOPICS, await getChannelVideos());

/** Every topic in cabinet order: hand-written ones and automatic Watch cabinets. */
export const getTopics = async (): Promise<Topic[]> => cabinets(buildTopics(TOPICS, await getVideosWithSlugs()));
