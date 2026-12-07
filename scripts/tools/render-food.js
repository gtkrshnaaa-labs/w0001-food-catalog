const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const PORT = 4321;
const SIZE = 1024;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

function createServer() {
  return http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const filePath = path.resolve(ROOT, `.${pathname}`);
    if (!filePath.startsWith(ROOT)) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }

    fs.readFile(filePath, (error, contents) => {
      if (error) {
        response.writeHead(404);
        response.end('Not found');
        return;
      }
      response.writeHead(200, {
        'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      response.end(contents);
    });
  });
}

(async () => {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(PORT, '127.0.0.1', resolve);
  });

  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
  const errors = [];

  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto(`http://127.0.0.1:${PORT}/scripts/tools/food-renderer/index.html`, {
    waitUntil: 'load',
  });
  await page.waitForFunction(() => window.__foodRendererReady === true, null, { timeout: 30000 });

  const ids = await page.evaluate(() => window.__foodRendererIds);
  const images = await page.evaluate(async ([dishIds, size]) => {
    const result = {};
    for (const id of dishIds) {
      result[id] = await window.renderFoodDish(id, size);
    }
    return result;
  }, [ids, SIZE]);

  const outputDir = path.join(ROOT, 'assets/images/food');
  await fsp.mkdir(outputDir, { recursive: true });

  for (const [id, dataUrl] of Object.entries(images)) {
    const buffer = Buffer.from(dataUrl.split(',')[1], 'base64');
    const target = path.join(outputDir, `${id}.png`);
    await fsp.writeFile(target, buffer);
    console.log(`${id}.png ${(buffer.length / 1024).toFixed(0)}KB ${SIZE}x${SIZE}`);
  }

  if (errors.length > 0) {
    throw new Error(`Renderer errors:\n${errors.join('\n')}`);
  }

  await browser.close();
  await new Promise((resolve) => server.close(resolve));
})().catch(async (error) => {
  console.error(error);
  process.exit(1);
});
