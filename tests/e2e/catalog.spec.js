const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { AxeBuilder } = require('@axe-core/playwright');

const ROOT = path.resolve(__dirname, '../..');
const fileUrl = (relative) => pathToFileURL(path.resolve(ROOT, relative)).href;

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

const BLOG_SLUGS = [
  'why-we-bake-before-sunrise',
  'a-note-on-matcha',
  'the-case-for-a-short-menu',
  'rendering-the-menu-in-3d',
];

const PAGES = [
  '/',
  '/pages/menu.html',
  '/pages/story.html',
  '/pages/visit.html',
  '/pages/blog/index.html',
  ...BLOG_SLUGS.map((slug) => `/pages/blog/${slug}.html`),
  ...PRODUCT_IDS.map((id) => `/pages/products/${id}.html`),
];

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

async function settleVisualState(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations({ subtree: true })
        .filter((animation) => {
          const iterations = animation.effect?.getTiming().iterations;
          return Number.isFinite(iterations);
        })
        .map((animation) => animation.finished.catch(() => undefined))
    )
  );
}

async function expectAllImagesLoaded(page) {
  await expect
    .poll(async () =>
      page.$$eval('img', (images) => images.every((image) => image.complete && image.naturalWidth > 0))
    )
    .toBe(true);
}

async function expectNoOverflow(page) {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    headerHeight: document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0,
  }));
  expect(metrics.scrollWidth).toBe(metrics.clientWidth);
  return metrics;
}

test('home page renders the expanded sections over HTTP', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto('/');

  expect(response?.ok()).toBe(true);
  await expect(page.locator('.hero__title')).toContainText('Good food');
  await expect(page.locator('.featured-card')).toHaveCount(3);
  await expect(page.locator('.journal-preview .blog-card')).toHaveCount(1);
  await expect(page.locator('.journal-link')).toHaveCount(2);
  await expect(page.locator('.kitchen-notes')).toBeVisible();
  await expect(page.locator('.home-visit')).toBeVisible();
  await expect(page.locator('.brand__name')).toHaveText('Crumb & Co.');
  await expectAllImagesLoaded(page);
  expect(errors).toEqual([]);
});

test('menu page renders all eight dishes with assets', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto('/pages/menu.html');

  expect(response?.ok()).toBe(true);
  await expect(page.locator('.food-card')).toHaveCount(8);
  await expect(page.locator('#catalog-title')).toHaveText("Today's menu.");
  await expectAllImagesLoaded(page);

  const foodAssets = fs.readdirSync(path.resolve(ROOT, 'assets/images/food')).sort();
  expect(foodAssets).toEqual(
    [
      'avocado-egg-toast.png',
      'brioche-berry-pancakes.png',
      'chicken-katsu-sando.png',
      'dish-placeholder.svg',
      'iced-caramel-latte.png',
      'matcha-cream-croissant.png',
      'strawberry-mochi-donut.png',
      'truffle-mushroom-ramen.png',
      'yuzu-sparkling-lemonade.png',
    ].sort()
  );

  const cardSources = await page.$$eval('.food-card [data-dish-image]', (images) =>
    Array.from(new Set(images.map((image) => image.getAttribute('src'))))
  );
  expect(cardSources).toHaveLength(8);
  expect(cardSources.every((source) => source.endsWith('.png'))).toBe(true);
  expect(errors).toEqual([]);
});

test('every routed page renders from the file protocol', async ({ page }) => {
  const errors = collectErrors(page);

  for (const route of PAGES) {
    const relative = route === '/' ? 'index.html' : route.slice(1);
    await page.goto(fileUrl(relative));
    await expect(page.locator('#main-content')).toBeVisible();
    await expect(page.locator('h1').first()).toBeVisible();
  }

  await page.goto(fileUrl('index.html'));
  await expect(page.locator('.featured-card')).toHaveCount(3);
  await expectAllImagesLoaded(page);

  await page.goto(fileUrl('pages/menu.html'));
  await expect(page.locator('.food-card')).toHaveCount(8);
  await page.locator('[data-menu-search-input]').fill('mochi');
  await expect(page.locator('.food-card')).toHaveCount(1);
  await expectAllImagesLoaded(page);

  await page.goto(fileUrl('pages/products/brioche-berry-pancakes.html'));
  await expect(page.locator('.product-hero__title')).toHaveText('Brioche Berry Pancakes');
  expect(await page.locator('.composition-row').count()).toBeGreaterThanOrEqual(4);

  await page.goto(fileUrl('pages/blog/why-we-bake-before-sunrise.html'));
  await expect(page.locator('.journal-section')).toHaveCount(3);
  await expectAllImagesLoaded(page);

  expect(errors).toEqual([]);
});

