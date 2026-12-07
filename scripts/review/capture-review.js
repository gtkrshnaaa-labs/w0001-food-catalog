#!/usr/bin/env node
'use strict';

const { chromium } = require('playwright');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUTPUT_DIR = path.join(ROOT, 'docs/review');
const TMP_DIR = path.join(OUTPUT_DIR, '.tmp');
const COVER_PATH = path.join(TMP_DIR, 'cover.html');
const DECK_PATH = path.join(TMP_DIR, 'deck.html');
const SLIDES_DIR = path.join(TMP_DIR, 'slides');
const STILLS_DIR = path.join(TMP_DIR, 'stills');
const VIDEO_PATH = path.join(OUTPUT_DIR, 'crumb-and-co-review.webm');
const POSTER_PATH = path.join(OUTPUT_DIR, 'crumb-and-co-review-poster.jpg');
const CHAPTERS_PATH = path.join(OUTPUT_DIR, 'chapters.json');
const BASE_URL = process.env.REVIEW_URL || 'http://127.0.0.1:4310';
const VIEWPORT = { width: 1920, height: 1080 };
const KEEP_TEMP = process.env.REVIEW_KEEP_TEMP === '1';
const FFMPEG_IMAGE = process.env.REVIEW_FFMPEG_IMAGE || 'jrottenberg/ffmpeg:8-alpine';
const SOUND_EVENTS = [];
let RECORDING_STARTED_AT = 0;

const PRODUCT_TOUR = [
  { id: 'brioche-berry-pancakes', name: 'Brioche Berry Pancakes' },
  { id: 'matcha-cream-croissant', name: 'Matcha Cream Croissant' },
  { id: 'chicken-katsu-sando', name: 'Crispy Chicken Katsu Sando' },
  { id: 'truffle-mushroom-ramen', name: 'Truffle Mushroom Ramen' },
  { id: 'strawberry-mochi-donut', name: 'Strawberry Mochi Donut' },
  { id: 'iced-caramel-latte', name: 'Iced Caramel Oat Latte' },
  { id: 'avocado-egg-toast', name: 'Avocado Egg Brioche Toast' },
  { id: 'yuzu-sparkling-lemonade', name: 'Yuzu Sparkling Lemonade' },
];

const ARTICLE_TOUR = [
  { slug: 'why-we-bake-before-sunrise', name: 'Why we bake before sunrise' },
  { slug: 'a-note-on-matcha', name: 'A note on matcha' },
  { slug: 'the-case-for-a-short-menu', name: 'The case for a short menu' },
  { slug: 'rendering-the-menu-in-3d', name: 'Rendering the menu in 3D' },
];

const wait = (page, milliseconds) => page.waitForTimeout(milliseconds);

