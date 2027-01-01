/**
 * Packs the site's demos into one itch.io HTML5 upload, "MMAI Arcade", with the page's cover, screenshots and text.
 *   npm run itch
 * Builds the site, rewrites the home page's ring of cabinets and the demo pages into build/itch/game/, zips them, then
 * unzips into a temp folder, serves that from a subfolder and plays through it in a headless, silent Chromium.
 * Fails on any page error, failed request or request to another host. Nothing is uploaded.
 */
import { execFileSync, spawn } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir, tmpdir } from 'node:os';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { asset, demoPage, menuPage, rootAddresses, slugs, wanted } from './itch-lib.mjs';

/** The size to give itch's embed. */
const EMBED = { width: 960, height: 720 };
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = join(ROOT, 'build/itch');
const [SITE, GAME, PAGE] = ['site', 'game', 'page'].map((d) => join(OUT, d));
const ZIP = join(OUT, 'mmai-arcade.zip');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(PAGE, { recursive: true });
execFileSync('npx', ['astro', 'build', '--outDir', SITE], { cwd: ROOT, env: { ...process.env, YOUTUBE_SKIP_FEED: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });

// --- the pages and what they ask for ---
const built = (path) => readFileSync(join(SITE, path), 'utf8');
const write = (path, data) => {
  mkdirSync(dirname(join(GAME, path)), { recursive: true });
  writeFileSync(join(GAME, path), data);
};
const menu = menuPage(built('index.html'));
const demos = slugs(menu);
const experiments = readdirSync(join(ROOT, 'src/experiments'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
const missing = experiments.filter((s) => !demos.includes(s));
if (missing.length || demos.length !== experiments.length) throw new Error(`the menu and src/experiments differ: ${missing.join(', ')}`);

const pages = [['index.html', menu], ...demos.map((s) => [`play/${s}/index.html`, demoPage(built(`play/${s}/index.html`))])];
const queue = [];
for (const [path, html] of pages) {
  write(path, html);
  queue.push(...wanted(html));
}
const done = new Set();
while (queue.length) {
  const name = queue.pop();
  if (done.has(name)) continue;
  done.add(name);
  const from = join(SITE, '_astro', name);
  // a name that only looks like a file, such as the globbed module paths in a script
  if (!existsSync(from)) continue;
  if (!/\.(js|css)$/.test(name)) {
    mkdirSync(join(GAME, '_astro'), { recursive: true });
    copyFileSync(from, join(GAME, '_astro', name));
    continue;
  }
  const text = asset(name, readFileSync(from, 'utf8'));
  write(`_astro/${name}`, text);
  queue.push(...wanted(text));
}
mkdirSync(join(GAME, 'images'), { recursive: true });
copyFileSync(join(SITE, 'images/logo.svg'), join(GAME, 'images/logo.svg'));

const files = readdirSync(GAME, { recursive: true }).filter((f) => statSync(join(GAME, f)).isFile());
for (const f of files.filter((f) => /\.(html|js|css)$/.test(f))) {
  const bad = rootAddresses(readFileSync(join(GAME, f), 'utf8'));
  if (bad.length) throw new Error(`${f} still asks the domain's root: ${bad.slice(0, 3).join(' ')}`);
}
execFileSync('python3', ['-I', '-c', 'import shutil,sys; shutil.make_archive(sys.argv[1][:-4], "zip", sys.argv[2])', ZIP, GAME]);

// --- play it as itch serves it: unzipped, in a subfolder, in a sandboxed frame ---
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff' };
const SUB = '/html/1234567/';
const temp = mkdtempSync(join(tmpdir(), 'itch-'));
const unzipped = join(temp, 'game');
execFileSync('python3', ['-I', '-c', 'import shutil,sys; shutil.unpack_archive(sys.argv[1], sys.argv[2], "zip")', ZIP, unzipped]);
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path === '/frame') {
    const sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-pointer-lock allow-orientation-lock allow-modals';
    return res.writeHead(200, { 'Content-Type': TYPES['.html'] }).end(`<!DOCTYPE html><body style="margin:0"><iframe sandbox="${sandbox}" src="${SUB}index.html" style="border:0;width:${EMBED.width}px;height:${EMBED.height}px"></iframe>`);
  }
  try {
    if (!path.startsWith(SUB)) throw new Error('outside the game');
    const body = readFileSync(join(unzipped, path.slice(SUB.length)));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const host = `127.0.0.1:${server.address().port}`;
const base = `http://${host}`;

function chrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = join(homedir(), '.cache/ms-playwright');
  const found = readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell-')).sort().at(-1);
  if (!found) throw new Error('No headless Chromium. Run: npx playwright install chromium-headless-shell, or set CHROME.');
  return join(cache, found, 'chrome-headless-shell-linux64/chrome-headless-shell');
}
const browser = spawn(chrome(), ['--remote-debugging-port=0', `--user-data-dir=${join(temp, 'profile')}`, '--mute-audio', '--hide-scrollbars', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', 'about:blank']);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const problems = new Set();
try {
  const wsUrl = await new Promise((resolve, reject) => {
    let log = '';
    browser.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) resolve(m[0]); });
    browser.once('exit', () => reject(new Error(log)));
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((r) => (ws.onopen = r));
  let n = 0;
  let at = '';
  const waiting = new Map();
  const asked = new Map();
  ws.onmessage = ({ data }) => {
    const { id, error, result, method, params: p } = JSON.parse(data);
    if (id) return waiting.get(id)({ error, result });
    const note = (text) => problems.add(`${at}: ${text}`);
    if (method === 'Runtime.exceptionThrown') note(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
    if (method === 'Log.entryAdded' && p.entry.level === 'error') note(`${p.entry.text} ${p.entry.url ?? ''}`);
    if (method === 'Network.requestWillBeSent') {
      asked.set(p.requestId, p.request.url);
      if (/^https?:/.test(p.request.url) && new URL(p.request.url).host !== host) note(`asked another host: ${p.request.url}`);
    }
    if (method === 'Network.responseReceived' && p.response.status >= 400) note(`${p.response.status} ${p.response.url}`);
    // leaving a page cancels what it was still loading
    if (method === 'Network.loadingFailed' && !p.canceled) note(`failed: ${asked.get(p.requestId)} ${p.errorText}`);
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++n;
    waiting.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const tab = (method, params) => send(method, params, sessionId);
  for (const d of ['Runtime', 'Log', 'Page', 'Network']) await tab(`${d}.enable`);
  const run = async (expression) => {
    const r = await tab('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) problems.add(`${at}: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    return r.result.value;
  };
  const size = (width, height, mobile = false) => tab('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  const open = async (path, wait = 1500) => {
    at = path;
    await tab('Page.navigate', { url: base + path });
    await sleep(wait);
  };
  const shoot = async (file) => {
    const { data } = await tab('Page.captureScreenshot', { format: 'png' });
    writeFileSync(file, Buffer.from(data, 'base64'));
  };
  const check = async (ok, text) => { if (!(await run(ok))) problems.add(`${at}: ${text}`); };

  // the menu and every demo, at the embed size and on a phone
  const heights = {};
  for (const [name, [w, h, mobile]] of Object.entries({ embed: [EMBED.width, EMBED.height], phone: [360, 640, true] })) {
    await size(w, h, mobile);
    for (const slug of ['', ...demos]) {
      await open(`${SUB}${slug ? `play/${slug}/` : ''}index.html`);
      await check(slug ? `!!document.querySelector('.demo h1')` : `document.querySelectorAll('a.cab').length === ${demos.length}`, 'the page is not whole');
      await check(`document.documentElement.scrollWidth <= ${w}`, `${name}: wider than the window`);
      await check(`[...document.images].every((i) => !i.complete || i.naturalWidth)`, `${name}: a broken picture`);
      if (name === 'embed') heights[slug || 'menu'] = await run(`document.documentElement.scrollHeight`);
      mkdirSync(join(OUT, 'check'), { recursive: true });
      await shoot(join(OUT, 'check', `${name}-${slug || 'menu'}.png`));
    }
  }

  // screenshots for the page
  await size(EMBED.width, EMBED.height);
  const shots = ['', 'retaliation', 'could-the-nes-run-sonic-the-hedgehog', 'smoke', 'world-map'].filter((s) => !s || demos.includes(s));
  for (const [i, slug] of shots.entries()) copyFileSync(join(OUT, 'check', `embed-${slug || 'menu'}.png`), join(PAGE, `screenshot-${i + 1}-${slug || 'menu'}.png`));

  // the cover: the menu itself, cut to the front cabinet and its neighbours
  await size(630, 500);
  await open(`${SUB}index.html`);
  await run(`(() => {
    for (const el of document.querySelectorAll('.itch-bar, .itch-foot, .nav, .side, .top p')) el.style.display = 'none';
    const h = document.querySelector('h1');
    h.textContent = 'MMAI ARCADE';
    h.style.cssText = 'width:100%;text-align:center;font-size:38px';
    const top = document.querySelector('.lane .top');
    top.style.padding = '30px 0 0';
    document.querySelector('.lane').style.minHeight = '500px';
    document.body.style.overflow = 'hidden';
    for (const el of document.querySelectorAll('.plaque')) el.style.visibility = 'hidden'; // cut off at this height
  })()`);
  await sleep(1200);
  await shoot(join(PAGE, 'cover.png'));

  // in itch's frame: choose the front cabinet, then move on to the next one
  await size(EMBED.width, EMBED.height);
  await open('/frame');
  const frame = `document.querySelector('iframe').contentDocument`;
  await run(`${frame}.querySelector('[data-slot="0"] a.cab').click()`);
  await sleep(6500);
  await check(`${frame}.location.pathname.startsWith('${SUB}play/') && !!${frame}.querySelector('.demo h1')`, 'choosing a cabinet did not open its game');
  await run(`${frame}.querySelector('.itch-nav a:last-child').click()`);
  await sleep(1500);
  await check(`!!${frame}.querySelector('.demo h1')`, 'the next cabinet did not open');
  await run(`${frame}.querySelector('.itch-nav a').click()`);
  await sleep(1500);
  await check(`!!${frame}.querySelector('a.cab')`, 'no way back to the menu');

  writeFileSync(join(PAGE, 'page.md'), readFileSync(join(ROOT, 'scripts/itch-page.md'), 'utf8').replace('{{size}}', `${EMBED.width} x ${EMBED.height}`));
  ws.close();
  console.log('page heights at the embed size:', Object.entries(heights).map(([k, v]) => `${k} ${v}`).join(', '));
} finally {
  const gone = new Promise((r) => browser.once('exit', r));
  browser.kill();
  await gone;
  server.close();
  rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
}
if (problems.size) {
  console.error([...problems].join('\n'));
  process.exit(1);
}
console.log(`${ZIP}: ${(statSync(ZIP).size / 1024 / 1024).toFixed(2)} MB, ${files.length} files, ${demos.length} demos, no errors. Page materials in ${PAGE}`);