test('search, clear, and category filters update the menu', async ({ page }) => {
  await page.goto('/pages/menu.html');
  const search = page.locator('[data-menu-search-input]');
  const clear = page.locator('[data-menu-search-clear]');
  const result = page.locator('[data-result-count]');

  await expect(clear).toBeHidden();
  await search.fill('matcha');
  await expect(page.locator('.food-card')).toHaveCount(1);
  await expect(result).toContainText('1 dish found for "matcha"');
  await expect(clear).toBeVisible();

  await clear.click();
  await expect(search).toHaveValue('');
  await expect(page.locator('.food-card')).toHaveCount(8);
  await expect(clear).toBeHidden();

  await page.locator('[data-category-id="drinks"]').click();
  await expect(page.locator('.food-card')).toHaveCount(2);
  await expect(page.locator('[data-category-id="drinks"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.food-card[data-category="drinks"]')).toHaveCount(2);

  await page.locator('[data-category-id="all"]').click();
  await expect(page.locator('.food-card')).toHaveCount(8);
});

test('empty state resets search and category filters', async ({ page }) => {
  await page.goto('/pages/menu.html');
  const search = page.locator('[data-menu-search-input]');

  await page.locator('[data-category-id="drinks"]').click();
  await search.fill('pancake');
  await expect(page.locator('.empty-state')).toBeVisible();

  await page.locator('[data-reset-filters]').click();
  await expect(page.locator('.food-card')).toHaveCount(8);
  await expect(search).toHaveValue('');
  await expect(page.locator('[data-category-id="all"]')).toHaveAttribute('aria-pressed', 'true');
});

test('card preview stays short, links to the dish page, and manages focus', async ({ page }) => {
  await page.goto('/pages/menu.html');
  const card = page.locator('[data-item-id="truffle-mushroom-ramen"]');

  await card.locator('.food-card__media').click();
  const dialog = page.locator('.modal-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await expect(page.locator('[data-close-modal]')).toBeFocused();
  await expect(dialog).toContainText('A quick look');
  await expect(dialog).not.toContainText('Composition');
  await expect(dialog.locator('a.btn--primary')).toHaveAttribute(
    'href',
    /pages\/products\/truffle-mushroom-ramen\.html$/
  );

  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => document.activeElement?.closest('.modal-dialog') !== null)).toBe(
    true
  );

  await page.keyboard.press('Tab');
  await expect(page.locator('[data-close-modal]')).toBeFocused();

  await page.locator('[data-modal-add]').click();
  await expect(page.locator('[data-modal-add]')).toContainText('Add another (1)');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(card.locator('.food-card__details')).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});

test('all eight product pages render complete detail content', async ({ page }) => {
  for (const id of PRODUCT_IDS) {
    await page.goto(`/pages/products/${id}.html`);
    await expect(page.locator('.product-hero__title')).not.toBeEmpty();
    await expect(page.locator('.breadcrumb')).toContainText('Menu');
    await expect(page.locator('.composition-row').first()).toBeVisible();
    expect(await page.locator('.composition-row').count()).toBeGreaterThanOrEqual(4);
    await expect(page.locator('.allergen-list span').first()).toBeVisible();
    await expect(page.locator('.nutrition-grid dd')).toHaveCount(6);
    await expect(page.locator('.meter-row')).toHaveCount(3);
    await expect(page.locator('.chef-note h2')).not.toBeEmpty();
    await expect(page.locator('.detail-list > div')).toHaveCount(3);
    await expect(page.locator('.related-card')).toHaveCount(3);
    await expectAllImagesLoaded(page);
  }
});

test('journal index and every article render complete content', async ({ page }) => {
  await page.goto('/pages/blog/index.html');
  await expect(page.locator('.journal-feature .blog-card')).toHaveCount(1);
  await expect(page.locator('.blog-grid .blog-card')).toHaveCount(3);

  for (const slug of BLOG_SLUGS) {
    await page.goto(`/pages/blog/${slug}.html`);
    await expect(page.locator('.journal-article__title')).not.toBeEmpty();
    await expect(page.locator('.journal-section')).toHaveCount(3);
    await expect(page.locator('.journal-section h2')).toHaveCount(3);
    await expect(page.locator('.pull-quote')).toBeVisible();
    await expect(page.locator('.journal-related .related-card')).toHaveCount(2);
    await expect(page.locator('.journal-article__footer')).toContainText('Back to the journal');
    await expectAllImagesLoaded(page);
  }
});

