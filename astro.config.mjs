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
  // Old placeholder pages. GitHub Pages has no server redirects, so these become small forwarding pages.
  redirects: {
    '/games': '/arcade/',
    '/games/puzzle-quest': '/arcade/',
    '/podcasts': '/',
    '/podcasts/episode-1-ai-game-design': '/',
    '/blog': '/',
    '/blog/prisoners-dilemma': '/',
    '/premium': '/',
    '/newsletter': '/#join',
  },
});
