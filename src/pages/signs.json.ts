import type { APIRoute } from 'astro';
import { getTopics } from '../lib/allTopics';
import { signList } from '../lib/signs';

// Published at /signs.json. The video pipeline reads it to choose a cabinet sign that isn't used nearby.
export const GET: APIRoute = async () =>
  new Response(JSON.stringify({ updated: new Date().toISOString(), ...signList(await getTopics()) }, null, 2), {
    headers: { 'Content-Type': 'application/json' },
  });