test('story and visit pages render the editorial sections', async ({ page }) => {
  await page.goto('/pages/story.html');
  await expect(page.locator('.story-section')).toHaveCount(3);
  await expect(page.locator('.values-list article')).toHaveCount(3);
  await expect(page.locator('.story-aside')).toContainText('07:00 - 21:00');
  await expectAllImagesLoaded(page);

  await page.goto('/pages/visit.html');
  await expect(page.locator('.visit-card')).toHaveCount(2);
  await expect(page.locator('.visit-hours > div')).toHaveCount(3);
  await expect(page.locator('.visit-map__drawing')).toBeVisible();
  await expect(page.locator('.visit-map__drawing')).toHaveAttribute(
    'aria-label',
    /Crumb and Co\. at 18 Orchard Lane/
  );
});

test('every internal page link resolves', async ({ page, request }) => {
  const visited = new Set();
  for (const route of PAGES) {
    await page.goto(route);
    const links = await page.$$eval('a[href]', (anchors) =>
      anchors
        .map((anchor) => anchor.href)
        .filter((href) => href.startsWith('http://127.0.0.1:4310/'))
    );
    for (const href of links) {
      const url = new URL(href);
      if (visited.has(url.pathname)) continue;
      visited.add(url.pathname);
      const response = await request.get(url.href);
      expect(response.ok(), `${route} -> ${url.pathname}`).toBe(true);
    }
  }
  expect(visited.size).toBeGreaterThanOrEqual(PAGES.length);
});

test('tray supports browse, quantities, clear, and checkout on the menu page', async ({ page }) => {
  await page.goto('/pages/menu.html');
  await page.locator('[data-open-tray]').click();

  await expect(page.locator('.tray-empty')).toBeVisible();
  await page.locator('[data-browse-menu]').click();
  await expect(page.locator('.drawer-backdrop')).not.toHaveClass(/is-open/);
  await expect(page.locator('#catalog-title')).toBeFocused();

  await page.locator('[data-item-id="truffle-mushroom-ramen"] [data-add-tray]').click();
  await page.locator('[data-item-id="brioche-berry-pancakes"] [data-add-tray]').click();
  await expect(page.locator('[data-tray-count]')).toHaveText('2');

  await page.locator('[data-open-tray]').click();
  await expect(page.locator('.tray-item')).toHaveCount(2);
  await expect(page.locator('.tray-total')).toContainText('$32.00');

  await page.locator('[data-tray-inc="truffle-mushroom-ramen"]').click();
  await expect(page.locator('.tray-total')).toContainText('$49.50');
  await expect(page.locator('[data-tray-inc="truffle-mushroom-ramen"]')).toBeFocused();

  await page.locator('[data-clear-tray]').click();
  await expect(page.locator('.tray-empty')).toBeVisible();
  await expect(page.locator('[data-checkout-tray]')).toBeDisabled();

  await page.locator('[data-browse-menu]').click();
  await page.locator('[data-item-id="strawberry-mochi-donut"] [data-add-tray]').click();
  await page.locator('[data-open-tray]').click();
  await page.locator('[data-checkout-tray]').click();

  await expect(page.locator('.drawer-backdrop')).not.toHaveClass(/is-open/);
  await expect(page.locator('#live-toast')).toContainText('Order placed');
  await expect(page.locator('[data-tray-count]')).toHaveText('0');
});

test('favorites persist across menu reloads', async ({ page }) => {
  await page.goto('/pages/menu.html');
  const favorite = page.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]');

  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await expect(
    page.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]')
  ).toHaveAttribute('aria-pressed', 'true');

  await page.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]').click();
  await page.reload();
  await expect(
    page.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]')
  ).toHaveAttribute('aria-pressed', 'false');
});

