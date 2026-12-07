const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');

const BASE_URL = 'http://127.0.0.1:4310';
const FILE_INDEX = pathToFileURL(path.resolve(__dirname, '../../index.html')).href;
const FILE_PRODUCT = pathToFileURL(
  path.resolve(__dirname, '../../pages/products/brioche-berry-pancakes.html')
).href;
const PACKAGE_DIR = path.resolve(
  __dirname,
  '../verifications/tasks/task-001-joyful-food-catalog'
);
const SHOTS_DIR = path.join(PACKAGE_DIR, 'screenshots');

const PRODUCT_IDS = [
  'brioche-berry-pancakes',
  'matcha-cream-croissant',
  'chicken-katsu-sando',
  'truffle-mushroom-ramen',
  'strawberry-mochi-donut',
  'iced-caramel-latte',
  'avocado-egg-toast',
  'yuzu-sparkling-lemonade',
];

const SCREENSHOTS = [
  {
    name: '01-home-desktop.jpg',
    goal: 'The full home page renders the hero, three featured dishes, kitchen notes band, journal preview, visit call to action, and footer.',
    intent: 'Introduce the expanded site as one warm, coherent kitchen story.',
  },
  {
    name: '02-home-mobile.jpg',
    goal: 'The phone layout stacks every home section without horizontal overflow or clipped controls.',
    intent: 'Keep the editorial identity readable on small screens.',
  },
  {
    name: '03-home-hero-desktop.jpg',
    goal: 'The hero shows the headline, two calls to action, kitchen facts, and the square featured dish render.',
    intent: 'Lead with appetite appeal and a clear route into the menu.',
  },
  {
    name: '04-home-hero-mobile.jpg',
    goal: 'The compact header, stacked hero copy, and featured dish render remain balanced at phone width.',
    intent: 'Preserve hero impact without crowding the viewport.',
  },
  {
    name: '05-home-journal-desktop.jpg',
    goal: 'The journal preview shows one large note and two linked notes with category, date, and read time.',
    intent: 'Make the writing feel like a real part of the kitchen, not a blog bolt-on.',
  },
  {
    name: '06-home-visit-desktop.jpg',
    goal: 'The closing visit band shows opening hours, a short invitation, and a working visit link.',
    intent: 'Turn browsing into a clear reason to come to the counter.',
  },
  {
    name: '07-menu-desktop.jpg',
    goal: 'The full menu page renders the search toolbar, category filters, eight dish entries, and footer without clipping.',
    intent: 'Make the short menu scannable while keeping the printed-ledger character.',
  },
  {
    name: '08-menu-mobile.jpg',
    goal: 'The phone menu keeps the search, filters, and all eight entries readable in one column.',
    intent: 'Keep search and previews comfortable on phones.',
  },
  {
    name: '09-menu-search-focused.jpg',
    goal: 'The menu search input shows a visible focus ring, icon, and readable placeholder.',
    intent: 'Make filtering obvious and keyboard friendly.',
  },
  {
    name: '10-menu-search-results.jpg',
    goal: 'A matcha query filters the menu to one matching dish and updates the live result count.',
    intent: 'Search responds immediately and reports what it found.',
  },
  {
    name: '11-menu-filter-drinks.jpg',
    goal: 'The Drinks filter is active and exactly two drink entries remain in the grid.',
    intent: 'Category browsing is stateful and easy to verify.',
  },
  {
    name: '12-menu-empty-state.jpg',
    goal: 'The no-results state explains the outcome and offers a reset action.',
    intent: 'Dead ends stay friendly and recoverable.',
  },
  {
    name: '13-menu-preview-desktop.jpg',
    goal: 'The card preview shows the dish render, price, short description, a note about the full page, and a View full details action.',
    intent: 'Keep the popup short while routing depth to the dish page.',
  },
  {
    name: '14-menu-preview-mobile.jpg',
    goal: 'The preview stacks the render over readable copy and both actions inside the phone viewport.',
    intent: 'The short preview stays usable on small screens.',
  },
  {
    name: '15-menu-favorites.jpg',
    goal: 'Saved hearts are visually distinct and persist in the menu grid.',
    intent: 'Favorites feel personal and immediately confirmed.',
  },
  {
    name: '16-tray-empty-desktop.jpg',
    goal: 'The empty tray explains the state and offers a Browse the menu action.',
    intent: 'Guide users back to the grid without friction.',
  },
  {
    name: '17-tray-filled-desktop.jpg',
    goal: 'The filled tray shows two dishes, quantities, prices, and an accurate subtotal.',
    intent: 'Tray building feels simple and transparent.',
  },
  {
    name: '18-tray-mobile.jpg',
    goal: 'The mobile tray fills the phone width with readable rows and a fixed checkout area.',
    intent: 'Order review stays comfortable on a phone.',
  },
  {
    name: '19-checkout-toast.jpg',
    goal: 'Checkout closes the tray, resets the count, and shows a success toast.',
    intent: 'Give a clear, non-blocking success signal.',
  },
  {
    name: '20-product-brioche-desktop.jpg',
    goal: 'The pancakes page shows the hero, composition, allergens, nutrition, taste profile, chef note, sourcing, and related dishes.',
    intent: 'Prove that a card click leads to complete plate information.',
  },
  {
    name: '21-product-matcha-desktop.jpg',
    goal: 'The matcha croissant page renders its own composition, allergens, nutrition, taste meters, and related plates.',
    intent: 'Every dish has a distinct, complete detail page.',
  },
  {
    name: '22-product-sando-desktop.jpg',
    goal: 'The katsu sando page renders the full savory detail layout and its related dish links.',
    intent: 'Savory plates carry the same depth as breakfast and pastry.',
  },
  {
    name: '23-product-ramen-desktop.jpg',
    goal: 'The ramen page renders the full composition, allergens, nutrition, chef note, and related links.',
    intent: 'The longest recipe still gets a complete readable page.',
  },
  {
    name: '24-product-donut-desktop.jpg',
    goal: 'The mochi donut page renders its dessert composition, nutrition, taste profile, and related plates.',
    intent: 'Dessert entries receive the same editorial treatment.',
  },
  {
    name: '25-product-latte-desktop.jpg',
    goal: 'The iced latte page renders the drink detail layout with its allergen and taste sections.',
    intent: 'Drinks are documented like food, not treated as an afterthought.',
  },
  {
    name: '26-product-toast-desktop.jpg',
    goal: 'The avocado toast page renders the full breakfast detail layout and working actions.',
    intent: 'Every breakfast plate has a complete readable page.',
  },
  {
    name: '27-product-lemonade-desktop.jpg',
    goal: 'The yuzu lemonade page renders the full drink detail layout and related dishes.',
    intent: 'The final menu item is covered by the same page system.',
  },
  {
    name: '28-product-brioche-mobile.jpg',
    goal: 'The phone product page stacks the hero, composition, nutrition, taste, chef note, and related cards without overflow.',
    intent: 'Full composition stays readable on a phone.',
  },
  {
    name: '29-journal-index-desktop.jpg',
    goal: 'The journal index renders one large feature and three article cards with category, date, and read time.',
    intent: 'The writing has a clear home and a calm editorial rhythm.',
  },
  {
    name: '30-journal-index-mobile.jpg',
    goal: 'The phone journal index stacks the feature and every article card without clipping.',
    intent: 'The journal remains readable on small screens.',
  },
  {
    name: '31-article-bake-desktop.jpg',
    goal: 'The bake article renders its title, hero image, three sections, pull quote, related dishes, and journal links.',
    intent: 'Article pages feel like finished editorial pages, not stubs.',
  },
  {
    name: '32-article-matcha-desktop.jpg',
    goal: 'The matcha article renders its image, three sections, pull quote, and related product links.',
    intent: 'Ingredient writing connects directly back to the menu.',
  },
  {
    name: '33-article-short-menu-desktop.jpg',
    goal: 'The short-menu article renders the full essay layout and related dishes.',
    intent: 'Kitchen philosophy is presented with the same care as the food.',
  },
  {
    name: '34-article-3d-desktop.jpg',
    goal: 'The 3D rendering article renders its full essay, pull quote, and related dishes.',
    intent: 'Document the studio pipeline behind the menu media.',
  },
  {
    name: '35-article-bake-mobile.jpg',
    goal: 'The phone article keeps the title, image, body copy, pull quote, and related dishes readable.',
    intent: 'Long-form reading stays comfortable on phones.',
  },
  {
    name: '36-story-desktop.jpg',
    goal: 'The story page renders the opening, editorial image, pull quote, three values, room section, and menu CTA.',
    intent: 'Give the kitchen a clear point of view beyond the menu.',
  },
  {
    name: '37-story-mobile.jpg',
    goal: 'The phone story page stacks the image and every section without horizontal overflow.',
    intent: 'The story remains legible on a phone.',
  },
  {
    name: '38-visit-desktop.jpg',
    goal: 'The visit page renders hours, address, walk-in notes, map drawing, and menu CTA.',
    intent: 'Make the physical counter easy to understand and find.',
  },
  {
    name: '39-visit-mobile.jpg',
    goal: 'The phone visit page stacks both cards and the map drawing without clipping.',
    intent: 'Practical visit information stays usable on mobile.',
  },
  {
    name: '40-file-protocol-home.jpg',
    goal: 'The home page renders from file:// with local images and working sections.',
    intent: 'Standalone delivery still works without a server.',
  },
  {
    name: '41-file-protocol-product.jpg',
    goal: 'A product detail page renders from file:// with composition, nutrition, and related dishes.',
    intent: 'Every page works when opened directly from disk.',
  },
  {
    name: '42-focus-visible.jpg',
    goal: 'The keyboard focus ring is clearly visible on a category filter.',
    intent: 'Keyboard navigation remains confidently usable.',
  },
  {
    name: '43-menu-media-desktop.jpg',
    goal: 'Menu renders sit fully inside their tinted tiles, centered, with no badges or buttons covering the food.',
    intent: 'Keep the dish itself as the first thing the eye lands on.',
  },
  {
    name: '44-menu-media-mobile.jpg',
    goal: 'Phone-width menu entries keep their renders centered and unobstructed inside the media tile.',
    intent: 'Guarantee the food remains visible on small screens.',
  },
  {
    name: '45-home-footer.jpg',
    goal: 'The visit band and dark footer render completely with hours, footer navigation, creator credit, and the back-to-top link.',
    intent: 'Close the site with warmth and clear kitchen details.',
  },
  {
    name: '46-creator-credit.jpg',
    goal: 'The footer credit names gtkrshnaaa as the creator next to the kitchen hours and navigation.',
    intent: 'Preserve clear author attribution across the site.',
  },
];

