#!/usr/bin/env node
'use strict';

const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const OUTPUT_DIR = path.join(ROOT, 'docs/review');
const EVIDENCE_DIR = path.join(
  ROOT,
  'tests/verifications/tasks/task-001-joyful-food-catalog/screenshots'
);
const WIDE_PATH = path.join(OUTPUT_DIR, 'crumb-and-co-thumbnail-16x9.jpg');
const SQUARE_PATH = path.join(OUTPUT_DIR, 'crumb-and-co-thumbnail-1x1.jpg');

const UI_SHOTS = {
  home: '03-home-hero-desktop.jpg',
  menu: '09-menu-search-focused.jpg',
  product: '20-product-brioche-desktop.jpg',
  journal: '29-journal-index-desktop.jpg',
};

const COOKIE_ICON = `
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5"></circle>
    <circle cx="9.2" cy="9.8" r="1" fill="currentColor" stroke="none"></circle>
    <circle cx="15" cy="9.8" r="1" fill="currentColor" stroke="none"></circle>
    <circle cx="15.6" cy="14.8" r="0.9" fill="currentColor" stroke="none"></circle>
    <path d="M8.7 13.6c.8 1.4 2 2.1 3.3 2.1s2.5-.7 3.3-2.1"></path>
  </svg>`;

const PLAY_ICON = `
  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M4 2.4v11.2c0 .5.6.8 1 .5l8.4-5.6a.6.6 0 0 0 0-1L5 2c-.4-.3-1 0-1 .4Z"></path>
  </svg>`;

function baseCss() {
  return `
    * { box-sizing: border-box; }
    html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; }
    body {
      background: #fff8ec;
      color: #2c1b12;
      font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    .thumb {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background:
        radial-gradient(ellipse 48% 52% at 90% -2%, rgba(255, 214, 107, 0.74), transparent 66%),
        radial-gradient(ellipse 42% 40% at 0% 102%, rgba(253, 232, 238, 0.82), transparent 70%),
        linear-gradient(135deg, #fff8ec 0%, #fff3d9 58%, #fff8ec 100%);
    }
    .thumb::before {
      content: '';
      position: absolute;
      inset: 0;
      background-image: radial-gradient(rgba(44, 27, 18, 0.1) 0.8px, transparent 0.8px);
      background-size: 18px 18px;
      opacity: 0.26;
      pointer-events: none;
    }
    .top { position: relative; z-index: 6; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
    .brand { display: flex; align-items: center; gap: 14px; }
    .brand__mark { display: grid; place-items: center; width: 58px; height: 58px; border-radius: 18px; background: #ffd66b; color: #bc3b18; border: 1px solid rgba(44, 27, 18, 0.1); box-shadow: 0 10px 22px -16px rgba(44, 27, 18, 0.5); transform: rotate(-3deg); }
    .brand__name { display: block; font-family: 'Fraunces', Georgia, serif; font-size: 29px; font-weight: 700; line-height: 1; letter-spacing: -0.035em; }
    .brand__tag { display: block; margin-top: 5px; font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #74604f; }
    .badge { display: inline-flex; align-items: center; gap: 10px; padding: 11px 17px; border: 1px solid rgba(44, 27, 18, 0.16); border-radius: 999px; background: rgba(255, 255, 255, 0.72); font-size: 11px; font-weight: 700; letter-spacing: 0.13em; text-transform: uppercase; color: #5d4436; }
    .badge span { width: 8px; height: 8px; border-radius: 50%; background: #bc3b18; }
    .eyebrow { display: inline-flex; align-items: center; gap: 12px; margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: #bc3b18; }
    .eyebrow::before { content: ''; width: 36px; height: 2px; background: #bc3b18; }
    .headline { margin: 0; font-family: 'Fraunces', Georgia, 'Times New Roman', serif; font-weight: 700; letter-spacing: -0.055em; }
    .headline em { font-style: normal; display: inline-block; padding: 0 10px 5px; background: #ffd66b; transform: rotate(-1deg); }
    .sub { margin: 0; color: #5d4436; }
    .chips { display: flex; flex-wrap: wrap; gap: 9px; }
    .chips span { padding: 8px 12px; border: 1px solid rgba(44, 27, 18, 0.14); border-radius: 999px; background: rgba(255, 255, 255, 0.64); font-size: 11px; font-weight: 700; color: #5d4436; }
    .tour-pill { display: inline-flex; align-items: center; gap: 10px; width: fit-content; padding: 11px 16px; border-radius: 999px; background: #2c1b12; color: #fff8ec; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; box-shadow: 0 12px 24px -18px rgba(44, 27, 18, 0.7); }
    .tour-pill b { display: inline-flex; align-items: center; justify-content: center; width: 25px; height: 25px; border-radius: 50%; background: #ffd66b; color: #2c1b12; }
    .tour-pill small { margin-left: 4px; font-size: 10px; font-weight: 600; letter-spacing: 0.12em; color: rgba(255, 248, 236, 0.62); }
    .stage { position: relative; z-index: 2; }
    .sun { position: absolute; border-radius: 50%; background: radial-gradient(circle, #ffe29a 0%, rgba(255, 226, 154, 0.54) 46%, transparent 72%); }
    .browser { position: absolute; overflow: hidden; border: 1px solid rgba(44, 27, 18, 0.14); border-radius: 20px; background: #fff; box-shadow: 0 34px 60px -30px rgba(44, 27, 18, 0.55); }
    .browser__bar { display: flex; align-items: center; gap: 7px; height: 36px; padding: 0 12px; background: #24150e; }
    .browser__bar i { width: 7px; height: 7px; border-radius: 50%; background: rgba(255, 248, 236, 0.32); }
    .browser__bar i:first-child { background: #ff8a6a; }
    .browser__bar i:nth-child(2) { background: #ffd66b; }
    .browser__bar i:nth-child(3) { background: #9cc69b; }
    .browser__url { flex: 1; min-width: 0; margin-left: 6px; padding: 4px 10px; border-radius: 999px; background: rgba(255, 248, 236, 0.1); font-size: 9px; font-weight: 600; letter-spacing: 0.04em; color: rgba(255, 248, 236, 0.72); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .browser__screen { position: absolute; top: 36px; left: 0; right: 0; bottom: 0; overflow: hidden; background: #fff8ec; }
    .browser__screen img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top center; }
    .foot { position: relative; z-index: 6; display: flex; align-items: center; justify-content: space-between; gap: 24px; border-top: 1px solid rgba(44, 27, 18, 0.14); padding-top: 14px; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #74604f; }
    .creator { display: inline-flex; align-items: center; gap: 9px; padding: 6px 10px; border: 1px solid rgba(44, 27, 18, 0.16); border-radius: 999px; background: rgba(255, 248, 236, 0.86); color: #5d4436; letter-spacing: 0.14em; }
    .creator::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #ffd66b; box-shadow: 0 0 0 3px rgba(255, 214, 107, 0.3); }
  `;
}