test('responsive layouts avoid overflow and keep dish media centered', async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 1024, height: 900 },
    { width: 768, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    for (const route of ['/', '/pages/menu.html', '/pages/products/brioche-berry-pancakes.html']) {
      await page.goto(route);
      const metrics = await expectNoOverflow(page);
      if (viewport.width <= 620) {
        expect(metrics.headerHeight).toBeLessThan(90);
      }
    }

    await page.goto('/');
    const imageBox = await page.locator('.hero__showcase-img').boundingBox();
    expect(Math.abs(imageBox.width - imageBox.height)).toBeLessThan(3);

    await page.goto('/pages/menu.html');
    await page.locator('.food-card').first().scrollIntoViewIfNeeded();
    const mediaAudit = await page.evaluate(() => {
      const card = document.querySelector('.food-card');
      const media = card.querySelector('.food-card__media');
      const image = card.querySelector('.food-card__img');
      const mediaRect = media.getBoundingClientRect();
      const imageRect = image.getBoundingClientRect();
      const centerX = mediaRect.left + mediaRect.width / 2;
      const centerY = mediaRect.top + mediaRect.height / 2;
      const hit = document.elementFromPoint(centerX, centerY);

      const canvas = document.createElement('canvas');
      canvas.width = 720;
      canvas.height = 720;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0, 720, 720);
      const pixels = context.getImageData(0, 0, 720, 720).data;
      let minX = 720;
      let minY = 720;
      let maxX = 0;
      let maxY = 0;

      for (let y = 0; y < 720; y += 2) {
        for (let x = 0; x < 720; x += 2) {
          if (pixels[(y * 720 + x) * 4 + 3] <= 24) continue;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }

      return {
        complete: image.complete,
        naturalWidth: image.naturalWidth,
        inside:
          imageRect.left >= mediaRect.left - 1 &&
          imageRect.top >= mediaRect.top - 1 &&
          imageRect.right <= mediaRect.right + 1 &&
          imageRect.bottom <= mediaRect.bottom + 1,
        centerOffsetX: Math.abs(imageRect.left + imageRect.width / 2 - centerX),
        centerOffsetY: Math.abs(imageRect.top + imageRect.height / 2 - centerY),
        contentOffsetX: Math.abs((minX + maxX) / 2 - 360),
        contentOffsetY: Math.abs((minY + maxY) / 2 - 360),
        contentInside: minX > 0 && minY > 0 && maxX < 719 && maxY < 719,
        unobstructed: hit === image,
      };
    });

    expect(mediaAudit.complete).toBe(true);
    expect(mediaAudit.naturalWidth).toBe(720);
    expect(mediaAudit.inside).toBe(true);
    expect(mediaAudit.centerOffsetX).toBeLessThan(2);
    expect(mediaAudit.centerOffsetY).toBeLessThan(2);
    expect(mediaAudit.contentOffsetX).toBeLessThan(3);
    expect(mediaAudit.contentOffsetY).toBeLessThan(3);
    expect(mediaAudit.contentInside).toBe(true);
    expect(mediaAudit.unobstructed).toBe(true);
  }
});

test('every page credits gtkrshnaaa in metadata and footer', async ({ page }) => {
  for (const route of PAGES) {
    await page.goto(route);
    await expect(page.locator('meta[name="author"]')).toHaveAttribute('content', 'gtkrshnaaa');
    await expect(page.locator('meta[name="creator"]')).toHaveAttribute('content', 'gtkrshnaaa');
    await expect(page.locator('meta[name="publisher"]')).toHaveAttribute('content', 'gtkrshnaaa');
    await expect(page.locator('link[rel="author"]')).toHaveAttribute(
      'href',
      'https://github.com/gtkrshnaaa'
    );
    await expect(page.locator('.site-footer__credit')).toContainText('gtkrshnaaa');
  }
});

test('every page, the preview modal, and the tray pass axe checks', async ({ browser }) => {
  test.setTimeout(120000);
  const context = await browser.newContext({ bypassCSP: true });
  const page = await context.newPage();

  for (const route of PAGES) {
    await page.goto(`http://127.0.0.1:4310${route}`);
    await settleVisualState(page);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    expect(results.violations, route).toEqual([]);
  }

  await page.goto('http://127.0.0.1:4310/pages/menu.html');
  await page.locator('[data-item-id="brioche-berry-pancakes"] .food-card__media').click();
  await expect(page.locator('.modal-dialog')).toBeVisible();
  await settleVisualState(page);
  const modalResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();
  expect(modalResults.violations).toEqual([]);

  await page.keyboard.press('Escape');
  await page.locator('[data-open-tray]').click();
  await expect(page.locator('.tray-drawer')).toBeVisible();
  await settleVisualState(page);
  const trayResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();
  expect(trayResults.violations).toEqual([]);

  await context.close();
});