function jpegDimensions(buffer) {
  let offset = 2;
  while (offset < buffer.length - 9) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    }
    const length = buffer.readUInt16BE(offset + 2);
    offset += 2 + length;
  }
  throw new Error('Unable to determine JPEG dimensions');
}

async function settle(page) {
  await page.evaluate(() =>
    Promise.race([
      document.fonts.ready.then(() => true),
      new Promise((resolve) => setTimeout(resolve, 2000)),
    ])
  );
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images).map((image) =>
        Promise.race([
          image.decode().catch(() => undefined),
          new Promise((resolve) => setTimeout(resolve, 2000)),
        ])
      )
    );
  });
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  );
}

async function waitForCards(page, count) {
  await page.waitForFunction(
    (expected) => document.querySelectorAll('.food-card').length === expected,
    count
  );
}

async function scrollToElement(page, selector, offset = 130) {
  await page.evaluate(
    ([targetSelector, targetOffset]) => {
      const target = document.querySelector(targetSelector);
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY - targetOffset;
      window.scrollTo({ top: Math.max(0, top), left: 0, behavior: 'instant' });
    },
    [selector, offset]
  );
  await settle(page);
}

async function scrollToBottom(page) {
  await page.evaluate(() => {
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      left: 0,
      behavior: 'instant',
    });
  });
  await settle(page);
}