function shell(body, css) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Crumb &amp; Co. thumbnail</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,600;9..40,700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap" rel="stylesheet" />
  <style>${baseCss()}${css}</style>
</head>
<body>${body}</body>
</html>`;
}

function browserCard(className, image, url, alt) {
  return `<div class="browser browser--${className}">
    <div class="browser__bar"><i></i><i></i><i></i><span class="browser__url">${url}</span></div>
    <div class="browser__screen"><img src="${image}" alt="${alt}" /></div>
  </div>`;
}

function copyBlock() {
  return `<p class="eyebrow">Full site tour</p>
    <h1 class="headline">Good food.<br /><em>Sunny mood.</em></h1>
    <p class="sub">Seventeen pages of menu, dish details, journal notes, and kitchen stories. See the whole site before you order.</p>
    <div class="chips"><span>8 dishes</span><span>4 journal notes</span><span>17 pages</span></div>
    <div class="tour-pill"><b>${PLAY_ICON}</b>Watch the full tour <small>10:10</small></div>`;
}

function buildWide(images) {
  const css = `
    .thumb--wide { padding: 52px 68px 34px; display: grid; grid-template-columns: 0.42fr 0.58fr; grid-template-rows: auto 1fr auto; grid-template-areas: 'top top' 'copy stage' 'foot foot'; gap: 0 28px; }
    .thumb--wide .top { grid-area: top; }
    .thumb--wide .copy { grid-area: copy; align-self: start; padding-top: 94px; max-width: 700px; }
    .thumb--wide .headline { margin-top: 24px; font-size: 100px; line-height: 0.9; }
    .thumb--wide .sub { max-width: 600px; margin-top: 24px; font-size: 21px; line-height: 1.44; }
    .thumb--wide .chips { margin-top: 22px; }
    .thumb--wide .tour-pill { margin-top: 26px; }
    .thumb--wide .stage { grid-area: stage; min-height: 0; }
    .thumb--wide .sun { width: 800px; height: 800px; top: 46%; left: 56%; transform: translate(-50%, -50%); }
    .thumb--wide .browser--home { width: 1000px; height: 590px; top: 22px; right: 0; transform: rotate(-1.4deg); z-index: 3; }
    .thumb--wide .browser--menu { width: 500px; height: 312px; left: 0; bottom: 8px; transform: rotate(-4deg); z-index: 4; }
    .thumb--wide .browser--product { width: 430px; height: 280px; right: 24px; bottom: -10px; transform: rotate(3deg); z-index: 2; }
    .thumb--wide .foot { grid-area: foot; }
  `;
  const body = `<main class="thumb thumb--wide">
    <header class="top">
      <div class="brand"><span class="brand__mark">${COOKIE_ICON}</span><span><span class="brand__name">Crumb &amp; Co.</span><span class="brand__tag">Bakery &amp; kitchen journal</span></span></div>
      <div class="badge"><span></span>Full site tour / 17 pages</div>
    </header>
    <section class="copy">${copyBlock()}</section>
    <section class="stage" aria-label="Website interface previews">
      <span class="sun"></span>
      ${browserCard('product', images.product, 'crumbandco.kitchen/pages/products', 'Product detail page interface')}
      ${browserCard('menu', images.menu, 'crumbandco.kitchen/pages/menu', 'Menu page interface')}
      ${browserCard('home', images.home, 'crumbandco.kitchen', 'Home page interface')}
    </section>
    <footer class="foot"><span class="creator">gtkrshnaaa</span><span>Crumb &amp; Co. Kitchen / a menu built in code</span></footer>
  </main>`;
  return shell(body, css);
}

function buildSquare(images) {
  const css = `
    .thumb--square { padding: 40px 46px 30px; display: flex; flex-direction: column; }
    .thumb--square .brand__mark { width: 50px; height: 50px; border-radius: 15px; }
    .thumb--square .brand__name { font-size: 25px; }
    .thumb--square .badge { padding: 10px 14px; font-size: 10px; }
    .thumb--square .copy { margin-top: 28px; max-width: 760px; }
    .thumb--square .headline { margin-top: 17px; font-size: 72px; line-height: 0.9; }
    .thumb--square .sub { max-width: 690px; margin-top: 16px; font-size: 16px; line-height: 1.4; }
    .thumb--square .chips { margin-top: 15px; gap: 7px; }
    .thumb--square .chips span { padding: 6px 9px; font-size: 10px; }
    .thumb--square .tour-pill { display: none; }
    .thumb--square .stage { position: relative; flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 16px; min-height: 0; margin-top: 20px; }
    .thumb--square .sun { width: 520px; height: 520px; left: 54%; top: 48%; transform: translate(-50%, -50%); }
    .thumb--square .browser { position: relative; width: auto; height: 100%; transform: none; border-radius: 16px; }
    .thumb--square .browser__bar { height: 26px; padding: 0 9px; gap: 5px; }
    .thumb--square .browser__bar i { width: 5px; height: 5px; }
    .thumb--square .browser__url { font-size: 7px; padding: 3px 8px; }
    .thumb--square .browser__screen { top: 26px; }
    .thumb--square .foot { margin-top: 12px; padding-top: 11px; font-size: 10px; }
  `;
  const body = `<main class="thumb thumb--square">
    <header class="top">
      <div class="brand"><span class="brand__mark">${COOKIE_ICON}</span><span><span class="brand__name">Crumb &amp; Co.</span><span class="brand__tag">Bakery &amp; kitchen journal</span></span></div>
      <div class="badge"><span></span>17 pages</div>
    </header>
    <section class="copy">${copyBlock()}</section>
    <section class="stage" aria-label="Website interface previews">
      <span class="sun"></span>
      ${browserCard('home', images.home, 'crumbandco.kitchen', 'Home page interface')}
      ${browserCard('menu', images.menu, 'crumbandco.kitchen/menu', 'Menu page interface')}
      ${browserCard('product', images.product, 'crumbandco.kitchen/product', 'Product detail page interface')}
      ${browserCard('journal', images.journal, 'crumbandco.kitchen/journal', 'Journal index interface')}
    </section>
    <footer class="foot"><span class="creator">gtkrshnaaa</span><span>Crumb &amp; Co.</span></footer>
  </main>`;
  return shell(body, css);
}

async function capture(browser, html, width, height, outputPath) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() =>
    Promise.all(Array.from(document.images).map((image) => image.decode().catch(() => undefined)))
  );
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  );
  await page.screenshot({ path: outputPath, type: 'jpeg', quality: 92 });
  await page.close();
}

(async () => {
  const images = {};
  for (const [key, fileName] of Object.entries(UI_SHOTS)) {
    const buffer = await fs.readFile(path.join(EVIDENCE_DIR, fileName));
    images[key] = `data:image/jpeg;base64,${buffer.toString('base64')}`;
  }

  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const browser = await chromium.launch();
  try {
    await capture(browser, buildWide(images), 1920, 1080, WIDE_PATH);
    await capture(browser, buildSquare(images), 1080, 1080, SQUARE_PATH);
  } finally {
    await browser.close();
  }

  const wide = await fs.stat(WIDE_PATH);
  const square = await fs.stat(SQUARE_PATH);
  console.log(`[OK] 16:9 thumbnail: ${WIDE_PATH} (${(wide.size / 1024).toFixed(0)} KB)`);
  console.log(`[OK] 1:1 thumbnail: ${SQUARE_PATH} (${(square.size / 1024).toFixed(0)} KB)`);
})().catch((error) => {
  console.error('[x]', error);
  process.exit(1);
});
