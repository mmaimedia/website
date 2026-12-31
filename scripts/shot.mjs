/**
 * Headless, silent screenshots of the built site, desktop, phone and phone on its side, plus the page's errors and any sideways overflow.
 *   npm run build && npm run shot -- /play/smoke/ /tmp/shots ["js to run first"]
 * THEME=light shoots light mode. FRAMES=300,900 also shoots that many ms after the JS, for things that move.
 * Uses the Chromium that Playwright or CHROME points to. The JS may await; its result is printed.
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { extname, join, normalize } from 'node:path';

const [page = '/', out = join(tmpdir(), 'mmai-shots'), js] = process.argv.slice(2);
const SIZES = { desktop: [1440, 900], phone: [360, 780], landscape: [844, 390] };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function chrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const cache = join(homedir(), '.cache/ms-playwright');
  const found = readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell-')).sort().at(-1);
  if (!found) throw new Error('No headless Chromium. Run: npx playwright install chromium-headless-shell, or set CHROME.');
  return join(cache, found, 'chrome-headless-shell-linux64/chrome-headless-shell');
}

const dist = new URL('../dist/', import.meta.url).pathname;
const server = createServer((req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.endsWith('/')) path += 'index.html';
  try {
    const body = readFileSync(join(dist, path));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const base = `http://127.0.0.1:${server.address().port}`;

const profile = mkdtempSync(join(tmpdir(), 'shot-'));
const browser = spawn(chrome(), ['--remote-debugging-port=0', `--user-data-dir=${profile}`, '--mute-audio', '--hide-scrollbars', 'about:blank']);
const wsUrl = await new Promise((resolve, reject) => {
  let log = '';
  browser.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) resolve(m[0]); });
  browser.once('exit', () => reject(new Error(log)));
});
const ws = new WebSocket(wsUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0;
const waiting = new Map();
const problems = new Set();
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) return waiting.get(m.id)(m);
  if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; problems.add(`${d.exception?.description ?? d.text} (${d.url ?? 'unknown page'})`); }
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') problems.add(`${m.params.entry.text} ${m.params.entry.url ?? ''}`);
};
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const id = ++n;
  waiting.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

try {
  mkdirSync(out, { recursive: true });
  for (const [name, [width, height]] of Object.entries(SIZES)) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const tab = (method, params) => send(method, params, sessionId);
    const run = async (expression) => {
      const r = await tab('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) problems.add(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    await tab('Runtime.enable');
    await tab('Log.enable');
    await tab('Page.enable');
    const phone = name !== 'desktop';
    await tab('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
    if (phone) await tab('Emulation.setTouchEmulationEnabled', { enabled: true });
    if (process.env.THEME) await tab('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('theme', '${process.env.THEME}')` });
    await tab('Page.navigate', { url: base + page });
    await sleep(2500);
    if (js) console.log(`${name} js:`, await run(`(async () => { ${js} })()`));
    const began = Date.now();
    for (const at of process.env.FRAMES?.split(',').map(Number) ?? []) {
      await sleep(Math.max(0, began + at - Date.now()));
      // a frame asked for just as the page changes may never come
      const { data } = await Promise.race([tab('Page.captureScreenshot', { format: 'jpeg' }), sleep(2000).then(() => ({}))]);
      if (data) writeFileSync(join(out, `${name}-at-${String(at).padStart(5, '0')}.jpg`), Buffer.from(data, 'base64'));
    }
    const over = await run('document.documentElement.scrollWidth - innerWidth');
    if (over > 0) problems.add(`${name}: page is ${over}px wider than the screen`);
    const full = await run('document.documentElement.scrollHeight');
    const slug = page.replace(/^\/|\/$/g, '').replace(/\W+/g, '-') || 'home';
    for (const [kind, clip] of [['', undefined], ['-full', { x: 0, y: 0, width, height: full, scale: 1 }]]) {
      if (kind) { await tab('Emulation.setDeviceMetricsOverride', { width, height: full, deviceScaleFactor: 1, mobile: phone }); await sleep(900); }
      const { data } = await tab('Page.captureScreenshot', { format: 'png', clip });
      const file = join(out, `${slug}-${name}${kind}.png`);
      writeFileSync(file, Buffer.from(data, 'base64'));
      console.log(file);
    }
    await send('Target.closeTarget', { targetId });
  }
} finally {
  const gone = new Promise((r) => browser.once('exit', r));
  browser.kill();
  await gone;
  server.close();
  rmSync(profile, { recursive: true, force: true });
}
console.log(problems.size ? `PROBLEMS\n${[...problems].join('\n')}` : 'No page errors.');
process.exit(problems.size ? 1 : 0);
