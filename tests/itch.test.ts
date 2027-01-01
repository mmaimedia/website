import assert from 'node:assert/strict';
import { test } from 'node:test';
import { asset, demoPage, element, menuPage, relative, rootAddresses, slugs, wanted } from '../scripts/itch-lib.mjs';

const head = '<head><script>theme()</script><link rel="canonical" href="https://mmai.media/"><link rel="stylesheet" href="/_astro/a.css"><style>.brevo{}</style><style>.sib-form{}</style><script type="module" src="/_astro/h.js"></script></head>';
const demo =
  `<html>${head}<body><header><a href="/videos/">Videos</a></header><main><div class="experiment" data-experiment="smoke"><div class="demo"><h1>Stir</h1><img src="/_astro/t.webp" srcset="/_astro/s.webp 1w, /_astro/t.webp 2w"><a href="https://www.youtube.com/watch?v=x">Watch</a></div></div>` +
  '<nav class="wrap on"><a href="/">Back to the arcade</a> <a href="/play/world-map/">Next cabinet: World map</a></nav><section class="ask"><form action="x"></form></section></main><footer></footer></body></html>';

test('an element is cut out whole', () => {
  assert.equal(element('<p></p><div a><div>x</div></div><div></div>', '<div a'), '<div a><div>x</div></div>');
  assert.throws(() => element('<div a>', '<div a'), /never closed/);
  assert.throws(() => element('', '<div a'), /not in the built page/);
});

test('addresses work from a subfolder', () => {
  assert.equal(relative('<a href="/">a</a><a href="/play/smoke/">b</a>', '../../'), '<a href="../../index.html">a</a><a href="../../play/smoke/index.html">b</a>');
  assert.equal(relative('<a href="/privacy/">p</a>', ''), '<a target="_blank" rel="noopener" href="https://mmai.media/privacy/">p</a>');
  assert.equal(relative('<img srcset="/_astro/a.webp 1w, /_astro/b.webp 2w">', ''), '<img srcset="_astro/a.webp 1w, _astro/b.webp 2w">');
});

test('a demo page keeps the game and drops the site around it', () => {
  const page = demoPage(demo);
  assert.match(page, /<title>Stir \| MMAI Arcade<\/title>/);
  assert.match(page, /data-experiment="smoke"/);
  assert.match(page, /src="\.\.\/\.\.\/_astro\/h\.js"/);
  assert.match(page, /href="\.\.\/\.\.\/play\/world-map\/index\.html">Next cabinet: World map</);
  assert.match(page, /<a target="_blank" rel="noopener" href="https:\/\/www\.youtube/);
  assert.doesNotMatch(page, /<header>|<footer|<form|canonical|sib-form/);
  assert.deepEqual(rootAddresses(page), []);
});

test('the menu is the ring of cabinets, without links to pages it does not have', () => {
  const home =
    `<html>${head}<body><main><section class="lane play" id="play"><h1 class="neon"><a href="https://mmaimedia.itch.io/">PLAY<span>↗</span></a></h1><p><a href="#watch">go to the videos</a></p><a class="cab" href="/play/smoke/">s</a></section>` +
    '<section class="lane watch" id="watch"></section></main><footer><p>MMAI Media is independent. Not endorsed.</p></footer></body></html>';
  const menu = menuPage(home);
  assert.deepEqual(slugs(menu), ['smoke']);
  assert.match(menu, /<h1 class="neon">PLAY<\/h1>/);
  assert.match(menu, /Not endorsed/);
  assert.doesNotMatch(menu, /itch\.io|#watch|lane watch/);
});

test('scripts and styles ask beside themselves, and the newsletter loader is emptied', () => {
  assert.equal(asset('a.css', 'url(/_astro/f.woff2)'), 'url(./f.woff2)');
  assert.match(asset('p.js', 'p=function(c){return"/"+c}'), /new URL\(c\.replace\("_astro\/","\.\/"\),import\.meta\.url\)/);
  assert.equal(asset('h.js', 's("https://sibforms.com/x.js")'), '');
  assert.deepEqual(wanted('import"./a.js";["_astro/b.css"];url(./f.woff2)'), ['a.js', 'b.css', 'f.woff2']);
  assert.equal(rootAddresses('url(/_astro/x.png) "/images/y.svg"').length, 2);
});
