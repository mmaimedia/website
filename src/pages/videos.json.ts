import type { APIRoute } from 'astro';
import { getVideosWithSlugs } from '../lib/allTopics';

// Published at /videos.json. The next build reads it back so videos that
// have aged out of YouTube's 15-item feed stay on the site.
export const GET: APIRoute = async () => {
  const videos = await getVideosWithSlugs();
  return new Response(JSON.stringify({ updated: new Date().toISOString(), videos }, null, 2), {
    headers: { 'Content-Type': 'application/json' },
  });
};