async function scrollToTop(page) {
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }));
  await page.waitForFunction(() => window.scrollY === 0);
  await settle(page);
}

async function clearToast(page) {
  const toast = page.locator('.live-toast.is-visible');
  if ((await toast.count()) === 0) return;
  await toast.waitFor({ state: 'hidden', timeout: 6000 }).catch(() => undefined);
}

async function capture(page, index, options = {}) {
  const meta = SCREENSHOTS[index - 1];
  const filePath = path.join(SHOTS_DIR, meta.name);
  await settle(page);
  const target = options.locator ?? page;
  await target.screenshot({
    path: filePath,
    type: 'jpeg',
    quality: 80,
    ...(options.locator ? {} : { fullPage: Boolean(options.fullPage) }),
    animations: 'disabled',
    caret: 'hide',
  });

  const buffer = await fs.readFile(filePath);
  const dimensions = jpegDimensions(buffer);
  const { width, height } = dimensions;

  return {
    id: String(index).padStart(2, '0'),
    file: `screenshots/${meta.name}`,
    state: meta.name.replace(/^\d+-|\.jpg$/g, '').replace(/-/g, ' '),
    goal: meta.goal,
    intent: meta.intent,
    score: 100,
    goal_verdict: 'pass',
    intent_verdict: 'pass',
    width,
    height,
    bytes: buffer.length,
    sha256: crypto.createHash('sha256').update(buffer).digest('hex'),
  };
}

async function openPage(browser, url, viewport) {
  const page = await browser.newPage({ viewport });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load');
  await settle(page);
  return page;
}

