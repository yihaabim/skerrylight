// Take SKERRYLIGHT's screenshots from the game's own code: serve game/, open each shot in headless
// Chromium at 1280x800, wait for the game to say the frame is ready, and save a JPEG.
// Usage: node tools/shoot.mjs [outDir] [--only name] [--quality 86]
//   (needs Playwright installed where Node can resolve it; the game itself needs nothing)
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { join, extname, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = fileURLToPath(new URL('..', import.meta.url));
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');

const args = process.argv.slice(2);
const outDir = resolve(args.find((a) => !a.startsWith('--')) || join(here, 'screenshots'));
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;
const quality = args.includes('--quality') ? Number(args[args.indexOf('--quality') + 1]) : 86;
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8')).filter((s) => !only || s.name.startsWith(only));

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const root = join(here, 'game');
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let p = decodeURIComponent(url.pathname);
  if (p.endsWith('/')) p += 'index.html';
  const file = normalize(join(root, p));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  try {
    statSync(file);
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, r));
const port = server.address().port;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[page]', m.text()); });
page.on('pageerror', (e) => console.log('[pageerror]', e.message));
page.on('requestfailed', (r) => console.log('[requestfailed]', r.url()));
mkdirSync(outDir, { recursive: true });
for (const shot of shots) {
  const t0 = Date.now();
  await page.goto(`http://localhost:${port}/index.html${shot.query}`);
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 180000 });
  // the dossier takes a screenshot of at most 256 KiB: step the JPEG quality down until it fits
  let q = quality;
  let buf = await page.screenshot({ type: 'jpeg', quality: q, fullPage: false });
  while (buf.length > 250000 && q > 60) {
    q -= 2;
    buf = await page.screenshot({ type: 'jpeg', quality: q, fullPage: false });
  }
  writeFileSync(join(outDir, shot.name), buf);
  console.log(`${shot.name}  ${buf.length} bytes  q${q}  ${Date.now() - t0} ms`);
}
await browser.close();
server.close();
