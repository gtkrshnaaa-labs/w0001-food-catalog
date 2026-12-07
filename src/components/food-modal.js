(function (App) {
  'use strict';

  const CLOSE_ICON = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  `;

  const PLUS_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  `;

  function createFoodModal(root, store, onNotify) {
    root.className = 'modal-backdrop';
    root.setAttribute('aria-hidden', 'true');

    let lastFocusedEl = null;
    let lastFocusedItemId = null;
    let activeId = null;
    const trap = App.trapFocus(root);

    root.addEventListener('click', (event) => {
      if (event.target === root) store.closeModal();
    });

    window.addEventListener('keydown', (event) => {
      if (!store.getState().selectedItemId) return;
      if (event.key === 'Escape') {
        store.closeModal();
        return;
      }
      trap(event);
    });

    function restoreFocus() {
      const preferred = lastFocusedEl;
      const itemId = lastFocusedItemId;
      lastFocusedEl = null;
      lastFocusedItemId = null;

      requestAnimationFrame(() => {
        const isInteractive =
          preferred?.isConnected &&
          preferred.matches('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (isInteractive) {
          preferred.focus();
          return;
        }
        if (itemId) {
          document
            .querySelector(`[data-item-id="${itemId}"] .food-card__details`)
            ?.focus();
        }
      });
    }

    function updateActionLabel(item, state) {
      const trayQty = state.tray[item.id] || 0;
      const addButton = root.querySelector('[data-modal-add]');
      if (!addButton) return;
      addButton.innerHTML = `${PLUS_ICON} ${
        trayQty > 0 ? `Add another (${trayQty})` : 'Add to tray'
      }`;
    }

    return function updateModal(state) {
      const item = state.items.find((entry) => entry.id === state.selectedItemId);

      if (!item) {
        if (activeId) {
          activeId = null;
          root.classList.remove('is-open');
          root.setAttribute('aria-hidden', 'true');
          root.innerHTML = '';
          restoreFocus();
        }
        return;
      }

      const trayQty = state.tray[item.id] || 0;
      const justOpened = activeId !== item.id;

      if (!justOpened) {
        root.classList.add('is-open');
        root.setAttribute('aria-hidden', 'false');
        updateActionLabel(item, state);
        return;
      }

      if (!activeId) {
        lastFocusedEl = document.activeElement;
        lastFocusedItemId = item.id;
      }
      activeId = item.id;
      const productPath = `pages/products/${item.id}.html`;

      root.innerHTML = `
        <div class="modal-dialog modal-dialog--preview" role="dialog" aria-modal="true" aria-labelledby="modal-dish-title">
          <button type="button" class="modal-close" data-close-modal aria-label="Close dish preview">
            ${CLOSE_ICON}
          </button>

          <div class="modal-grid">
            <div class="modal-media" data-category="${item.category}">
              <img
                src="${item.image}"
                alt="${item.name}"
                class="modal-media__img"
                width="720"
                height="720"
                decoding="async"
                data-dish-image
              />
              <span class="food-card__badge">
                <span class="food-card__badge-dot" aria-hidden="true"></span>
                ${item.badge}
              </span>
            </div>

            <div class="modal-info">
              <p class="modal-info__kicker">${item.category} &middot; ${item.prepTime} prep</p>
              <div class="modal-info__header">
                <h2 id="modal-dish-title" class="modal-info__title">${item.name}</h2>
                <span class="modal-info__price">$${item.price.toFixed(2)}</span>
              </div>

              <p class="modal-info__desc">${item.description}</p>
              <p class="modal-info__meta">${item.calories} kcal &middot; ${item.dietary.join(' &middot; ')}</p>

              <p class="modal-preview__note">
                A quick look. The full composition, allergens, nutrition, and sourcing live on the dish page.
              </p>

              <div class="modal-actions">
                <a class="btn btn--primary" href="${productPath}">View full details</a>
                <button type="button" class="btn btn--soft" data-modal-add>
                  ${PLUS_ICON} ${trayQty > 0 ? `Add another (${trayQty})` : 'Add to tray'}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;

      root.classList.add('is-open');
      root.setAttribute('aria-hidden', 'false');

      root.querySelector('[data-close-modal]').addEventListener('click', () => store.closeModal());
      root.querySelector('[data-modal-add]').addEventListener('click', () => {
        store.addToTray(item.id, 1);
        onNotify?.(`Added ${item.name} to tasting tray`);
        updateActionLabel(item, store.getState());
      });

      if (justOpened) {
        root.querySelector('[data-close-modal]')?.focus();
      }
    };
  }

  App.createFoodModal = createFoodModal;
})(window.CrumbApp = window.CrumbApp || {});
