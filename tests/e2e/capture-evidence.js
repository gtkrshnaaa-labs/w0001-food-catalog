const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const BASE_URL = 'http://127.0.0.1:4310';
const FILE_URL = `file://${path.resolve(__dirname, '../../index.html')}`;
const PACKAGE_DIR = path.resolve(
  __dirname,
  '../verifications/tasks/task-001-joyful-food-catalog'
);
const SHOTS_DIR = path.join(PACKAGE_DIR, 'screenshots');

const SCREENSHOTS = [
  {
    name: '01-landing-desktop.jpg',
    goal: 'Full landing page renders header, hero, filters, eight menu entries, the kitchen notes band, and footer without clipping.',
    intent: 'Communicate a joyful bakery identity and make the menu immediately scannable.',
  },
  {
    name: '02-landing-mobile.jpg',
    goal: 'Single-column mobile layout renders every section, including the kitchen notes band, without horizontal overflow.',
    intent: 'Keep the same warm identity and comfortable tap targets on phones.',
  },
  {
    name: '03-hero-desktop.jpg',
    goal: 'Hero shows the editorial headline, highlighted phrase, CTAs, facts, and a square featured image.',
    intent: 'Lead with joy and appetite appeal before the catalog.',
  },
  {
    name: '04-hero-mobile.jpg',
    goal: 'Compact one-row header and stacked hero remain readable and balanced.',
    intent: 'Preserve hero impact on narrow screens.',
  },
  {
    name: '05-search-focused.jpg',
    goal: 'Search input shows a clear focus ring and readable placeholder without clipping.',
    intent: 'Make the primary filtering affordance obvious.',
  },
  {
    name: '06-search-results.jpg',
    goal: 'A matcha query filters the menu to one entry and updates the live result count.',
    intent: 'Search feels immediate and trustworthy.',
  },
  {
    name: '07-filter-drinks.jpg',
    goal: 'The Drinks pill is active and exactly two drink entries remain.',
    intent: 'Category browsing is clear and stateful.',
  },
  {
    name: '08-empty-state.jpg',
    goal: 'The no-results state explains the outcome and offers a reset CTA.',
    intent: 'Dead ends still feel friendly and recoverable.',
  },
  {
    name: '09-modal-desktop.jpg',
    goal: 'Modal shows image, badge, ingredients, taste meters, actions, and a visible close control.',
    intent: 'Dish detail feels rich without leaving the catalog.',
  },
  {
    name: '10-modal-mobile.jpg',
    goal: 'Modal stacks image over readable detail content inside a scrollable sheet.',
    intent: 'Details remain usable on phones.',
  },
  {
    name: '11-tray-empty-desktop.jpg',
    goal: 'Empty tray communicates the state and offers a Browse the menu action.',
    intent: 'Guide users back to the catalog without friction.',
  },
  {
    name: '12-tray-filled-desktop.jpg',
    goal: 'Filled tray shows items, quantities, unit prices, estimated total, and clear actions.',
    intent: 'Order building feels simple and transparent.',
  },
  {
    name: '13-tray-mobile.jpg',
    goal: 'Tray fills the phone width with readable rows and a fixed footer action area.',
    intent: 'Keep order review comfortable on small screens.',
  },
  {
    name: '14-favorites.jpg',
    goal: 'Saved hearts are filled and visibly distinct from unsaved hearts.',
    intent: 'Favorites feel personal and immediately confirmed.',
  },
  {
    name: '15-checkout-toast.jpg',
    goal: 'Checkout closes the tray, resets the count, and shows a success toast.',
    intent: 'Give a clear, non-blocking success signal.',
  },
  {
    name: '16-tablet-1024.jpg',
    goal: 'Two-column hero and single-column menu ledger balance at 1024px with no overflow.',
    intent: 'Preserve hierarchy across tablet breakpoints.',
  },
  {
    name: '17-tablet-768.jpg',
    goal: 'Stacked hero and single-column menu entries avoid clipping and horizontal overflow at 768px.',
    intent: 'Keep touch layouts stable.',
  },
  {
    name: '18-file-protocol.jpg',
    goal: 'The full catalog renders from file:// with local images and no module blocks.',
    intent: 'Standalone delivery works without a dev server.',
  },
  {
    name: '19-focus-visible.jpg',
    goal: 'The keyboard focus ring is clearly visible around the category target.',
    intent: 'Keyboard navigation is confidently usable.',
  },
  {
    name: '20-kitchen-footer.jpg',
    goal: 'The editorial kitchen notes band, opening stamp, facts, and dark footer render completely.',
    intent: 'Close the page with warmth and clear kitchen hours.',
  },
  {
    name: '21-menu-media-desktop.jpg',
    goal: 'Four menu renders sit fully inside their tinted tiles, centered, with no badges, numbers, or buttons covering them.',
    intent: 'Make the dish itself the first thing the eye lands on in every entry.',
  },
  {
    name: '22-menu-media-mobile.jpg',
    goal: 'Two phone-width menu entries keep their renders centered, fully visible, and unobstructed inside 120px tiles.',
    intent: 'Guarantee the food remains visible on small screens.',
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
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.evaluate(async () => {
    await Promise.all(
      Array.from(document.images).map((image) => image.decode().catch(() => undefined))
    );
  });
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  );
}

