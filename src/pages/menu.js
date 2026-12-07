(function (App) {
  'use strict';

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
    if (element.matches('[data-toggle-fav]')) return { itemId: card.dataset.itemId, action: 'favorite' };
    if (element.matches('[data-add-tray]')) return { itemId: card.dataset.itemId, action: 'add' };
    if (element.matches('.food-card__details')) return { itemId: card.dataset.itemId, action: 'details' };
    return null;
  }

  function restoreGridFocus(reference) {
    if (!reference) return;
    const selector =
      reference.action === 'favorite'
        ? '[data-toggle-fav]'
        : reference.action === 'add'
          ? '[data-add-tray]'
          : '.food-card__details';
    document.querySelector(`[data-item-id="${reference.itemId}"] ${selector}`)?.focus();
  }

  function initMenu(store, notify) {
    const searchRoot = document.getElementById('menu-search-root');
    const categoryRoot = document.getElementById('category-bar');
    const gridRoot = document.getElementById('catalog-grid');
    const search = searchRoot ? App.createMenuSearch(searchRoot, store) : null;
    const updateCategoryBar = App.createCategoryBar(categoryRoot, App.CATEGORIES, store);
    let lastSignature = null;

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
          if (search?.input) search.input.value = '';
          store.setCategory('all');
          store.setSearchQuery('');
          search?.input?.focus();
        });
        return;
      }

      const fragment = document.createDocumentFragment();
      filtered.forEach((item, index) => {
        fragment.appendChild(
          App.createFoodCard(
            item,
            {
              isFavorite: state.favorites.has(item.id),
              trayQty: state.tray[item.id] || 0,
              position: index + 1,
            },
            store,
            notify
          )
        );
      });
      gridRoot.appendChild(fragment);
    }

    const initialQuery = new URLSearchParams(window.location.search).get('q');
    if (initialQuery && search) {
      search.input.value = initialQuery;
      store.setSearchQuery(initialQuery);
    }

    return function updateMenu(state) {
      search?.update(state);
      updateCategoryBar(state);
      const signature = gridSignature(state);
      if (signature !== lastSignature) {
        const focusReference = captureGridFocus();
        renderGrid(state);
        lastSignature = signature;
        restoreGridFocus(focusReference);
      }
    };
  }

  App.initMenu = initMenu;
})(window.CrumbApp = window.CrumbApp || {});
