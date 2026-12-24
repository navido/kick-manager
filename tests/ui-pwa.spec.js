// The installable offline app. Build it first: python3 pwa/pwa.py (needs pillow and npm).
const fs = require('fs');
const http = require('http');
const path = require('path');
const { test, expect } = require('@playwright/test');

const DIST = path.join(__dirname, '..', 'pwa', 'dist');
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const file = name => fs.readFileSync(path.join(DIST, name));
const pngSize = buf => [buf.readUInt32BE(16), buf.readUInt32BE(20)];

test.skip(!fs.existsSync(DIST), 'pwa/dist does not exist: run "python3 pwa/pwa.py" first');

test('UI-60 the app folder has a manifest, icons, a service worker and no external references', async () => {
  const manifest = JSON.parse(file('manifest.webmanifest'));
  expect(manifest).toMatchObject({ name: 'Kick Manager', start_url: './', scope: './', display: 'fullscreen' });
  expect(manifest.icons.map(i => i.sizes)).toEqual(['192x192', '512x512']);
  for (const n of [180, 192, 512]) expect(pngSize(file(`icon-${n}.png`))).toEqual([n, n]);

  const html = file('index.html').toString();
  expect(html).toContain('<link rel="manifest" href="manifest.webmanifest">');
  expect(html).toContain("serviceWorker.register('sw.js')");
  // Nothing may be loaded from another server: no URL in a tag, a CSS url() or an import.
  expect(html.match(/(?:src|href)\s*=\s*["'](?:https?:)?\/\/[^"']+/g)).toBeNull();
  expect(html.match(/url\(\s*["']?(?:https?:)?\/\/[^)]+/g)).toBeNull();
  expect(html.match(/@import[^;]+/g)).toBeNull();

  const sw = file('sw.js').toString();
  for (const name of ['index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']) expect(sw).toContain(`"${name}"`);
});

test('UI-61 the app loads from localhost and reloads with the server switched off', async ({ page }) => {
  const server = http.createServer((req, res) => {
    const name = req.url.split('?')[0].slice(1) || 'index.html';
    if (!fs.existsSync(path.join(DIST, name))) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(name)] || 'application/octet-stream' }).end(file(name));
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const origin = `http://127.0.0.1:${server.address().port}/`;
  const errors = [], outside = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (!r.url().startsWith(origin) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  // The start wizard is up once the game code and the inlined three.js have run.
  const started = () => expect(page.locator('#wiz.on h2')).toBeVisible({ timeout: 60_000 });
  try {
    await page.goto(origin);
    await started();
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 60_000 });
    server.closeAllConnections();
    await new Promise(r => server.close(r));
    await page.reload();
    await started();
    expect(await page.evaluate(() => typeof THREE.WebGLRenderer)).toBe('function');
  } finally {
    if (server.listening) server.close();
  }
  expect(errors).toEqual([]);
  expect(outside).toEqual([]);
});
