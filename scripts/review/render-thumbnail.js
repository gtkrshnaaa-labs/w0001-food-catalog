#!/usr/bin/env node
'use strict';

const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');
const OUTPUT_DIR = path.join(ROOT, 'docs/review');
const WIDE_PATH = path.join(OUTPUT_DIR, 'crumb-and-co-thumbnail-16x9.jpg');
const SQUARE_PATH = path.join(OUTPUT_DIR, 'crumb-and-co-thumbnail-1x1.jpg');

const DISHES = ['brioche-berry-pancakes', 'truffle-mushroom-ramen', 'strawberry-mochi-donut'];

const COOKIE_ICON = `
  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5"></circle>
    <circle cx="9.2" cy="9.8" r="1" fill="currentColor" stroke="none"></circle>
    <circle cx="15" cy="9.8" r="1" fill="currentColor" stroke="none"></circle>
    <circle cx="15.6" cy="14.8" r="0.9" fill="currentColor" stroke="none"></circle>
    <path d="M8.7 13.6c.8 1.4 2 2.1 3.3 2.1s2.5-.7 3.3-2.1"></path>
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
        radial-gradient(ellipse 48% 50% at 88% 0%, rgba(255, 214, 107, 0.72), transparent 65%),
        radial-gradient(ellipse 42% 38% at 2% 100%, rgba(253, 232, 238, 0.8), transparent 68%),
        linear-gradient(135deg, #fff8ec 0%, #fff3d9 58%, #fff8ec 100%);
    }
    .thumb::before {
      content: '';
      position: absolute;
      inset: 0;
      background-image: radial-gradient(rgba(44, 27, 18, 0.1) 0.8px, transparent 0.8px);
      background-size: 18px 18px;
      opacity: 0.28;
      pointer-events: none;
    }
    .top { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
    .brand { display: flex; align-items: center; gap: 14px; }
    .brand__mark { display: grid; place-items: center; width: 58px; height: 58px; border-radius: 18px; background: #ffd66b; color: #bc3b18; border: 1px solid rgba(44, 27, 18, 0.1); box-shadow: 0 10px 22px -16px rgba(44, 27, 18, 0.5); transform: rotate(-3deg); }
    .brand__name { display: block; font-family: 'Fraunces', Georgia, serif; font-size: 29px; font-weight: 700; line-height: 1; letter-spacing: -0.035em; }
    .brand__tag { display: block; margin-top: 5px; font-size: 10px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #74604f; }
    .badge { display: inline-flex; align-items: center; gap: 10px; padding: 12px 18px; border: 1px solid rgba(44, 27, 18, 0.16); border-radius: 999px; background: rgba(255, 255, 255, 0.68); font-size: 12px; font-weight: 700; letter-spacing: 0.13em; text-transform: uppercase; color: #5d4436; }
    .badge span { width: 9px; height: 9px; border-radius: 50%; background: #bc3b18; }
    .eyebrow { display: inline-flex; align-items: center; gap: 12px; margin: 0; font-size: 13px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: #bc3b18; }
    .eyebrow::before { content: ''; width: 38px; height: 2px; background: #bc3b18; }
    .headline { margin: 0; font-family: 'Fraunces', Georgia, 'Times New Roman', serif; font-weight: 700; letter-spacing: -0.055em; }
    .headline em { font-style: normal; display: inline-block; padding: 0 10px 5px; background: #ffd66b; transform: rotate(-1deg); }
    .sub { margin: 0; color: #5d4436; }
    .chips { display: flex; flex-wrap: wrap; gap: 10px; }
    .chips span { padding: 9px 14px; border: 1px solid rgba(44, 27, 18, 0.14); border-radius: 999px; background: rgba(255, 255, 255, 0.62); font-size: 13px; font-weight: 700; color: #5d4436; }
    .stage { position: relative; z-index: 2; }
    .sun { position: absolute; border-radius: 50%; background: radial-gradient(circle, #ffe29a 0%, rgba(255, 226, 154, 0.54) 46%, transparent 72%); }
    .dish-card { position: absolute; padding: 12px; border: 1px solid rgba(44, 27, 18, 0.12); border-radius: 28px; background: rgba(255, 255, 255, 0.94); box-shadow: 0 36px 64px -30px rgba(44, 27, 18, 0.5); }
    .dish-card img { display: block; width: 100%; height: auto; border-radius: 19px; background: radial-gradient(circle at 50% 42%, #ffffff 0%, #fff1d6 76%); }
    .dish-card--pancake { width: 500px; left: 68px; bottom: 34px; transform: rotate(-3deg); }
    .dish-card--ramen { width: 296px; top: 4px; right: 18px; transform: rotate(4deg); }
    .dish-card--donut { width: 274px; right: 4px; bottom: 12px; transform: rotate(-5deg); }
    .stamp { position: absolute; z-index: 5; left: 38px; top: 34px; display: flex; align-items: center; gap: 9px; padding: 8px 11px; border-radius: 999px; background: #ffffff; border: 1px solid rgba(44, 27, 18, 0.12); font-size: 11px; font-weight: 700; color: #5d4436; box-shadow: 0 8px 18px -14px rgba(44, 27, 18, 0.5); }
    .stamp b { width: 7px; height: 7px; border-radius: 50%; background: #bc3b18; }
    .foot { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 24px; border-top: 1px solid rgba(44, 27, 18, 0.14); padding-top: 16px; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #74604f; }
    .creator { display: inline-flex; align-items: center; gap: 9px; padding: 7px 11px; border: 1px solid rgba(44, 27, 18, 0.16); border-radius: 999px; background: rgba(255, 248, 236, 0.82); color: #5d4436; letter-spacing: 0.14em; }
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

function dishCard(className, image, alt) {
  return `<div class="dish-card dish-card--${className}"><img src="${image}" alt="${alt}" /></div>`;
}

function buildWide(images) {
  const css = `
    .thumb--wide { padding: 55px 76px 42px; display: grid; grid-template-columns: 1.03fr 0.97fr; grid-template-rows: auto 1fr auto; grid-template-areas: 'top top' 'copy stage' 'foot foot'; gap: 0 36px; }
    .thumb--wide .top { grid-area: top; }
    .thumb--wide .copy { grid-area: copy; align-self: start; max-width: 840px; padding: 86px 0 26px; }
    .thumb--wide .stage { grid-area: stage; height: 100%; }
    .thumb--wide .foot { grid-area: foot; }
    .thumb--wide .headline { margin-top: 26px; font-size: 138px; line-height: 0.88; }
    .thumb--wide .sub { max-width: 700px; margin-top: 30px; font-size: 25px; line-height: 1.45; }
    .thumb--wide .chips { margin-top: 30px; }
    .thumb--wide .stage { min-height: 0; margin-top: 0; }
    .thumb--wide .sun { width: 760px; height: 760px; top: 50%; left: 50%; transform: translate(-50%, -48%); }
    .thumb--wide .stamp { display: none; }
    .thumb--wide .foot { grid-column: 1 / -1; }
  `;
  const body = `<main class="thumb thumb--wide">
    <header class="top">
      <div class="brand"><span class="brand__mark">${COOKIE_ICON}</span><span><span class="brand__name">Crumb &amp; Co.</span><span class="brand__tag">Bakery &amp; kitchen journal</span></span></div>
      <div class="badge"><span></span>Full site tour / 17 pages</div>
    </header>
    <section class="copy">
      <p class="eyebrow">A menu built in code</p>
      <h1 class="headline">Good food.<br /><em>Sunny mood.</em></h1>
      <p class="sub">Eight rendered plates, four journal notes, and one small kitchen with strong opinions. Walk through every page of Crumb &amp; Co.</p>
      <div class="chips"><span>8 dishes</span><span>4 journal notes</span><span>3D renders</span><span>Static by design</span></div>
    </section>
    <section class="stage" aria-label="Featured dish renders">
      <span class="sun"></span>
      <span class="stamp"><b></b>Made for the counter</span>
      ${dishCard('ramen', images.ramen, 'Truffle mushroom ramen render')}
      ${dishCard('donut', images.donut, 'Strawberry mochi donut render')}
      ${dishCard('pancake', images.pancake, 'Brioche berry pancakes render')}
    </section>
    <footer class="foot"><span class="creator">gtkrshnaaa</span><span>Crumb &amp; Co. Kitchen / a menu built in code</span></footer>
  </main>`;
  return shell(body, css);
}

function buildSquare(images) {
  const css = `
    .thumb--square { padding: 42px 48px 34px; display: flex; flex-direction: column; }
    .thumb--square .brand__mark { width: 50px; height: 50px; border-radius: 15px; }
    .thumb--square .brand__name { font-size: 25px; }
    .thumb--square .badge { padding: 10px 14px; font-size: 10px; }
    .thumb--square .copy { margin-top: 34px; }
    .thumb--square .headline { margin-top: 18px; font-size: 79px; line-height: 0.9; }
    .thumb--square .sub { max-width: 760px; margin-top: 18px; font-size: 18px; line-height: 1.42; }
    .thumb--square .chips { margin-top: 18px; gap: 7px; }
    .thumb--square .chips span { padding: 6px 10px; font-size: 11px; }
    .thumb--square .stage { position: relative; min-height: 400px; margin-top: auto; }
    .thumb--square .sun { width: 500px; height: 500px; left: 50%; top: 50%; transform: translate(-50%, -50%); }
    .thumb--square .dish-card { padding: 0; border: 0; border-radius: 0; background: transparent; box-shadow: none; overflow: visible; }
    .thumb--square .dish-card img { width: 100%; height: 100%; object-fit: contain; border-radius: 0; background: transparent; filter: drop-shadow(0 22px 22px rgba(44, 27, 18, 0.2)); }
    .thumb--square .dish-card--pancake { width: 370px; height: 370px; left: 300px; bottom: 10px; transform: rotate(-3deg); z-index: 3; }
    .thumb--square .dish-card--ramen { width: 270px; height: 270px; left: 50px; bottom: 120px; transform: rotate(4deg); z-index: 2; }
    .thumb--square .dish-card--donut { width: 250px; height: 250px; left: 754px; bottom: 130px; transform: rotate(-5deg); z-index: 1; }
    .thumb--square .stamp { display: none; }
    .thumb--square .foot { margin-top: 18px; padding-top: 12px; font-size: 10px; }
  `;
  const body = `<main class="thumb thumb--square">
    <header class="top">
      <div class="brand"><span class="brand__mark">${COOKIE_ICON}</span><span><span class="brand__name">Crumb &amp; Co.</span><span class="brand__tag">Bakery &amp; kitchen journal</span></span></div>
      <div class="badge"><span></span>17 pages</div>
    </header>
    <section class="copy">
      <p class="eyebrow">A menu built in code</p>
      <h1 class="headline">Good food.<br /><em>Sunny mood.</em></h1>
      <p class="sub">Eight rendered plates, four journal notes, and one small kitchen with strong opinions.</p>
      <div class="chips"><span>8 dishes</span><span>4 notes</span><span>3D renders</span></div>
    </section>
    <section class="stage" aria-label="Featured dish renders">
      <span class="sun"></span>
      ${dishCard('ramen', images.ramen, 'Truffle mushroom ramen render')}
      ${dishCard('pancake', images.pancake, 'Brioche berry pancakes render')}
      ${dishCard('donut', images.donut, 'Strawberry mochi donut render')}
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
  for (const id of DISHES) {
    const buffer = await fs.readFile(path.join(ROOT, 'assets/images/food', `${id}.png`));
    images[id.includes('pancake') ? 'pancake' : id.includes('ramen') ? 'ramen' : 'donut'] =
      `data:image/png;base64,${buffer.toString('base64')}`;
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