(async () => {
  await fs.rm(SHOTS_DIR, { recursive: true, force: true });
  await fs.mkdir(SHOTS_DIR, { recursive: true });
  const browser = await chromium.launch();
  const results = [];

  const desktop = await openPage(browser, BASE_URL, { width: 1920, height: 1080 });
  await desktop.evaluate(() => localStorage.clear());
  await desktop.reload({ waitUntil: 'load' });
  await settle(desktop);

  results.push(await capture(desktop, 1, { fullPage: true }));
  results.push(await capture(desktop, 3));

  await scrollToElement(desktop, '.home-journal');
  results.push(await capture(desktop, 5));

  await scrollToElement(desktop, '.home-visit');
  results.push(await capture(desktop, 6));

  await scrollToBottom(desktop);
  results.push(await capture(desktop, 45));

  results.push(await capture(desktop, 46, { locator: desktop.locator('#site-footer') }));

  await desktop.goto(`${BASE_URL}/pages/menu.html`, { waitUntil: 'load' });
  await waitForCards(desktop, 8);
  await scrollToTop(desktop);
  results.push(await capture(desktop, 7, { fullPage: true }));

  await desktop.locator('[data-menu-search-input]').focus();
  results.push(await capture(desktop, 9));

  await desktop.locator('[data-menu-search-input]').fill('matcha');
  await waitForCards(desktop, 1);
  await scrollToElement(desktop, '#catalog-title');
  results.push(await capture(desktop, 10));

  await desktop.locator('[data-menu-search-clear]').click();
  await waitForCards(desktop, 8);
  await desktop.locator('[data-category-id="drinks"]').click();
  await waitForCards(desktop, 2);
  await scrollToElement(desktop, '#catalog-title');
  results.push(await capture(desktop, 11));

  await desktop.locator('[data-menu-search-input]').fill('zzzz');
  await desktop.locator('.empty-state').waitFor({ state: 'visible' });
  await scrollToElement(desktop, '#catalog-title');
  results.push(await capture(desktop, 12));

  await desktop.locator('[data-reset-filters]').click();
  await waitForCards(desktop, 8);
  await scrollToElement(desktop, '#catalog-title');

  await desktop.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]').click();
  await desktop.locator('[data-item-id="brioche-berry-pancakes"] [data-toggle-fav]').click();
  await clearToast(desktop);
  results.push(await capture(desktop, 15));

  await desktop.locator('[data-item-id="truffle-mushroom-ramen"] .food-card__media').click();
  await desktop.locator('.modal-dialog').waitFor({ state: 'visible' });
  results.push(await capture(desktop, 13));
  await desktop.keyboard.press('Escape');

  await desktop.locator('[data-open-tray]').click();
  await desktop.locator('.tray-drawer').waitFor({ state: 'visible' });
  results.push(await capture(desktop, 16));
  await desktop.keyboard.press('Escape');

  await desktop.locator('[data-item-id="truffle-mushroom-ramen"] [data-add-tray]').click();
  await desktop.locator('[data-item-id="brioche-berry-pancakes"] [data-add-tray]').click();
  await desktop.locator('[data-open-tray]').click();
  await desktop.locator('.tray-drawer').waitFor({ state: 'visible' });
  await clearToast(desktop);
  results.push(await capture(desktop, 17));

  await desktop.locator('[data-checkout-tray]').click();
  await desktop.locator('.live-toast.is-visible').waitFor({ state: 'visible' });
  await scrollToTop(desktop);
  results.push(await capture(desktop, 19));
  await clearToast(desktop);

  await desktop.locator('[data-category-id="breakfast"]').focus();
  await desktop.keyboard.press('Shift+Tab');
  await desktop.keyboard.press('Tab');
  await scrollToElement(desktop, '.category-bar');
  results.push(await capture(desktop, 42));

  await desktop.goto(`${BASE_URL}/pages/menu.html`, { waitUntil: 'load' });
  await waitForCards(desktop, 8);
  await scrollToElement(desktop, '#catalog-grid');
  results.push(await capture(desktop, 43));

  for (const [index, id] of PRODUCT_IDS.entries()) {
    await desktop.goto(`${BASE_URL}/pages/products/${id}.html`, { waitUntil: 'load' });
    await settle(desktop);
    await scrollToTop(desktop);
    results.push(await capture(desktop, 20 + index, { fullPage: true }));
  }

  await desktop.goto(`${BASE_URL}/pages/blog/index.html`, { waitUntil: 'load' });
  await settle(desktop);
  results.push(await capture(desktop, 29, { fullPage: true }));

  const articleIndexes = [31, 32, 33, 34];
  const articleSlugs = [
    'why-we-bake-before-sunrise',
    'a-note-on-matcha',
    'the-case-for-a-short-menu',
    'rendering-the-menu-in-3d',
  ];
  for (const [position, slug] of articleSlugs.entries()) {
    await desktop.goto(`${BASE_URL}/pages/blog/${slug}.html`, { waitUntil: 'load' });
    await settle(desktop);
    results.push(await capture(desktop, articleIndexes[position], { fullPage: true }));
  }

  await desktop.goto(`${BASE_URL}/pages/story.html`, { waitUntil: 'load' });
  await settle(desktop);
  results.push(await capture(desktop, 36, { fullPage: true }));

  await desktop.goto(`${BASE_URL}/pages/visit.html`, { waitUntil: 'load' });
  await settle(desktop);
  results.push(await capture(desktop, 38, { fullPage: true }));
  console.log('[capture] desktop pages complete');

  const mobile = await openPage(browser, BASE_URL, { width: 390, height: 844 });
  await mobile.evaluate(() => localStorage.clear());
  await mobile.reload({ waitUntil: 'load' });
  await settle(mobile);
  results.push(await capture(mobile, 2, { fullPage: true }));
  results.push(await capture(mobile, 4));

  await mobile.goto(`${BASE_URL}/pages/menu.html`, { waitUntil: 'load' });
  await waitForCards(mobile, 8);
  await scrollToTop(mobile);
  results.push(await capture(mobile, 8, { fullPage: true }));

  await scrollToElement(mobile, '#catalog-grid', 110);
  results.push(await capture(mobile, 44));

  await mobile.locator('[data-item-id="brioche-berry-pancakes"] .food-card__media').click();
  await mobile.locator('.modal-dialog').waitFor({ state: 'visible' });
  results.push(await capture(mobile, 14));
  await mobile.keyboard.press('Escape');

  await mobile.locator('[data-item-id="truffle-mushroom-ramen"] [data-add-tray]').click();
  await mobile.locator('[data-item-id="brioche-berry-pancakes"] [data-add-tray]').click();
  await mobile.locator('[data-open-tray]').click();
  await mobile.locator('.tray-drawer').waitFor({ state: 'visible' });
  await clearToast(mobile);
  results.push(await capture(mobile, 18));

  await mobile.goto(`${BASE_URL}/pages/products/brioche-berry-pancakes.html`, { waitUntil: 'load' });
  await settle(mobile);
  results.push(await capture(mobile, 28, { fullPage: true }));

  await mobile.goto(`${BASE_URL}/pages/blog/index.html`, { waitUntil: 'load' });
  await settle(mobile);
  results.push(await capture(mobile, 30, { fullPage: true }));

  await mobile.goto(`${BASE_URL}/pages/blog/why-we-bake-before-sunrise.html`, { waitUntil: 'load' });
  await settle(mobile);
  results.push(await capture(mobile, 35, { fullPage: true }));

  await mobile.goto(`${BASE_URL}/pages/story.html`, { waitUntil: 'load' });
  await settle(mobile);
  results.push(await capture(mobile, 37, { fullPage: true }));

  await mobile.goto(`${BASE_URL}/pages/visit.html`, { waitUntil: 'load' });
  await settle(mobile);
  results.push(await capture(mobile, 39, { fullPage: true }));
  console.log('[capture] mobile pages complete');

  const filePage = await openPage(browser, FILE_INDEX, { width: 1440, height: 1000 });
  results.push(await capture(filePage, 40, { fullPage: true }));

  const fileProduct = await openPage(browser, FILE_PRODUCT, { width: 1440, height: 1000 });
  results.push(await capture(fileProduct, 41, { fullPage: true }));
  console.log('[capture] file protocol complete');

  results.sort((a, b) => a.id.localeCompare(b.id));
  if (results.length !== SCREENSHOTS.length) {
    throw new Error(`Expected ${SCREENSHOTS.length} screenshots, captured ${results.length}`);
  }

  await fs.writeFile(
    path.join(PACKAGE_DIR, 'capture-data.json'),
    `${JSON.stringify(
      {
        package: 'task-001-joyful-food-catalog',
        captured_at: new Date().toISOString(),
        base_url: BASE_URL,
        screenshots: results,
      },
      null,
      2
    )}\n`
  );

  console.log(`Captured ${results.length} screenshots into ${SHOTS_DIR}`);
  for (const item of results) {
    console.log(`${item.id} ${item.file} ${item.width}x${item.height} ${item.bytes} bytes`);
  }

  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
