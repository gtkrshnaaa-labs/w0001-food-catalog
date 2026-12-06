import { CATEGORIES, FOOD_ITEMS } from './data/catalog.data.js';
import { createCatalogState } from './state/catalog.state.js';
import { createHeader } from './components/header.js';
import { renderHero } from './components/hero.js';
import { createCategoryBar } from './components/category-bar.js';
import { createFoodCard } from './components/food-card.js';
import { createFoodModal } from './components/food-modal.js';
import { createTrayDrawer } from './components/tray-drawer.js';

function initApp() {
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
    () => categoryRoot.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    (itemId) => store.openModal(itemId)
  );

  function renderGrid(state) {
    const filtered = store.getFilteredItems();
    gridRoot.innerHTML = '';

    if (filtered.length === 0) {
      gridRoot.innerHTML = `
        <div class="empty-state">
          <h3 class="empty-state__title">No dishes match your search</h3>
          <p class="empty-state__desc">Try another keyword or switch back to All Menu.</p>
          <button type="button" class="btn btn--soft" data-reset-filters>Reset Filters</button>
        </div>
      `;
      gridRoot.querySelector('[data-reset-filters]')?.addEventListener('click', () => {
        store.setCategory('all');
        store.setSearchQuery('');
        const searchInput = headerRoot.querySelector('[data-search-input]');
        if (searchInput) searchInput.value = '';
      });
      return;
    }

    const fragment = document.createDocumentFragment();
    for (const item of filtered) {
      const card = createFoodCard(
        item,
        {
          isFavorite: state.favorites.has(item.id),
          trayQty: state.tray[item.id] || 0,
        },
        store,
        notify
      );
      fragment.appendChild(card);
    }
    gridRoot.appendChild(fragment);
  }

  function renderAll(state) {
    updateHeader(state);
    updateCategoryBar(state);
    renderGrid(state);
    updateModal(state);
    updateTrayDrawer(state);
  }

  store.subscribe(renderAll);
  renderAll(store.getState());
}

document.addEventListener('DOMContentLoaded', initApp);