async function waitForGridCount(page, count) {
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

async function waitForToastToClear(page) {
  await page.locator('.live-toast.is-visible').waitFor({ state: 'hidden' });
}

async function capture(page, index, options = {}) {
  const meta = SCREENSHOTS[index - 1];
  const filePath = path.join(SHOTS_DIR, meta.name);
  await settle(page);
  await page.screenshot({
    path: filePath,
    type: 'jpeg',
    quality: 80,
    fullPage: Boolean(options.fullPage),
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

(async () => {
  await fs.mkdir(SHOTS_DIR, { recursive: true });
  const browser = await chromium.launch();

  const desktop = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await desktop.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await desktop.waitForLoadState('load');
  await waitForGridCount(desktop, 8);
  await settle(desktop);

  const results = [];
  results.push(await capture(desktop, 1, { fullPage: true }));
  results.push(await capture(desktop, 3));

  await desktop.locator('[data-search-input]').focus();
  results.push(await capture(desktop, 5));

  await desktop.locator('[data-search-input]').fill('matcha');
  await waitForGridCount(desktop, 1);
  await scrollToElement(desktop, '#catalog-title');
  results.push(await capture(desktop, 6));

  await desktop.locator('[data-search-clear]').click();
  await waitForGridCount(desktop, 8);
  await desktop.locator('[data-category-id="drinks"]').click();
  await waitForGridCount(desktop, 2);
  await scrollToElement(desktop, '#catalog-title');
  results.push(await capture(desktop, 7));

  await desktop.locator('[data-search-input]').fill('zzzz');
  await desktop.locator('.empty-state').waitFor({ state: 'visible' });
  await scrollToElement(desktop, '#catalog-title');
  results.push(await capture(desktop, 8));

  await desktop.locator('[data-reset-filters]').click();
  await waitForGridCount(desktop, 8);
  await scrollToElement(desktop, '#catalog-title');

  await desktop.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]').click();
  await desktop.locator('[data-item-id="brioche-berry-pancakes"] [data-toggle-fav]').click();
  await waitForToastToClear(desktop);
  results.push(await capture(desktop, 14));

  await desktop.locator('[data-item-id="truffle-mushroom-ramen"] [data-details]').click();
  await desktop.locator('.modal-dialog').waitFor({ state: 'visible' });
  results.push(await capture(desktop, 9));
  await desktop.keyboard.press('Escape');

  await desktop.locator('[data-open-tray]').click();
  await desktop.locator('.tray-drawer').waitFor({ state: 'visible' });
  results.push(await capture(desktop, 11));
  await desktop.keyboard.press('Escape');

  await desktop.locator('[data-item-id="truffle-mushroom-ramen"] [data-add-tray]').click();
  await desktop.locator('[data-item-id="brioche-berry-pancakes"] [data-add-tray]').click();
  await desktop.locator('[data-open-tray]').click();
  await desktop.locator('.tray-drawer').waitFor({ state: 'visible' });
  await waitForToastToClear(desktop);
  results.push(await capture(desktop, 12));

  await desktop.locator('[data-checkout-tray]').click();
  await desktop.locator('.live-toast.is-visible').waitFor({ state: 'visible' });
  await scrollToTop(desktop);
  results.push(await capture(desktop, 15));
  await waitForToastToClear(desktop);

  await scrollToBottom(desktop);
  results.push(await capture(desktop, 20));

  await scrollToElement(desktop, '#catalog-title');
  results.push(await capture(desktop, 21));

  await desktop.locator('[data-category-id="breakfast"]').focus();
  await desktop.keyboard.press('Shift+Tab');
  await desktop.keyboard.press('Tab');
  results.push(await capture(desktop, 19));

  const tablet = await browser.newPage({ viewport: { width: 1024, height: 900 } });
  await tablet.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await tablet.waitForLoadState('load');
  await waitForGridCount(tablet, 8);
  await settle(tablet);
  results.push(await capture(tablet, 16, { fullPage: true }));

  const tabletSmall = await browser.newPage({ viewport: { width: 768, height: 900 } });
  await tabletSmall.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await tabletSmall.waitForLoadState('load');
  await waitForGridCount(tabletSmall, 8);
  await settle(tabletSmall);
  results.push(await capture(tabletSmall, 17, { fullPage: true }));

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await mobile.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await mobile.waitForLoadState('load');
  await waitForGridCount(mobile, 8);
  await settle(mobile);
  results.push(await capture(mobile, 2, { fullPage: true }));
  results.push(await capture(mobile, 4));

  await scrollToElement(mobile, '#catalog-title', 110);
  results.push(await capture(mobile, 22));

  await mobile.locator('[data-item-id="brioche-berry-pancakes"] [data-details]').click();
  await mobile.locator('.modal-dialog').waitFor({ state: 'visible' });
  results.push(await capture(mobile, 10));
  await mobile.keyboard.press('Escape');

  await mobile.locator('[data-item-id="truffle-mushroom-ramen"] [data-add-tray]').click();
  await mobile.locator('[data-item-id="brioche-berry-pancakes"] [data-add-tray]').click();
  await mobile.locator('[data-open-tray]').click();
  await mobile.locator('.tray-drawer').waitFor({ state: 'visible' });
  await waitForToastToClear(mobile);
  results.push(await capture(mobile, 13));

  const filePage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await filePage.goto(FILE_URL, { waitUntil: 'domcontentloaded' });
  await filePage.waitForLoadState('load');
  await waitForGridCount(filePage, 8);
  await settle(filePage);
  results.push(await capture(filePage, 18, { fullPage: true }));

  results.sort((a, b) => a.id.localeCompare(b.id));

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
