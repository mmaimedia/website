import { defineMiddleware } from 'astro:middleware';
import { openOutside } from './lib/external.ts';

/** Runs on every page as it is built. */
export const onRequest = defineMiddleware(async (context, next) => {
  const page = await next();
  if (!page.headers.get('content-type')?.includes('text/html')) return page;
  return new Response(openOutside(await page.text(), context.site!.host), page);
});
