// The text work of scripts/itch.mjs: built site pages in, itch.io pages out. No files are touched here.

const SITE = 'https://mmai.media';

/** The first element that starts at `open` (the start of a tag), with everything inside it. */
export function element(html, open) {
  const start = html.indexOf(open);
  if (start < 0) throw new Error(`not in the built page: ${open}`);
  const name = /^<([a-z0-9]+)/i.exec(open)[1];
  const tags = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  tags.lastIndex = start;
  let depth = 0;
  for (let tag; (tag = tags.exec(html)); ) {
    depth += tag[1] ? -1 : 1;
    if (!depth) return html.slice(start, tags.lastIndex);
  }
  throw new Error(`never closed: ${open}`);
}

/**
 * Makes every address work from a subfolder on another domain. `up` leads from the page to the zip's root ('' or '../../').
 * Demos and the menu link to each other; any other page of the site, and every other link away, opens in a new tab.
 */
export function relative(html, up) {
  return html
    .replace(/<a\b[^>]*>/g, (a) => {
      const href = /\shref="([^"]*)"/.exec(a)?.[1];
      if (!href || href.startsWith('#')) return a;
      const play = /^\/play\/([^/"#?]+)\/$/.exec(href);
      if (play) return a.replace(`href="${href}"`, `href="${up}play/${play[1]}/index.html"`);
      if (href === '/') return a.replace('href="/"', `href="${up}index.html"`);
      let out = href.startsWith('/') ? a.replace(`href="${href}"`, `href="${SITE}${href}"`) : a;
      if (!/\starget=/.test(out)) out = out.replace(/^<a\b/, '<a target="_blank" rel="noopener"');
      return out;
    })
    .replace(/(["'(\s,])\/(_astro|images)\//g, `$1${up}$2/`);
}

/** A built JS or CSS file, which lives in _astro/ next to everything it asks for. */
export function asset(name, text) {
  // The newsletter form's loader is the only script that reaches other companies. Nothing here has that form.
  if (name.endsWith('.js') && /sibforms|recaptcha/.test(text)) return '';
  if (name.endsWith('.css')) return text.replace(/url\((["']?)\/_astro\//g, 'url($1./');
  // Vite's preload helper asks for "/_astro/x"; ask beside the script instead.
  return text.replace(/function\((\w+)\)\{return"\/"\+\1\}/g, 'function($1){return new URL($1.replace("_astro/","./"),import.meta.url).href}');
}

/** The files in _astro/ that a page, script or style asks for. */
export function wanted(text) {
  const names = new Set();
  for (const [, name] of text.matchAll(/(?:_astro\/|["'(]\.\/)([\w@.-]+\.(?:js|css|woff2?|webp|png|jpe?g|svg|avif))/g)) names.add(name);
  return [...names];
}

/** Addresses that would ask the domain's root, where itch has nothing of ours. */
export function rootAddresses(text) {
  return text.match(/(?:(?:href|src|srcset)=["']|url\(["']?|["'`])\/(?:_astro|images|videos|play)\/[^"'`)\s]*/g) ?? [];
}

/** The head of a built page without what only the live site needs. */
function head(html, title, up) {
  const styles = html.match(/<link rel="stylesheet"[^>]*>|<style>[\s\S]*?<\/style>/g) ?? [];
  const theme = /<script>[\s\S]*?<\/script>/.exec(html.slice(0, html.indexOf('</head>')))?.[0] ?? '';
  const scripts = html.match(/<script type="module"[^>]*><\/script>/g) ?? [];
  return relative(
    `<!DOCTYPE html><html lang="en" class="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>${theme}` +
      styles.filter((s) => !/sib-|brevo/i.test(s)).join('') +
      `<style>${OWN_CSS}</style>${scripts.join('')}</head>`,
    up,
  );
}

const OWN_CSS = `
.itch-bar { display: flex; align-items: center; gap: 10px; padding: 12px 16px; font: 700 18px/1.2 system-ui, sans-serif; }
.itch-foot { max-width: 70ch; margin: 0 auto; padding: 22px 16px 32px; font-size: 13px; text-align: center; opacity: 0.85; }
.itch-foot a { text-decoration: underline; }
.itch-nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px 28px; padding: 22px 16px 32px; }
.itch-nav a { text-decoration: underline; }
`;

/** One demo: the game as built, then the ways on. */
export function demoPage(html) {
  const title = /<h1>([\s\S]*?)<\/h1>/.exec(html)[1];
  const game = element(html, '<div class="experiment"');
  const next = /href="\/play\/([^/"]+)\/"[^>]*>\s*Next cabinet:\s*([^<]*)</.exec(html);
  const nav =
    '<nav class="itch-nav" aria-label="Arcade"><a href="/">Back to the arcade</a>' +
    (next ? `<a href="/play/${next[1]}/">Next cabinet: ${next[2].trim()}</a>` : '') +
    '</nav>';
  return head(html, `${title} | MMAI Arcade`, '../../') + relative(`<body><main id="main">${game}${nav}</main></body></html>`, '../../');
}

/** The menu: the home page's ring of cabinets, as built. */
export function menuPage(html) {
  // its heading links to itch.io, which is where the reader already is
  const lane = element(html, '<section class="lane play').replace(/(<h1[^>]*>)\s*<a\b[^>]*>\s*(PLAY)[\s\S]*?<\/a>\s*(<\/h1>)/, '$1$2$3')
    // the videos have no lane here
    .replace(/<a\b[^>]*href="#watch"[^>]*>/, '<a href="https://www.youtube.com/@MMAIMEDIA">');
  const note =/<p[^>]*>\s*(MMAI Media is independent\.[\s\S]*?)<\/p>/.exec(html)?.[1];
  if (!note) throw new Error('the independence note is not in the built footer');
  return (
    head(html, 'MMAI Arcade', '') +
    relative(
      `<body><div class="itch-bar"><img src="/images/logo.svg" alt="" width="34" height="36"><span>MMAI Arcade</span></div><main id="main">${lane}</main>` +
        `<footer class="itch-foot"><p>${note}</p><p><a href="https://www.youtube.com/@MMAIMEDIA">Videos on YouTube</a> &middot; <a href="${SITE}/">mmai.media</a></p></footer></body></html>`,
      '',
    )
  );
}

/** The demos on the menu, in ring order. */
export const slugs = (menu) => [...menu.matchAll(/href="play\/([^/"]+)\/index\.html"/g)].map((m) => m[1]);
