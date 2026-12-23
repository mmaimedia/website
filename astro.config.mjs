import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

// https://astro.build/config
export default defineConfig({
  site: 'https://mmai.media',
  output: 'static',
  integrations: [tailwind({ configFile: './tailwind.config.cjs' })],
  // Thumbnails are resized at build time and served from this site.
  image: { domains: ['i.ytimg.com'] },
  build: { format: 'directory' },
  // Old placeholder pages, and /arcade for anyone who types it. GitHub Pages has no server redirects, so these become small forwarding pages.
  redirects: {
    '/arcade': '/',
    '/games': '/',
    '/games/puzzle-quest': '/',
    '/podcasts': '/',
    '/podcasts/episode-1-ai-game-design': '/',
    '/blog': '/',
    '/blog/prisoners-dilemma': '/',
    '/premium': '/',
    '/newsletter': '/#join',
  },
});
