const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { AxeBuilder } = require('@axe-core/playwright');

const fileUrl = pathToFileURL(path.resolve(__dirname, '../../index.html')).href;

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

test('renders the full catalog over HTTP without console errors', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto('/');

  expect(response?.ok()).toBe(true);
  await expect(page.locator('.food-card')).toHaveCount(8);
  await expect(page.locator('.hero__title')).toContainText('Good food');
  await expect(page.locator('.brand__name')).toHaveText('Crumb & Co.');
  await expectAllImagesLoaded(page);

  const foodAssets = fs
    .readdirSync(path.resolve(__dirname, '../../assets/images/food'))
    .sort();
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

test('renders the full catalog from the file protocol', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto(fileUrl);

  await expect(page.locator('.food-card')).toHaveCount(8);
  await expect(page.locator('#catalog-title')).toBeVisible();
  await expectAllImagesLoaded(page);

  await page.locator('[data-search-input]').fill('mochi');
  await expect(page.locator('.food-card')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('search, clear, and category filters update the grid', async ({ page }) => {
  await page.goto('/');
  const search = page.locator('[data-search-input]');
  const clear = page.locator('[data-search-clear]');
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
  await page.goto('/');
  const search = page.locator('[data-search-input]');

  await page.locator('[data-category-id="drinks"]').click();
  await search.fill('pancake');
  await expect(page.locator('.empty-state')).toBeVisible();

  await page.locator('[data-reset-filters]').click();
  await expect(page.locator('.food-card')).toHaveCount(8);
  await expect(search).toHaveValue('');
  await expect(page.locator('[data-category-id="all"]')).toHaveAttribute('aria-pressed', 'true');
});

test('dish modal traps focus, adds to tray, and restores focus on close', async ({ page }) => {
  await page.goto('/');
  const details = page.locator('[data-item-id="truffle-mushroom-ramen"] [data-details]');

  await details.click();
  const dialog = page.locator('.modal-dialog');
  await expect(dialog).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await expect(page.locator('[data-close-modal]')).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  const lastFocusInside = await page.evaluate(
    () => document.activeElement?.closest('.modal-dialog') !== null
  );
  expect(lastFocusInside).toBe(true);

  await page.keyboard.press('Tab');
  await expect(page.locator('[data-close-modal]')).toBeFocused();

  await page.locator('[data-modal-add]').click();
  await expect(page.locator('[data-modal-add]')).toContainText('Add another (1)');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(details).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});

test('tray supports browse, quantity changes, clear, and checkout', async ({ page }) => {
  await page.goto('/');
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

test('favorites persist across reloads', async ({ page }) => {
  await page.goto('/');
  const favorite = page.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]');

  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await expect(page.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]')).toHaveAttribute(
    'aria-pressed',
    'true'
  );

  await page.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]').click();
  await page.reload();
  await expect(page.locator('[data-item-id="strawberry-mochi-donut"] [data-toggle-fav]')).toHaveAttribute(
    'aria-pressed',
    'false'
  );
});

test('responsive layouts avoid overflow and keep the hero image square', async ({ page }) => {
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 1024, height: 900 },
    { width: 768, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('.food-card')).toHaveCount(8);

    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      headerHeight: document.querySelector('.site-header').getBoundingClientRect().height,
    }));

    expect(metrics.scrollWidth).toBe(metrics.clientWidth);
    if (viewport.width <= 620) {
      expect(metrics.headerHeight).toBeLessThan(90);
    }

    const imageBox = await page.locator('.hero__showcase-img').boundingBox();
    expect(Math.abs(imageBox.width - imageBox.height)).toBeLessThan(3);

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

test('page, modal, and tray pass WCAG AA and best-practice checks', async ({ browser }) => {
  const context = await browser.newContext({ bypassCSP: true });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4310/');

  await settleVisualState(page);
  const pageResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();
  expect(pageResults.violations).toEqual([]);

  await page.locator('[data-item-id="brioche-berry-pancakes"] [data-details]').click();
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
