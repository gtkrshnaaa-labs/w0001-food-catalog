(function (App) {
  'use strict';

  const {
    CATEGORIES,
    FOOD_ITEMS,
    createCatalogState,
    createHeader,
    renderHero,
    createCategoryBar,
    createFoodCard,
    createFoodModal,
    createTrayDrawer,
  } = App;

  const EMPTY_ICON = `
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7"></circle>
      <line x1="21" y1="21" x2="16" y2="16"></line>
      <path d="M8.5 11h5"></path>
    </svg>
  `;

  function gridSignature(state) {
    const favorites = Array.from(state.favorites).sort().join(',');
    const tray = Object.entries(state.tray)
      .filter(([, quantity]) => quantity > 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([id, quantity]) => `${id}:${quantity}`)
      .join(',');
    return `${state.activeCategory}|${state.searchQuery}|${favorites}|${tray}`;
  }

  function captureGridFocus() {
    const element = document.activeElement;
    const card = element?.closest?.('[data-item-id]');
    if (!card) return null;

    let action = null;
    if (element.matches('[data-toggle-fav]')) action = 'favorite';
    else if (element.matches('[data-add-tray]')) action = 'add';
    else if (element.matches('[data-details]')) action = 'details';
    if (!action) return null;

    return { itemId: card.dataset.itemId, action };
  }

  function restoreGridFocus(reference) {
    if (!reference) return;
    const selector =
      reference.action === 'favorite'
        ? '[data-toggle-fav]'
        : reference.action === 'add'
          ? '[data-add-tray]'
          : '[data-details]';
    document.querySelector(`[data-item-id="${reference.itemId}"] ${selector}`)?.focus();
  }

  function installDishImageFallback() {
    const placeholderUrl = new URL(App.PLACEHOLDER_IMAGE, document.baseURI).href;

    document.addEventListener(
      'error',
      (event) => {
        const image = event.target;
        if (!(image instanceof HTMLImageElement) || !image.matches('[data-dish-image]')) return;
        if (image.src === placeholderUrl) return;
        image.src = App.PLACEHOLDER_IMAGE;
      },
      true
    );
  }

  function initApp() {
    installDishImageFallback();
    const store = createCatalogState(FOOD_ITEMS);

    const headerRoot = document.getElementById('site-header');
    const heroRoot = document.getElementById('hero-section');
    const categoryRoot = document.getElementById('category-bar');
    const gridRoot = document.getElementById('catalog-grid');
    const modalRoot = document.getElementById('food-modal');
    const trayRoot = document.getElementById('tray-drawer');
    const toastRoot = document.getElementById('live-toast');

    let toastTimer = null;
    function notify(message) {
      if (!toastRoot) return;
      toastRoot.textContent = message;
      toastRoot.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastRoot.classList.remove('is-visible');
      }, 2600);
    }

    const updateHeader = createHeader(headerRoot, store);
    const updateCategoryBar = createCategoryBar(categoryRoot, CATEGORIES, store);
    const updateModal = createFoodModal(modalRoot, store, notify);
    const updateTrayDrawer = createTrayDrawer(trayRoot, store, notify);

    const featured = FOOD_ITEMS.find((item) => item.featured) || FOOD_ITEMS[0];
    renderHero(
      heroRoot,
      featured,
      FOOD_ITEMS.length,
      () => {
        categoryRoot.scrollIntoView({ behavior: 'smooth', block: 'start' });
        categoryRoot.querySelector('[data-category-id]')?.focus({ preventScroll: true });
      },
      (itemId) => store.openModal(itemId)
    );

    function renderGrid(state) {
      const filtered = store.getFilteredItems();
      gridRoot.dataset.count = String(filtered.length);
      gridRoot.innerHTML = '';

      if (filtered.length === 0) {
        gridRoot.innerHTML = `
          <div class="empty-state">
            <span class="empty-state__icon" aria-hidden="true">${EMPTY_ICON}</span>
            <h3 class="empty-state__title">No happy plates found</h3>
            <p class="empty-state__desc">Try another craving, or clear the filters to see the full menu.</p>
            <button type="button" class="btn btn--primary btn--sm" data-reset-filters>Show the full menu</button>
          </div>
        `;

        gridRoot.querySelector('[data-reset-filters]')?.addEventListener('click', () => {
          const searchInput = headerRoot.querySelector('[data-search-input]');
          if (searchInput) searchInput.value = '';
          store.setCategory('all');
          store.setSearchQuery('');
          searchInput?.focus();
        });
        return;
      }

      const fragment = document.createDocumentFragment();
      filtered.forEach((item, index) => {
        const card = createFoodCard(
          item,
          {
            isFavorite: state.favorites.has(item.id),
            trayQty: state.tray[item.id] || 0,
            position: index + 1,
          },
          store,
          notify
        );
        fragment.appendChild(card);
      });
      gridRoot.appendChild(fragment);
    }

    let lastGridSignature = null;

    function renderAll(state) {
      updateHeader(state);
      updateCategoryBar(state);

      const signature = gridSignature(state);
      if (signature !== lastGridSignature) {
        const focusReference = captureGridFocus();
        renderGrid(state);
        lastGridSignature = signature;
        restoreGridFocus(focusReference);
      }

      updateModal(state);
      updateTrayDrawer(state);
    }

    store.subscribe(renderAll);
    renderAll(store.getState());
  }

  document.addEventListener('DOMContentLoaded', initApp);
})(window.CrumbApp = window.CrumbApp || {});