function markSound(kind) {
  if (!RECORDING_STARTED_AT) return;
  SOUND_EVENTS.push({
    time: Number(((Date.now() - RECORDING_STARTED_AT) / 1000).toFixed(3)),
    kind,
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function readText(relativePath) {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function lineCount(relativePath) {
  const text = readText(relativePath);
  return text.endsWith('\n') ? text.split('\n').length - 1 : text.split('\n').length;
}

function fileInfo(relativePath, role, syntax, meta = null) {
  return {
    path: relativePath,
    role,
    syntax,
    meta: meta ?? `${lineCount(relativePath).toLocaleString('en-US')} lines`,
  };
}

const FILE_GROUPS = [
  {
    title: 'Document shell and routes',
    lede: 'One root landing page and a clean pages tree share the same deferred script order, header, footer, modal, and tray roots.',
    files: [
      fileInfo('index.html', 'Root home document', 'Hero, featured dishes, kitchen band, journal preview, visit CTA, shared overlay roots'),
      fileInfo('pages/menu.html', 'Full menu route', 'Search toolbar, category bar, catalog grid, page hero'),
      fileInfo('pages/story.html', 'Kitchen story route', 'Editorial opening, image, pull quote, values, room section'),
      fileInfo('pages/visit.html', 'Visit route', 'Hours, address, walk-in notes, inline SVG neighborhood map'),
      fileInfo('src/main.js', 'Application bootstrap', 'Page switch, store subscription, image fallback, overlay updates'),
    ],
  },
  {
    title: 'Data, state, and focus',
    lede: 'Menu, product depth, and journal content are separate data contracts. A single local store drives filters, favorites, and the tray.',
    files: [
      fileInfo('src/data/catalog.data.js', 'Menu data contract', '8 dishes, categories, prices, prep time, dietary tags, taste profiles'),
      fileInfo('src/data/product.data.js', 'Product detail contract', 'Composition, allergens, nutrition, chef note, sourcing, serving, pairing'),
      fileInfo('src/data/blog.data.js', 'Journal contract', '4 posts, sections, pull quotes, read time, related dish ids'),
      fileInfo('src/state/catalog.state.js', 'Reactive local store', 'Filters, search, favorites, tray persistence, category counts'),
      fileInfo('src/lib/focus-trap.js', 'Shared focus trap', 'Tab cycling over visible focusable elements'),
    ],
  },
  {
    title: 'Page controllers and shared chrome',
    lede: 'Each route has a small controller. Header and footer render the same navigation and tray state on every page.',
    files: [
      fileInfo('src/pages/home.js', 'Home controller', 'Hero, three featured dishes, journal feature, two journal links'),
      fileInfo('src/pages/menu.js', 'Menu controller', 'Search query, grid signature, focus preservation, empty state'),
      fileInfo('src/pages/product.js', 'Product controller', 'Slug lookup, related dish ranking, missing plate fallback'),
      fileInfo('src/pages/blog.js', 'Journal controller', 'Index cards, article lookup, related dish rendering'),
      fileInfo('src/components/header.js', 'Sticky header and navigation', 'Primary routes, active page state, mobile toggle, tray count'),
      fileInfo('src/components/footer.js', 'Shared footer', 'Brand note, hours, footer navigation, back to top'),
    ],
  },
  {
    title: 'Cards, search, and preview',
    lede: 'The menu card opens a short preview. Full composition routes to a dedicated dish page instead of overloading the dialog.',
    files: [
      fileInfo('src/components/hero.js', 'Editorial hero', 'Featured dish link, kitchen facts, two CTAs'),
      fileInfo('src/components/featured-card.js', 'Home featured card', 'Large render, category kicker, short copy, dish-page link'),
      fileInfo('src/components/blog-card.js', 'Journal card', 'Feature and grid variants, date formatting, read-time footer'),
      fileInfo('src/components/menu-search.js', 'Menu search field', 'Input, clear control, Escape handling, store updates'),
      fileInfo('src/components/category-bar.js', 'Category filters', 'aria-pressed pills, live counts, result count'),
      fileInfo('src/components/food-card.js', 'Menu entry card', 'Centered render, price leader, favorite, tray, full-details link'),
    ],
  },
  {
    title: 'Overlays and detail surfaces',
    lede: 'The preview dialog stays short. Product and article components own the long-form reading surfaces.',
    files: [
      fileInfo('src/components/food-modal.js', 'Short dish preview', 'Focus trap, background lock, dish-page link, tray action'),
      fileInfo('src/components/tray-drawer.js', 'Tasting tray drawer', 'Quantity controls, totals, empty state, checkout, focus return'),
      fileInfo('src/components/product-detail.js', 'Product detail surface', 'Composition table, allergens, nutrition, taste meters, related dishes'),
      fileInfo('src/components/blog-post.js', 'Journal article surface', 'Article header, sections, pull quote, related dishes, back link'),
    ],
  },
  {
    title: 'Visual system and page styles',
    lede: 'The same token layer drives the home, menu, product, journal, story, and visit pages.',
    files: [
      fileInfo('src/styles/tokens.css', 'Palette and geometry tokens', 'Cream, butter, tomato, radii, shadows, display and UI type'),
      fileInfo('src/styles/base.css', 'Shared page language', 'Page heroes, breadcrumbs, headings, pull quotes, footer, breakpoints'),
      fileInfo('src/styles/components.css', 'Component system', 'Header, buttons, cards, modal, tray, media surfaces'),
      fileInfo('src/styles/home.css', 'Home sections', 'Featured grid, journal preview, dark visit band'),
      fileInfo('src/styles/menu.css', 'Menu page', 'Search field, toolbar, filter spacing, mobile stacking'),
      fileInfo('src/styles/product.css', 'Product detail', 'Hero split, composition rows, nutrition grid, taste meters, related cards'),
      fileInfo('src/styles/blog.css', 'Journal pages', 'Feature card, article measure, pull quote rhythm, related grid'),
      fileInfo('src/styles/info.css', 'Story and visit pages', 'Editorial float image, values list, hours cards, SVG map layout'),
    ],
  },
  {
    title: '3D render pipeline',
    lede: 'Three.js stays in development tooling. The browser receives finished, alpha-centered PNG plates.',
    files: [
      fileInfo('scripts/tools/food-renderer/index.html', 'WebGL renderer page', 'Import map to local three.js, transparent canvas host'),
      fileInfo('scripts/tools/food-renderer/materials.js', 'Shared materials and parts', 'Standard and glass materials, plates, coasters, primitives'),
      fileInfo('scripts/tools/food-renderer/renderer.js', 'Scene and camera API', 'Alpha WebGL, shadows, frame fit, toDataURL'),
      fileInfo('scripts/tools/render-food.js', 'Headless render runner', 'Static server, Chromium WebGL, PNG capture for eight dishes'),
      fileInfo('scripts/tools/optimize-food.py', 'Alpha crop and palette step', 'Pillow crop, 600px content box, 720 canvas, 256 colors'),
      fileInfo('scripts/tools/food-renderer/models/', 'Dish model modules', 'Breakfast, pastry, savory, and drinks built from primitives and curves', '4 modules'),
    ],
  },
  {
    title: 'Tests and sealed evidence',
    lede: 'Fifteen browser checks cover routes, file delivery, creator credit, search, preview, detail pages, journal, story, visit, tray, and axe.',
    files: [
      fileInfo('tests/playwright.config.js', 'Playwright runner configuration', 'baseURL, webServer, Chromium project, traces on failure'),
      fileInfo('tests/e2e/catalog.spec.js', 'Browser and accessibility suite', '15 specs across 17 routes, file://, creator credit, preview, tray, media, axe'),
      fileInfo('tests/e2e/capture-evidence.js', 'Evidence capture', '46 page and state screenshots, decode guards, JPEG Q80, SHA-256'),
      fileInfo('tests/e2e/finalize-evidence.js', 'Evidence sealer', 'Hash checks, manifest, seal, PDF, global report'),
      fileInfo('tests/verifications/tasks/task-001-joyful-food-catalog/VERIFICATION.md', 'Sealed proof package', 'Revision 7, 46 screenshots at 100/100, manifest, seal, PDF'),
    ],
  },
  {
    title: 'Delivery and orchestration',
    lede: 'The site is an unprivileged nginx container built with explicit host budgeting, security headers, and health checks.',
    files: [
      fileInfo('docker/Dockerfile', 'Unprivileged nginx image', 'Copies index, pages, assets, and src; USER 101; healthcheck'),
      fileInfo('docker/docker-compose.yml', 'Capped runtime container', 'CPU and memory limits, no-new-privileges, PID cap'),
      fileInfo('docker/nginx.conf', 'Static delivery and security headers', 'CSP, gzip, cache policy, /healthz, SPA fallback'),
      fileInfo('scripts/sh/deploy.sh', 'Budgeted deploy workflow', 'Host budget, compose build and up, health polling'),
      fileInfo('scripts/sh/redeploy.sh', 'Safe update workflow', 'Dirty-tree guard, ff-only pull, exec deploy'),
      fileInfo('scripts/sh/runtest.sh', 'Frozen test entry', 'npm ci --ignore-scripts, health check, Playwright'),
    ],
  },
  {
    title: 'Review pipeline and workspace',
    lede: 'This recording, the task history, and the project guide complete the auditable surface around the site.',
    files: [
      fileInfo('scripts/review/capture-review.js', 'This review pipeline', '17-route tour, constant-speed cursor, overlay, deck, soundtrack mux'),
      fileInfo('scripts/review/build-soundtrack.py', 'Synthesized sound effects', 'Click, page, pop, success, and slide cues mixed to WAV'),
      fileInfo('scripts/sh/host-budget.sh', 'Dynamic host budget', 'Samples /proc/stat and MemAvailable, exports 50% caps'),
      fileInfo('scripts/sh/teardown.sh', 'Local container cleanup', 'Removes the catalog container and project network'),
      fileInfo('README.md', 'Project guide', 'Setup, page map, media pipeline, tests, evidence, review command'),
      fileInfo('package.json', 'Runtime scripts and pinned dev deps', 'serve, render:food, test, review:video; exact versions'),
      fileInfo('tasks/004-expand-catalog-into-multi-page-site-with-product-d.md', 'Multi-page expansion task', 'Route map, page acceptance criteria, evidence and video refresh'),
      fileInfo('docs/review/', 'Generated review artifacts', 'WebM review, poster, chapter manifest', 'generated'),
    ],
  },
];

const APP_TREE = `w0001-food-catalog/
├── index.html
├── pages/
│   ├── menu.html
│   ├── story.html
│   ├── visit.html
│   ├── products/             8 full dish pages
│   └── blog/                 index + 4 articles
├── src/
│   ├── main.js
│   ├── data/                 catalog, product, blog
│   ├── pages/                home, menu, product, blog
│   ├── state/catalog.state.js
│   ├── lib/focus-trap.js
│   ├── components/           header, footer, hero, cards,
│   │                          search, modal, tray, detail, post
│   └── styles/               tokens, base, components,
│                              home, menu, product, blog, info
├── assets/images/food/       8 PNG renders + SVG fallback
├── tasks/                    4 task files + CURRENT.md
└── tests/verifications/      46 screenshots + manifest + PDFs`;

const TOOLING_TREE = `├── scripts/
│   ├── sh/                    deploy, redeploy, runtest,
│   │                          teardown, host-budget
│   ├── tools/                 food-renderer, render-food,
│   │                          optimize-food
│   └── review/capture-review.js
├── docker/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── nginx.conf
├── tests/
│   ├── playwright.config.js
│   ├── e2e/                   catalog, capture, finalize
│   └── verifications/         46 screenshots + manifest + PDFs
├── package.json / package-lock.json
├── README.md / LICENSE
├── .gitignore / .dockerignore
└── docs/review/               WebM + poster + chapters`;

const FLOW_STEPS = [
  ['01', 'Land', 'Hero, sections, journal preview'],
  ['02', 'Browse', 'Menu ledger and category state'],
  ['03', 'Preview', 'Short card dialog with dish link'],
  ['04', 'Read', 'Full composition and sourcing'],
  ['05', 'Journal', 'Article, pull quote, related dish'],
  ['06', 'Save', 'Favorite and tray actions'],
  ['07', 'Checkout', 'Toast, reset, return to menu'],
];

function fileRows(files) {
  return files
    .map(
      (file) => `
      <div class="file-row">
        <div class="file-id">
          <span class="file-path">${escapeHtml(file.path)}</span>
          <span class="file-meta">${escapeHtml(file.meta)}</span>
        </div>
        <div class="file-copy">
          <strong>${escapeHtml(file.role)}</strong>
          <p>${escapeHtml(file.syntax)}</p>
        </div>
      </div>`
    )
    .join('');
}

function slide({ kicker, title, lede, content, className = '' }) {
  return `
    <section class="deck-slide ${className}" data-slide>
      <header class="slide-header">
        <p class="slide-kicker">${escapeHtml(kicker)}</p>
        <h2 class="slide-title">${escapeHtml(title)}</h2>
        ${lede ? `<p class="slide-lede">${escapeHtml(lede)}</p>` : ''}
      </header>
      <div class="slide-content">${content}</div>
      <footer class="slide-footer">
        <span>Crumb &amp; Co. / code and structure review</span>
        <span class="slide-counter"></span>
      </footer>
    </section>`;
}

const DECK_SLIDES = [
  slide({
    kicker: 'After the tour',
    title: 'Code and structure review.',
    lede: 'A static multi-page food site with eight full dish pages, a journal, a reactive store, and a delivery pipeline that stays small.',
    className: 'title-slide',
    content: `
      <div class="agenda-grid">
        <article><span>01</span><strong>Folder tree</strong><p>How routes, source, media tools, tests, and delivery fit together.</p></article>
        <article><span>02</span><strong>File syntax</strong><p>The responsibility and key constructs inside every source and config file.</p></article>
        <article><span>03</span><strong>User flow</strong><p>From landing to preview, full plate, journal, tray, and checkout.</p></article>
      </div>
      <div class="quiet-note">The live tour is the behavior. This section is the reasoning behind it.</div>`,
  }),
  slide({
    kicker: 'Folder tree / 01',
    title: 'The application, in one scan.',
    lede: 'The root shell, routed pages, controllers, components, styles, tasks, and sealed proof each have a clear home.',
    className: 'tree-slide',
    content: `
      <div class="tree-grid">
        <pre class="tree-code">${escapeHtml(APP_TREE)}</pre>
        <div class="tree-notes">
          <p class="side-label">Reading the tree</p>
          <h3>One runtime, five domains.</h3>
          <ul>
            <li><strong>Routes</strong> are static HTML files in one pages tree.</li>
            <li><strong>Source</strong> stays dependency-free vanilla JavaScript.</li>
            <li><strong>Media</strong> is generated before delivery, never at runtime.</li>
            <li><strong>Tasks</strong> keep the work chronological and auditable.</li>
            <li><strong>Evidence</strong> has its own folder and its own seal.</li>
          </ul>
          <div class="tree-callout">Every page loads the same deferred scripts through <code>window.CrumbApp</code>. The site works from <code>file://</code> and from nginx.</div>
        </div>
      </div>`,
  }),
  slide({
    kicker: 'Folder tree / 02',
    title: 'Tools and delivery, in one scan.',
    lede: 'Rendering, validation, and deployment are isolated from the browser runtime.',
    className: 'tree-slide',
    content: `
      <div class="tree-grid">
        <pre class="tree-code">${escapeHtml(TOOLING_TREE)}</pre>
        <div class="tree-notes">
          <p class="side-label">Reading the tree</p>
          <h3>Tooling is not shipped.</h3>
          <ul>
            <li><strong>scripts/tools/food-renderer</strong> turns procedural models into static PNGs.</li>
            <li><strong>tests/e2e</strong> proves seventeen routes, creator credit, media placement, and accessibility.</li>
            <li><strong>scripts</strong> owns the host budget and this review recording.</li>
            <li><strong>Delivery</strong> ships index, pages, assets, and src in one capped container.</li>
          </ul>
          <div class="tree-callout">The browser never downloads Three.js. It only downloads eight small dish renders, the pages, and the app source.</div>
        </div>
      </div>`,
  }),
  ...FILE_GROUPS.map((group) =>
    slide({
      kicker: 'File syntax',
      title: group.title,
      lede: group.lede,
      className: 'files-slide',
      content: `<div class="file-table">${fileRows(group.files)}</div>`,
    })
  ),
  slide({
    kicker: 'User flow / 01',
    title: 'From landing page to tasting tray.',
    lede: 'The site is a browse-first flow: cards preview, dish pages carry depth, and every action has a recovery path.',
    className: 'flow-slide',
    content: `
      <div class="flow-grid">
        ${FLOW_STEPS.map(
          ([index, label, detail]) => `
          <article class="flow-step">
            <span class="flow-index">${index}</span>
            <strong>${label}</strong>
            <p>${detail}</p>
          </article>`
        ).join('')}
      </div>
      <div class="flow-caption">
        <span>Card clicks stop at a short preview.</span>
        <span>Full composition lives on eight static dish pages.</span>
        <span>Journal and visit pages close the editorial loop.</span>
      </div>`,
  }),
  slide({
    kicker: 'User flow / 02',
    title: 'Stateful, keyboard-safe, and static.',
    lede: 'The visible flow is backed by a small state machine, focus management, and a deterministic delivery path.',
    className: 'underhood-slide',
    content: `
      <div class="three-columns">
        <article class="under-card">
          <p class="side-label">01 / State</p>
          <h3>One source of truth.</h3>
          <ul>
            <li><code>activeCategory</code> and <code>searchQuery</code> drive the menu grid.</li>
            <li><code>favorites</code> and <code>tray</code> persist in localStorage.</li>
            <li>The grid keeps a signature and skips needless rebuilds.</li>
            <li>Each route reads its page and slug from body data.</li>
          </ul>
        </article>
        <article class="under-card">
          <p class="side-label">02 / Focus</p>
          <h3>Overlays behave like dialogs.</h3>
          <ul>
            <li>Focus is trapped inside the modal and tray.</li>
            <li>Escape closes, backdrop clicks close, body scroll locks.</li>
            <li>Closing returns focus to the card's full-details link.</li>
            <li>The 3D audit checks center, alpha bounds, and hit target.</li>
          </ul>
        </article>
        <article class="under-card">
          <p class="side-label">03 / Delivery</p>
          <h3>Static by default.</h3>
          <ul>
            <li>No framework runtime and no build step for any page.</li>
            <li>720px renders, 600px content box, about 200KB total media.</li>
            <li>A single SVG placeholder covers failed image loads.</li>
            <li>nginx adds CSP, gzip, cache rules, and a health endpoint.</li>
          </ul>
        </article>
      </div>`,
  }),
  slide({
    kicker: 'Close',
    title: 'Run it, check it, ship it.',
    lede: 'The review is reproducible. Every visual claim has a command and a sealed artifact behind it.',
    className: 'outro-slide',
    content: `
      <div class="outro-grid">
        <div class="command-panel">
          <p class="side-label">Commands</p>
          <pre><code>./scripts/sh/deploy.sh
./scripts/sh/runtest.sh
npm run render:food
npm run review:video</code></pre>
        </div>
        <div class="outro-stats">
          <article><strong>15/15</strong><span>Playwright specs</span></article>
          <article><strong>46/46</strong><span>Evidence screenshots</span></article>
          <article><strong>0</strong><span>axe violations</span></article>
        </div>
      </div>
      <div class="outro-path">
        <p class="side-label">Review output</p>
        <p><code>docs/review/crumb-and-co-review.webm</code></p>
        <p class="muted">Sealed proof: tests/verifications/tasks/task-001-joyful-food-catalog/VERIFICATION.md</p>
      </div>
      <p class="outro-mark">Built by gtkrshnaaa / a menu built in code.</p>`,
  }),
];

const DECK_DURATIONS = DECK_SLIDES.map((_, index) => {
  if (index === 0) return 7000;
  if (index === 1 || index === 2) return 10500;
  if (index === DECK_SLIDES.length - 1) return 14000;
  if (index >= DECK_SLIDES.length - 3) return 12000;
  return 17000;
});

function shell({ title, body, inlineScript = '', className = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --canvas: #fff8ec;
      --cream: #fff1d6;
      --butter: #ffd66b;
      --tomato: #bc3b18;
      --tomato-dark: #9c2f10;
      --ink: #2c1b12;
      --muted: #74604f;
      --line: rgba(44, 27, 18, 0.14);
      --line-strong: rgba(44, 27, 18, 0.26);
      --display: 'Fraunces', Georgia, 'Times New Roman', serif;
      --ui: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      --mono: 'DM Mono', 'SFMono-Regular', Consolas, monospace;
    }
    * { box-sizing: border-box; }
    html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; }
    body {
      background-color: var(--canvas);
      background-image:
        radial-gradient(ellipse 55% 45% at 88% -8%, rgba(255, 214, 107, 0.42), transparent 68%),
        radial-gradient(ellipse 42% 38% at 4% 102%, rgba(253, 232, 238, 0.78), transparent 70%);
      color: var(--ink);
      font-family: var(--ui);
      -webkit-font-smoothing: antialiased;
    }
    h1, h2, h3, p { margin: 0; }
    code, pre { font-family: var(--mono); }
    .cover, .deck { width: 100%; height: 100%; }
    .cover { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 72px; padding: 84px 96px; align-items: center; position: relative; }
    .cover__topline { display: flex; align-items: center; gap: 14px; font-size: 13px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--tomato); }
    .cover__topline::before { content: ''; width: 36px; height: 2px; background: var(--tomato); }
    .cover h1 { margin-top: 24px; font-family: var(--display); font-size: clamp(88px, 8.8vw, 152px); line-height: 0.88; letter-spacing: -0.055em; }
    .cover__sub { margin-top: 26px; max-width: 620px; font-size: 25px; line-height: 1.5; color: #5d4436; }
    .cover__chips { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 34px; }
    .cover__chips span { padding: 8px 13px; border: 1px solid var(--line-strong); border-radius: 999px; font-size: 14px; font-weight: 600; background: rgba(255, 255, 255, 0.58); }
    .cover__agenda { position: absolute; left: 96px; bottom: 64px; display: flex; gap: 22px; font-size: 13px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
    .cover__agenda span { display: flex; gap: 8px; align-items: center; }
    .cover__agenda b { color: var(--tomato); font-family: var(--display); font-size: 20px; letter-spacing: -0.02em; }
    .cover__stage { position: relative; min-height: 640px; display: grid; place-items: center; }
    .cover__sun { position: absolute; width: 640px; height: 640px; border-radius: 50%; background: radial-gradient(circle, #ffe29a 0%, rgba(255, 226, 154, 0.35) 54%, transparent 72%); }
    .cover__card { position: relative; width: 540px; padding: 18px; border-radius: 32px; background: #fff; border: 1px solid var(--line); box-shadow: 0 40px 90px -34px rgba(44, 27, 18, 0.34); transform: rotate(1.4deg); }
    .cover__card img { display: block; width: 100%; aspect-ratio: 1 / 1; object-fit: contain; border-radius: 22px; background: radial-gradient(circle at 50% 44%, #fff 0%, var(--cream) 78%); }
    .cover__card-meta { display: flex; justify-content: space-between; gap: 16px; align-items: end; padding: 16px 8px 4px; }
    .cover__card-meta strong { display: block; font-family: var(--display); font-size: 24px; line-height: 1.1; }
    .cover__card-meta span { font-size: 14px; color: var(--muted); }
    .cover__price { color: var(--tomato); font-family: var(--display); font-size: 25px; font-weight: 700; }
    .cover__badge { position: absolute; top: 30px; left: 30px; z-index: 2; background: rgba(255, 255, 255, 0.95); border: 1px solid var(--line); border-radius: 999px; padding: 7px 12px; font-size: 12px; font-weight: 700; }
    .cover__note { position: absolute; left: 38px; bottom: -18px; background: #fff; border: 1px solid var(--line); border-radius: 999px; padding: 8px 14px; font-size: 13px; font-weight: 600; color: var(--muted); box-shadow: 0 9px 24px -16px rgba(44, 27, 18, 0.5); transform: rotate(-2deg); }
    .deck { position: relative; }
    .progress { position: absolute; top: 0; left: 0; right: 0; height: 5px; background: rgba(44, 27, 18, 0.09); z-index: 20; }
    .progress__fill { width: 0; height: 100%; background: var(--tomato); transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1); }
    .deck-slide { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 64px 88px 58px; opacity: 0; visibility: hidden; transform: translateY(24px); transition: opacity 0.5s ease, transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.5s; }
    .deck-slide.is-active { opacity: 1; visibility: visible; transform: translateY(0); }
    .slide-header { flex-shrink: 0; }
    .slide-kicker { display: flex; align-items: center; gap: 12px; font-size: 12px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--tomato); }
    .slide-kicker::before { content: ''; width: 34px; height: 2px; background: var(--tomato); }
    .slide-title { margin-top: 14px; max-width: 1380px; font-family: var(--display); font-size: clamp(42px, 4vw, 62px); line-height: 1.03; letter-spacing: -0.035em; }
    .slide-lede { max-width: 1100px; margin-top: 15px; font-size: 20px; line-height: 1.45; color: #5d4436; }
    .slide-content { flex: 1; min-height: 0; margin-top: 26px; }
    .slide-footer { flex-shrink: 0; display: flex; justify-content: space-between; gap: 24px; padding-top: 16px; border-top: 1px solid var(--line); font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
    .slide-footer .slide-counter { color: var(--tomato); font-variant-numeric: tabular-nums; }
    .title-slide .slide-content { display: flex; flex-direction: column; justify-content: center; }
    .agenda-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
    .agenda-grid article { min-height: 220px; padding: 22px; border: 1px solid var(--line); border-radius: 18px; background: rgba(255, 255, 255, 0.66); }
    .agenda-grid span { display: block; font-family: var(--display); font-size: 28px; color: var(--tomato); }
    .agenda-grid strong { display: block; margin-top: 18px; font-family: var(--display); font-size: 26px; }
    .agenda-grid p { margin-top: 8px; font-size: 17px; line-height: 1.45; color: #5d4436; }
    .quiet-note { margin-top: 26px; padding-top: 18px; border-top: 1px solid var(--line); font-size: 16px; color: var(--muted); }
    .tree-grid { height: 100%; display: grid; grid-template-columns: 1.23fr 0.77fr; gap: 44px; align-items: center; }
    .tree-code { align-self: center; margin: 0; padding: 24px 26px; border: 1px solid var(--line); border-radius: 18px; background: rgba(255, 255, 255, 0.72); font-size: 19px; line-height: 1.52; color: #3a2a20; white-space: pre; overflow: hidden; }
    .tree-notes { padding: 8px 0 0 0; }
    .side-label { font-size: 11px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: var(--tomato); }
    .tree-notes h3 { margin-top: 10px; font-family: var(--display); font-size: 36px; line-height: 1.08; letter-spacing: -0.03em; }
    .tree-notes ul, .under-card ul { margin: 22px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 14px; }
    .tree-notes li, .under-card li { position: relative; padding-left: 18px; font-size: 17px; line-height: 1.45; color: #5d4436; }
    .tree-notes li::before, .under-card li::before { content: ''; position: absolute; left: 0; top: 8px; width: 6px; height: 6px; border-radius: 50%; background: var(--tomato); }
    .tree-callout { margin-top: 28px; padding: 16px 18px; border-left: 3px solid var(--butter); background: rgba(255, 241, 214, 0.74); font-size: 16px; line-height: 1.5; color: #4f3829; }
    .tree-callout code, .under-card code { color: var(--tomato-dark); font-size: 0.9em; }
    .file-table { height: 100%; display: flex; flex-direction: column; border-top: 1px solid var(--line-strong); }
    .file-row { display: grid; grid-template-columns: 410px 1fr; gap: 28px; align-items: start; flex: 1; min-height: 0; padding: 12px 0; border-bottom: 1px solid var(--line); }
    .file-id { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
    .file-path { font-family: var(--mono); font-size: 16px; line-height: 1.25; color: var(--ink); word-break: break-word; }
    .file-meta { font-size: 11px; font-weight: 700; letter-spacing: 0.09em; text-transform: uppercase; color: var(--muted); }
    .file-copy strong { display: block; font-family: var(--display); font-size: 19px; line-height: 1.15; letter-spacing: -0.01em; }
    .file-copy p { margin-top: 4px; font-size: 16px; line-height: 1.35; color: #5d4436; }
    .flow-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 10px; }
    .flow-step { min-height: 300px; padding: 20px 16px; border: 1px solid var(--line); border-radius: 16px; background: rgba(255, 255, 255, 0.68); display: flex; flex-direction: column; }
    .flow-step:not(:last-child)::after { content: '→'; align-self: flex-end; margin-top: auto; color: var(--tomato); font-size: 23px; line-height: 1; }
    .flow-index { font-family: var(--display); font-size: 38px; color: var(--tomato); line-height: 1; }
    .flow-step strong { margin-top: 26px; font-family: var(--display); font-size: 25px; }
    .flow-step p { margin-top: 8px; font-size: 16px; line-height: 1.4; color: #5d4436; }
    .flow-caption { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-top: 26px; padding-top: 20px; border-top: 1px solid var(--line); }
    .flow-caption span { font-size: 16px; line-height: 1.45; color: var(--muted); }
    .three-columns { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; height: 100%; }
    .under-card { padding: 26px 24px; border: 1px solid var(--line); border-radius: 18px; background: rgba(255, 255, 255, 0.68); }
    .under-card h3 { margin-top: 12px; font-family: var(--display); font-size: 31px; line-height: 1.08; letter-spacing: -0.025em; }
    .under-card ul { gap: 16px; }
    .outro-slide .slide-content { display: flex; flex-direction: column; justify-content: center; }
    .outro-grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 30px; align-items: stretch; }
    .command-panel { padding: 26px 28px; border-radius: 18px; background: var(--ink); color: #fff8ec; }
    .command-panel .side-label { color: var(--butter); }
    .command-panel pre { margin: 22px 0 0; font-size: 21px; line-height: 1.7; }
    .outro-stats { display: grid; grid-template-columns: 1fr; gap: 12px; }
    .outro-stats article { flex: 1; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 18px 22px; border: 1px solid var(--line); border-radius: 16px; background: rgba(255, 255, 255, 0.7); }
    .outro-stats strong { font-family: var(--display); font-size: 40px; color: var(--tomato); }
    .outro-stats span { font-size: 15px; font-weight: 600; color: var(--muted); }
    .outro-path { margin-top: 28px; padding-top: 18px; border-top: 1px solid var(--line); }
    .outro-path p { margin-top: 8px; font-size: 18px; }
    .outro-path .muted { color: var(--muted); font-size: 15px; }
    .outro-mark { position: absolute; right: 88px; bottom: 76px; font-family: var(--display); font-size: 16px; color: var(--muted); }
    .video-watermark {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2147483647;
      padding: 5px 11px;
      border: 1px solid rgba(44, 27, 18, 0.16);
      border-radius: 999px;
      background: rgba(255, 248, 236, 0.82);
      color: #74604f;
      font-family: var(--ui);
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.16em;
      line-height: 1;
      text-transform: uppercase;
      pointer-events: none;
    }
    @media (prefers-reduced-motion: reduce) { .deck-slide, .progress__fill { transition: none; } }
  </style>
</head>
<body class="${className}">
  <div class="video-watermark" aria-hidden="true">gtkrshnaaa</div>
  ${body}
  <script>${inlineScript}</script>
</body>
</html>`;
}

function buildCoverHtml(heroDataUri) {
  return shell({
    title: 'Crumb & Co. review',
    className: 'cover-body',
    body: `
      <main class="cover">
        <div class="cover__copy">
          <p class="cover__topline">Product and code review</p>
          <h1>Crumb<br>&amp; Co.</h1>
          <p class="cover__sub">A joyful multi-page food site, reviewed from the first scroll through every dish page, journal note, and tray action.</p>
          <div class="cover__chips">
            <span>8 procedural 3D dishes</span>
            <span>17 static routes</span>
            <span>Playwright verified</span>
          </div>
        </div>
        <div class="cover__stage">
          <div class="cover__sun"></div>
          <div class="cover__card">
            <span class="cover__badge">House Favorite</span>
            <img src="${heroDataUri}" alt="Brioche berry pancakes render" />
            <div class="cover__card-meta">
              <div><strong>Brioche Berry Pancakes</strong><span>12 min / 520 kcal</span></div>
              <span class="cover__price">$14.50</span>
            </div>
            <span class="cover__note">One of eight full dish pages</span>
          </div>
        </div>
        <div class="cover__agenda">
          <span><b>01</b> Live tour</span>
          <span><b>02</b> Folder tree</span>
          <span><b>03</b> File syntax</span>
          <span><b>04</b> User flow</span>
        </div>
      </main>`,
  });
}

function buildDeckHtml() {
  return shell({
    title: 'Crumb & Co. code review',
    className: 'deck-body',
    body: `
      <main class="deck">
        <div class="progress"><div class="progress__fill" id="progress-fill"></div></div>
        ${DECK_SLIDES.join('')}
      </main>`,
    inlineScript: `
      (() => {
        const slides = Array.from(document.querySelectorAll('[data-slide]'));
        const fill = document.getElementById('progress-fill');
        function showSlide(index) {
          const safe = Math.max(0, Math.min(index, slides.length - 1));
          slides.forEach((slide, slideIndex) => {
            slide.classList.toggle('is-active', slideIndex === safe);
            const counter = slide.querySelector('.slide-counter');
            if (counter) counter.textContent = String(slideIndex + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
          });
          fill.style.width = ((safe + 1) / slides.length) * 100 + '%';
        }
        window.showSlide = showSlide;
        window.deckLength = slides.length;
        showSlide(0);
      })();`,
  });
}

async function waitForPageReady(page) {
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(async () => {
    await Promise.all(Array.from(document.images).map((image) => image.decode().catch(() => undefined)));
  });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

async function injectDemoOverlay(page) {
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.textContent = `
      #review-cursor { position: fixed; top: 540px; left: 960px; width: 28px; height: 32px; z-index: 2147483647; pointer-events: none; filter: drop-shadow(0 3px 5px rgba(44,27,18,0.3)); transition: transform 60ms linear; will-change: left, top; }
      #review-cursor.is-clicking { transform: scale(0.82) translate(2px, 2px); }
      #video-watermark { position: fixed; top: 16px; left: 50%; transform: translateX(-50%); z-index: 2147483647; padding: 5px 11px; border: 1px solid rgba(44,27,18,0.16); border-radius: 999px; background: rgba(255,248,236,0.82); color: #74604f; font-family: 'DM Sans', sans-serif; font-size: 12px; font-weight: 700; letter-spacing: 0.16em; line-height: 1; text-transform: uppercase; pointer-events: none; }
      #review-panel { position: fixed; top: 112px; left: 32px; width: 300px; z-index: 2147483646; padding: 18px 19px 20px; border-radius: 16px; background: #2c1b12; color: #fff8ec; box-shadow: 0 24px 50px -26px rgba(44,27,18,0.55); pointer-events: none; }
      #review-panel__top { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 12px; border-bottom: 1px solid rgba(255,248,236,0.18); }
      #review-panel__kicker { font-family: 'DM Sans', sans-serif; font-size: 9px; font-weight: 700; letter-spacing: 0.15em; text-transform: uppercase; color: #ffd66b; }
      #review-panel__step { font-family: 'Fraunces', Georgia, serif; font-size: 29px; line-height: 1; color: #fff8ec; }
      #review-panel__title { margin-top: 14px; font-family: 'Fraunces', Georgia, serif; font-size: 23px; line-height: 1.08; letter-spacing: -0.02em; }
      #review-panel__subtitle { margin-top: 8px; font-family: 'DM Sans', sans-serif; font-size: 12px; line-height: 1.45; color: rgba(255,248,236,0.66); }
      #review-progress { position: fixed; top: 0; left: 0; width: 100%; height: 4px; z-index: 2147483647; background: rgba(44,27,18,0.12); pointer-events: none; }
      #review-progress__fill { width: 0; height: 100%; background: #ffd66b; transition: width 0.5s cubic-bezier(0.22,1,0.36,1); }
    `;
    document.head.appendChild(style);

    const progress = document.createElement('div');
    progress.id = 'review-progress';
    progress.innerHTML = '<div id="review-progress__fill"></div>';
    document.body.appendChild(progress);

    const cursor = document.createElement('div');
    cursor.id = 'review-cursor';
    cursor.style.left = '960px';
    cursor.style.top = '540px';
    cursor.innerHTML = '<svg width="28" height="32" viewBox="0 0 28 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 2.5L3 26L9.1 20.3L14.3 30L19.4 27.5L14.1 18L23 18L3 2.5Z" fill="#fff8ec" stroke="#2c1b12" stroke-width="2" stroke-linejoin="round"/></svg>';
    document.body.appendChild(cursor);

    const watermark = document.createElement('div');
    watermark.id = 'video-watermark';
    watermark.setAttribute('aria-hidden', 'true');
    watermark.textContent = 'gtkrshnaaa';
    document.body.appendChild(watermark);

    const panel = document.createElement('aside');
    panel.id = 'review-panel';
    panel.innerHTML = '<div id="review-panel__top"><span id="review-panel__kicker">Live product review</span><span id="review-panel__step">00</span></div><h2 id="review-panel__title">Product tour</h2><p id="review-panel__subtitle">A menu built from code, rendered in 3D.</p>';
    document.body.appendChild(panel);

    window.__reviewCursor = { x: 960, y: 540 };
    window.__reviewMoveTo = ({ x, y, speed = 1000 }) => {
      const node = document.getElementById('review-cursor');
      if (!node) return Promise.resolve();
      const startX = window.__reviewCursor.x;
      const startY = window.__reviewCursor.y;
      const distance = Math.hypot(x - startX, y - startY);
      const duration = Math.max(1, distance / speed * 1000);
      const started = performance.now();
      return new Promise((resolve) => {
        function frame(now) {
          const progress = Math.min(1, (now - started) / duration);
          const currentX = startX + (x - startX) * progress;
          const currentY = startY + (y - startY) * progress;
          node.style.left = currentX + 'px';
          node.style.top = currentY + 'px';
          window.__reviewCursor = { x: currentX, y: currentY };
          if (progress < 1) requestAnimationFrame(frame);
          else resolve({ x, y, distance, duration });
        }
        requestAnimationFrame(frame);
      });
    };

    window.__reviewChapter = ({ step, title, subtitle, progress }) => {
      const stepNode = document.getElementById('review-panel__step');
      const titleNode = document.getElementById('review-panel__title');
      const subtitleNode = document.getElementById('review-panel__subtitle');
      const fill = document.getElementById('review-progress__fill');
      if (stepNode) stepNode.textContent = step;
      if (titleNode) titleNode.textContent = title;
      if (subtitleNode) subtitleNode.textContent = subtitle;
      if (fill) fill.style.width = progress + '%';
    };

    document.addEventListener('mousemove', (event) => {
      const node = document.getElementById('review-cursor');
      if (!node) return;
      node.style.left = event.clientX + 'px';
      node.style.top = event.clientY + 'px';
    }, { passive: true });

    document.addEventListener('mousedown', () => {
      document.getElementById('review-cursor')?.classList.add('is-clicking');
    });
    document.addEventListener('mouseup', () => {
      window.setTimeout(() => document.getElementById('review-cursor')?.classList.remove('is-clicking'), 160);
    });
  });
}

async function setChapter(page, step, title, subtitle, progress, chapters) {
  await page.evaluate(
    ({ step, title, subtitle, progress }) => {
      window.__reviewChapter?.({ step, title, subtitle, progress });
    },
    { step, title, subtitle, progress }
  );
  chapters.push({
    time: Number(((Date.now() - chapters.startedAt) / 1000).toFixed(1)),
    title,
    subtitle,
  });
  await wait(page, 450);
}

async function smoothScrollTo(page, selector, offset = 120) {
  await page.evaluate(
    ({ selector, offset }) => {
      const element = document.querySelector(selector);
      if (!element) return;
      const root = document.documentElement;
      const previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'smooth';
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      root.style.scrollBehavior = previous;
    },
    { selector, offset }
  );
  await wait(page, 950);
}

async function moveTo(page, locator, speed = 1000) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (!box) throw new Error('Target has no bounding box');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.evaluate(
    ({ targetX, targetY, cursorSpeed }) =>
      window.__reviewMoveTo?.({ x: targetX, y: targetY, speed: cursorSpeed }),
    { targetX: x, targetY: y, cursorSpeed: speed }
  );
  await wait(page, 120);
  return { x, y };
}

async function clickAt(page, locator) {
  const point = await moveTo(page, locator);
  await page.mouse.move(point.x, point.y);
  await wait(page, 90);
  markSound('click');
  await page.mouse.down();
  await wait(page, 90);
  await page.mouse.up();
  await wait(page, 500);
}

async function typeText(page, text, delay = 105) {
  await page.keyboard.type(text, { delay });
  await wait(page, 420);
}

async function fadeOut(page) {
  await page.evaluate(() => {
    const fade = document.createElement('div');
    fade.style.cssText = 'position:fixed;inset:0;background:#fff8ec;z-index:2147483647;opacity:0;transition:opacity .55s ease;pointer-events:none;';
    document.body.appendChild(fade);
    requestAnimationFrame(() => {
      fade.style.opacity = '1';
    });
  });
  await wait(page, 700);
}

function findFfmpeg() {
  if (process.env.FFMPEG_PATH && fs.existsSync(process.env.FFMPEG_PATH)) return process.env.FFMPEG_PATH;
  const cacheRoot = path.join(process.env.HOME || '', '.cache/ms-playwright');
  if (!fs.existsSync(cacheRoot)) return null;
  for (const entry of fs.readdirSync(cacheRoot)) {
    if (!entry.startsWith('ffmpeg-')) continue;
    const candidate = path.join(cacheRoot, entry, 'ffmpeg-linux');
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function probeDuration(videoPath) {
  const ffmpeg = findFfmpeg();
  if (!ffmpeg) return null;
  const result = spawnSync(ffmpeg, ['-i', videoPath], { encoding: 'utf8' });
  const match = result.stderr.match(/Duration: (\d+):(\d+):(\d+\.\d+)/);
  if (!match) return null;
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}

async function recordCover(page, chapters) {
  await page.goto(`file://${COVER_PATH}`, { waitUntil: 'load' });
  await waitForPageReady(page);
  await page.waitForTimeout(700);
  await page.screenshot({ path: POSTER_PATH, type: 'jpeg', quality: 88 });
  await page.screenshot({ path: path.join(STILLS_DIR, '00-cover.jpg'), type: 'jpeg', quality: 85 });
  chapters.push({ time: 0, title: 'Cover', subtitle: 'Product and code review' });
  await wait(page, 2100);
}

async function openDemoPage(page, pathName) {
  markSound('page');
  await page.goto(`${BASE_URL}${pathName}`, { waitUntil: 'load' });
  await waitForPageReady(page);
  await injectDemoOverlay(page);
  await page.mouse.move(960, 520, { steps: 2 });
}

async function recordDemo(page, chapters) {
  await openDemoPage(page, '/');
  await setChapter(page, '00', 'A full site tour', 'Every page, every plate, and every journal note.', 4, chapters);
  await page.screenshot({ path: path.join(STILLS_DIR, '01-demo-home.jpg'), type: 'jpeg', quality: 85 });
  await wait(page, 3600);
  await smoothScrollTo(page, '.home-menu', 80);
  await wait(page, 2400);
  await page.screenshot({ path: path.join(STILLS_DIR, '02-demo-home-sections.jpg'), type: 'jpeg', quality: 85 });
  await smoothScrollTo(page, '.kitchen-notes', 80);
  await wait(page, 2400);
  await smoothScrollTo(page, '.home-journal', 80);
  await wait(page, 2400);
  await smoothScrollTo(page, '.home-visit', 80);
  await wait(page, 2400);
  await smoothScrollTo(page, '.site-footer', 120);
  await wait(page, 1800);

  markSound('page');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'load' }),
    clickAt(page, page.locator('.footer-nav a[href="pages/menu.html"]')),
  ]);
  await waitForPageReady(page);
  await injectDemoOverlay(page);
  await page.mouse.move(960, 520, { steps: 2 });

  await setChapter(page, '01', 'The full menu', 'Seventeen routes begin with one short, searchable menu.', 12, chapters);
  await page.screenshot({ path: path.join(STILLS_DIR, '03-demo-menu.jpg'), type: 'jpeg', quality: 85 });
  await wait(page, 2600);
  await smoothScrollTo(page, '#catalog-grid', 120);
  await wait(page, 2600);
  await moveTo(page, page.locator('[data-item-id="brioche-berry-pancakes"] .food-card__media'));
  await wait(page, 900);
  await page.screenshot({ path: path.join(STILLS_DIR, '04-demo-menu-grid.jpg'), type: 'jpeg', quality: 85 });

  await setChapter(page, '02', 'Search and filter', 'One query updates the list, the count, and the empty state.', 19, chapters);
  const search = page.locator('[data-menu-search-input]');
  await clickAt(page, search);
  await typeText(page, 'matcha');
  await smoothScrollTo(page, '#catalog-title', 110);
  await wait(page, 500);
  await page.screenshot({ path: path.join(STILLS_DIR, '05-demo-search.jpg'), type: 'jpeg', quality: 85 });
  await clickAt(page, page.locator('[data-menu-search-clear]'));
  await wait(page, 500);
  await clickAt(page, page.locator('[data-category-id="drinks"]'));
  await smoothScrollTo(page, '#catalog-title', 110);
  await wait(page, 1000);
  await page.screenshot({ path: path.join(STILLS_DIR, '06-demo-filter.jpg'), type: 'jpeg', quality: 85 });
  await clickAt(page, page.locator('[data-category-id="all"]'));
  await wait(page, 500);

  await setChapter(page, '03', 'A short preview', 'The card dialog previews the plate and links to the full page.', 25, chapters);
  await clickAt(page, page.locator('[data-item-id="truffle-mushroom-ramen"] .food-card__media'));
  await wait(page, 900);
  markSound('pop');
  await page.screenshot({ path: path.join(STILLS_DIR, '07-demo-preview.jpg'), type: 'jpeg', quality: 85 });
  await moveTo(page, page.locator('.modal-dialog a.btn--primary'));
  await wait(page, 800);

  markSound('page');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'load' }),
    clickAt(page, page.locator('.modal-dialog a.btn--primary')),
  ]);
  await waitForPageReady(page);
  await injectDemoOverlay(page);
  await page.mouse.move(960, 520, { steps: 2 });
  await setChapter(page, '04', 'The full plate page', 'Composition, allergens, nutrition, taste, sourcing, and related dishes.', 31, chapters);
  await page.screenshot({ path: path.join(STILLS_DIR, '08-demo-product.jpg'), type: 'jpeg', quality: 85 });
  await wait(page, 2800);
  await smoothScrollTo(page, '.composition-grid', 140);
  await wait(page, 3500);
  await smoothScrollTo(page, '.nutrition-card', 160);
  await wait(page, 3200);

  for (const [index, product] of PRODUCT_TOUR.entries()) {
    await openDemoPage(page, `/pages/products/${product.id}.html`);
    const step = String(5 + index).padStart(2, '0');
    const progress = 35 + Math.round((index / PRODUCT_TOUR.length) * 38);
    await setChapter(
      page,
      step,
      `${index + 1} of 8: ${product.name}`,
      'Full composition, allergens, nutrition, taste, sourcing, and related dishes.',
      progress,
      chapters
    );
    await wait(page, 3000);
    await smoothScrollTo(page, '.composition-grid', 140);
    await wait(page, 4500);
    await smoothScrollTo(page, '.nutrition-card', 160);
    await wait(page, 4500);
    await smoothScrollTo(page, '.chef-note', 150);
    await wait(page, 3500);
    await smoothScrollTo(page, '.product-related', 140);
    await wait(page, 2500);
  }

  await openDemoPage(page, '/pages/blog/index.html');
  await setChapter(page, '13', 'The journal index', 'One feature and three more notes from the kitchen.', 76, chapters);
  await page.screenshot({ path: path.join(STILLS_DIR, '09-demo-journal.jpg'), type: 'jpeg', quality: 85 });
  await wait(page, 3200);
  await smoothScrollTo(page, '.blog-grid', 120);
  await wait(page, 3200);

  markSound('page');
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'load' }),
    clickAt(page, page.locator('.journal-feature .blog-card__title a')),
  ]);
  await waitForPageReady(page);
  await injectDemoOverlay(page);
  await page.mouse.move(960, 520, { steps: 2 });
  await setChapter(page, '14', `1 of 4: ${ARTICLE_TOUR[0].name}`, 'Full essay, pull quote, and related dishes.', 80, chapters);
  await wait(page, 3200);
  await smoothScrollTo(page, '.journal-body', 130);
  await wait(page, 5000);
  await page.screenshot({ path: path.join(STILLS_DIR, '10-demo-article.jpg'), type: 'jpeg', quality: 85 });
  await smoothScrollTo(page, '.journal-related', 140);
  await wait(page, 3500);

  for (const [index, article] of ARTICLE_TOUR.slice(1).entries()) {
    await openDemoPage(page, `/pages/blog/${article.slug}.html`);
    await setChapter(
      page,
      String(15 + index).padStart(2, '0'),
      `${index + 2} of 4: ${article.name}`,
      'Full essay, pull quote, and related dishes.',
      83 + index * 3,
      chapters
    );
    await wait(page, 3200);
    await smoothScrollTo(page, '.journal-body', 130);
    await wait(page, 5000);
    await smoothScrollTo(page, '.journal-related', 140);
    await wait(page, 3500);
  }

  await openDemoPage(page, '/pages/story.html');
  await setChapter(page, '18', 'The kitchen story', 'A point of view, three values, and the room.', 94, chapters);
  await wait(page, 3200);
  await smoothScrollTo(page, '.values-list', 120);
  await wait(page, 3600);
  await smoothScrollTo(page, '.story-split', 120);
  await wait(page, 3000);
  await page.screenshot({ path: path.join(STILLS_DIR, '11-demo-story.jpg'), type: 'jpeg', quality: 85 });
  await smoothScrollTo(page, '.page-cta', 120);
  await wait(page, 2000);

  await openDemoPage(page, '/pages/visit.html');
  await setChapter(page, '19', 'Plan a visit', 'Hours, address, walk-in notes, and the neighborhood map.', 96, chapters);
  await wait(page, 3200);
  await smoothScrollTo(page, '.visit-grid', 120);
  await wait(page, 3200);
  await smoothScrollTo(page, '.visit-map', 120);
  await wait(page, 4200);
  await page.screenshot({ path: path.join(STILLS_DIR, '12-demo-visit.jpg'), type: 'jpeg', quality: 85 });
  await smoothScrollTo(page, '.site-footer', 120);
  await wait(page, 1800);

  await openDemoPage(page, '/pages/menu.html');
  await setChapter(page, '20', 'Build the tray', 'Quantities, totals, clear, and checkout from the menu.', 98, chapters);
  await wait(page, 1600);
  await smoothScrollTo(page, '#catalog-grid', 120);
  await clickAt(page, page.locator('[data-item-id="truffle-mushroom-ramen"] [data-add-tray]'));
  await clickAt(page, page.locator('[data-item-id="brioche-berry-pancakes"] [data-add-tray]'));
  await clickAt(page, page.locator('[data-open-tray]'));
  await wait(page, 900);
  markSound('pop');
  await clickAt(page, page.locator('[data-tray-inc="truffle-mushroom-ramen"]'));
  await wait(page, 800);
  await page.screenshot({ path: path.join(STILLS_DIR, '13-demo-tray.jpg'), type: 'jpeg', quality: 85 });
  await clickAt(page, page.locator('[data-checkout-tray]'));
  await wait(page, 900);
  markSound('success');
  await wait(page, 2200);

  await openDemoPage(page, '/');
  await setChapter(page, '21', 'Close the loop', 'Kitchen hours, creator credit, and the dark footer.', 100, chapters);
  await wait(page, 2600);
  await smoothScrollTo(page, '.kitchen-notes', 80);
  await wait(page, 3000);
  await smoothScrollTo(page, '.site-footer', 120);
  await wait(page, 3600);
  await page.screenshot({ path: path.join(STILLS_DIR, '14-demo-close.jpg'), type: 'jpeg', quality: 85 });
  await fadeOut(page);
}

async function recordDeck(page, chapters) {
  await page.goto(`file://${DECK_PATH}`, { waitUntil: 'load' });
  await waitForPageReady(page);
  const count = await page.evaluate(() => window.deckLength);
  for (let index = 0; index < count; index += 1) {
    await page.evaluate((slideIndex) => window.showSlide(slideIndex), index);
    markSound('slide');
    await wait(page, 750);
    await page.screenshot({
      path: path.join(SLIDES_DIR, `${String(index + 1).padStart(2, '0')}.jpg`),
      type: 'jpeg',
      quality: 85,
    });
    const title = await page.evaluate(
      (slideIndex) => document.querySelectorAll('[data-slide]')[slideIndex].querySelector('.slide-title').textContent,
      index
    );
    chapters.push({
      time: Number(((Date.now() - chapters.startedAt) / 1000).toFixed(1)),
      title: `Review: ${title.trim()}`,
      subtitle: `Deck slide ${index + 1} of ${count}`,
    });
    await wait(page, DECK_DURATIONS[index] - 750);
  }
}

function hostBudget() {
  const result = spawnSync(
    'bash',
    ['-lc', 'source scripts/sh/host-budget.sh >/dev/null; echo "$CONTAINER_CPUS $CONTAINER_MEM_MB"'],
    { cwd: ROOT, encoding: 'utf8' }
  );
  if (result.status !== 0) throw new Error(result.stderr || 'Unable to compute host budget');
  const [cpus, memoryMb] = result.stdout.trim().split(/\s+/).map(Number);
  if (!cpus || !memoryMb) throw new Error('Host budget returned invalid values');
  return { cpus, memoryMb };
}

function buildSoundtrack(duration, audioPath) {
  const eventsPath = path.join(TMP_DIR, 'sound-events.json');
  fs.writeFileSync(
    eventsPath,
    `${JSON.stringify({ events: SOUND_EVENTS, offset: 0.35 }, null, 2)}\n`
  );
  const result = spawnSync(
    'python3',
    [path.join(ROOT, 'scripts/review/build-soundtrack.py'), eventsPath, String(duration), audioPath],
    { cwd: ROOT, stdio: 'inherit' }
  );
  if (result.status !== 0) throw new Error('Soundtrack synthesis failed');
}

function renderFinalVideo(rawPath, duration, audioPath, finalPath) {
  const budget = hostBudget();
  const targetDuration = Math.max(duration, 610);
  const padSeconds = Math.max(0, targetDuration - duration);
  const audioBudgetKbps = 64;
  const sizeBudgetKbps = (80 * 1024 * 8);
  const videoKbps = Math.max(
    600,
    Math.min(1200, Math.floor(sizeBudgetKbps / targetDuration - audioBudgetKbps))
  );
  const relative = (value) => path.relative(ROOT, value);
  const filter =
    padSeconds > 0
      ? ['-vf', `tpad=stop_mode=clone:stop_duration=${padSeconds.toFixed(2)}`]
      : [];

  const args = [
    'run',
    '--rm',
    '--cpus',
    String(budget.cpus),
    '--memory',
    `${budget.memoryMb}m`,
    '--memory-swap',
    `${budget.memoryMb}m`,
    '--security-opt',
    'no-new-privileges',
    '-v',
    `${ROOT}:/work`,
    '-w',
    '/work',
    FFMPEG_IMAGE,
    '-y',
    '-i',
    relative(rawPath),
    '-i',
    relative(audioPath),
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    ...filter,
    '-c:v',
    'libvpx-vp9',
    '-b:v',
    `${videoKbps}k`,
    '-minrate',
    `${videoKbps}k`,
    '-maxrate',
    `${videoKbps}k`,
    '-bufsize',
    `${videoKbps * 2}k`,
    '-deadline',
    'realtime',
    '-cpu-used',
    '5',
    '-row-mt',
    '1',
    '-g',
    '240',
    '-c:a',
    'libopus',
    '-b:a',
    '64k',
    '-ac',
    '1',
    '-t',
    targetDuration.toFixed(2),
    '-shortest',
    relative(finalPath),
  ];

  console.log(`[video] Encoding ${targetDuration.toFixed(1)}s at ${videoKbps}kbps with ${budget.cpus} CPUs / ${budget.memoryMb}MB`);
  const result = spawnSync('docker', args, { cwd: ROOT, stdio: 'inherit' });
  if (result.status !== 0) throw new Error('FFmpeg render failed');
}

async function main() {
  await fsp.mkdir(OUTPUT_DIR, { recursive: true });
  await fsp.rm(TMP_DIR, { recursive: true, force: true });
  await fsp.mkdir(TMP_DIR, { recursive: true });
  await fsp.mkdir(SLIDES_DIR, { recursive: true });
  await fsp.mkdir(STILLS_DIR, { recursive: true });

  const health = await fetch(`${BASE_URL}/healthz`).catch(() => null);
  if (!health?.ok) {
    throw new Error(`Catalog is not reachable at ${BASE_URL}. Run ./scripts/sh/deploy.sh first.`);
  }

  const heroImage = fs.readFileSync(path.join(ROOT, 'assets/images/food/brioche-berry-pancakes.png')).toString('base64');
  await fsp.writeFile(COVER_PATH, buildCoverHtml(`data:image/png;base64,${heroImage}`));
  await fsp.writeFile(DECK_PATH, buildDeckHtml());

  const browser = await chromium.launch({
    args: ['--force-device-scale-factor=1', '--hide-scrollbars'],
  });
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    bypassCSP: true,
    recordVideo: { dir: TMP_DIR, size: VIEWPORT },
  });
  const page = await context.newPage();
  const video = page.video();
  const chapters = [];
  chapters.startedAt = Date.now();
  RECORDING_STARTED_AT = chapters.startedAt;

  try {
    await recordCover(page, chapters);
    await recordDemo(page, chapters);
    await recordDeck(page, chapters);
  } finally {
    await context.close();
    await browser.close();
  }

  const rawVideoPath = await video.path();
  const rawCopyPath = path.join(TMP_DIR, 'raw-review.webm');
  await fsp.copyFile(rawVideoPath, rawCopyPath);

  const duration = probeDuration(rawCopyPath);
  if (!duration) throw new Error('Unable to determine the recorded video duration');
  const audioPath = path.join(TMP_DIR, 'review-audio.wav');
  const finalPath = path.join(TMP_DIR, 'final-review.webm');
  buildSoundtrack(Math.max(duration, 610), audioPath);
  renderFinalVideo(rawCopyPath, duration, audioPath, finalPath);
  await fsp.copyFile(finalPath, VIDEO_PATH);
  const chapterPayload = {
    title: 'Crumb & Co. product and code review',
    video: 'docs/review/crumb-and-co-review.webm',
    poster: 'docs/review/crumb-and-co-review-poster.jpg',
    duration_seconds: duration,
    chapters,
  };
  await fsp.writeFile(CHAPTERS_PATH, `${JSON.stringify(chapterPayload, null, 2)}\n`);

  if (!KEEP_TEMP) await fsp.rm(TMP_DIR, { recursive: true, force: true });

  const sizeMb = (fs.statSync(VIDEO_PATH).size / (1024 * 1024)).toFixed(1);
  console.log('[OK] Review video:', VIDEO_PATH);
  console.log('[OK] Poster:', POSTER_PATH);
  console.log('[OK] Chapters:', CHAPTERS_PATH);
  console.log(`[OK] Duration: ${duration ? duration.toFixed(1) + 's' : 'unknown'}; size: ${sizeMb}MB`);
  if (KEEP_TEMP) console.log('[OK] Temp review assets kept at', TMP_DIR);
}

main().catch((error) => {
  console.error('[x]', error);
  process.exit(1);
});
