(function (App) {
  'use strict';

  const CLOSE_ICON = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  `;

  const HEART_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
  `;

  const PLUS_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  `;

  function renderMeterRow(label, value) {
    const dots = Array.from({ length: 5 }, (_, index) => {
      const filled = index < value;
      return `<span class="meter-dot ${filled ? 'is-filled' : ''}"></span>`;
    }).join('');

    return `
      <div class="meter-row">
        <span class="meter-row__label">${label}</span>
        <div class="meter-row__meter">
          <span class="meter-row__dots" aria-hidden="true">${dots}</span>
          <span class="meter-row__value">${value}/5</span>
        </div>
      </div>
    `;
  }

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
      if (lastFocusedEl && lastFocusedEl.isConnected) {
        lastFocusedEl.focus();
      } else if (lastFocusedItemId) {
        const fallback = document.querySelector(
          `[data-item-id="${lastFocusedItemId}"] [data-details]`
        );
        fallback?.focus();
      }
      lastFocusedEl = null;
      lastFocusedItemId = null;
    }

    function updateActionLabels(item, state) {
      const isFav = state.favorites.has(item.id);
      const trayQty = state.tray[item.id] || 0;
      const favButton = root.querySelector('[data-modal-fav]');
      const addButton = root.querySelector('[data-modal-add]');
      if (!favButton || !addButton) return;

      favButton.innerHTML = `${HEART_ICON} ${isFav ? 'Saved to favorites' : 'Save favorite'}`;
      favButton.classList.toggle('is-saved', isFav);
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
      const isFav = state.favorites.has(item.id);
      const justOpened = activeId !== item.id;

      if (!justOpened) {
        root.classList.add('is-open');
        root.setAttribute('aria-hidden', 'false');
        updateActionLabels(item, state);
        return;
      }

      if (!activeId) {
        lastFocusedEl = document.activeElement;
        lastFocusedItemId = item.id;
      }
      activeId = item.id;

      root.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-dish-title">
          <button type="button" class="modal-close" data-close-modal aria-label="Close dish details">
            ${CLOSE_ICON}
          </button>

          <div class="modal-grid">
            <div class="modal-media" data-category="${item.category}">
              <img
                src="${item.image}"
                alt="${item.name}"
                class="modal-media__img"
                width="900"
                height="900"
                decoding="async"
                data-dish-image
              />
              <span class="food-card__badge">
                <span class="food-card__badge-dot" aria-hidden="true"></span>
                ${item.badge}
              </span>
            </div>

            <div class="modal-info">
              <div class="modal-info__scroll">
                <div class="modal-info__header">
                  <div>
                    <p class="modal-info__kicker">${item.category} &middot; ${item.prepTime} prep</p>
                    <h2 id="modal-dish-title" class="modal-info__title">${item.name}</h2>
                  </div>
                  <span class="modal-info__price">$${item.price.toFixed(2)}</span>
                </div>

                <p class="modal-info__meta">${item.calories} kcal &middot; ${item.dietary.join(' &middot; ')}</p>
                <p class="modal-info__desc">${item.description}</p>

                <div class="modal-section">
                  <h3 class="modal-section__label">Key ingredients</h3>
                  <div class="modal-chips">
                    ${item.ingredients.map((ingredient) => `<span class="meta-chip">${ingredient}</span>`).join('')}
                  </div>
                </div>

                <div class="modal-section">
                  <h3 class="modal-section__label">Taste profile</h3>
                  <div class="taste-meters">
                    ${renderMeterRow('Sweetness', item.tasteProfile.sweet)}
                    ${renderMeterRow('Savory', item.tasteProfile.savory)}
                    ${renderMeterRow('Richness', item.tasteProfile.richness)}
                  </div>
                </div>
              </div>

              <div class="modal-actions">
                <button type="button" class="btn btn--soft ${isFav ? 'is-saved' : ''}" data-modal-fav>
                  ${HEART_ICON} ${isFav ? 'Saved to favorites' : 'Save favorite'}
                </button>
                <button type="button" class="btn btn--primary" data-modal-add>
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
      root.querySelector('[data-modal-fav]').addEventListener('click', () => {
        store.toggleFavorite(item.id);
        onNotify?.(isFav ? `Removed ${item.name} from favorites` : `Saved ${item.name} to favorites`);
        updateActionLabels(item, store.getState());
      });
      root.querySelector('[data-modal-add]').addEventListener('click', () => {
        store.addToTray(item.id, 1);
        onNotify?.(`Added ${item.name} to tasting tray`);
        updateActionLabels(item, store.getState());
      });

      if (justOpened) {
        root.querySelector('[data-close-modal]')?.focus();
      }
    };
  }

  App.createFoodModal = createFoodModal;
})(window.CrumbApp = window.CrumbApp || {});
