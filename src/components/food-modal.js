(function (App) {
  'use strict';

  const CLOSE_ICON = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  `;

  function renderMeterRow(label, value) {
    const dots = Array.from({ length: 5 }, (_, idx) => {
      const filled = idx < value;
      return `<span class="meter-dot ${filled ? 'is-filled' : ''}"></span>`;
    }).join('');
    return `
      <div class="meter-row">
        <span class="meter-row__label">${label}</span>
        <div class="meter-row__dots" aria-label="${label}: ${value} out of 5">${dots}</div>
      </div>
    `;
  }

  function createFoodModal(root, store, onNotify) {
    root.className = 'modal-backdrop';
    root.setAttribute('aria-hidden', 'true');
    let lastFocusedEl = null;
    let activeId = null;

    root.addEventListener('click', (event) => {
      if (event.target === root) {
        store.closeModal();
      }
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && store.getState().selectedItemId) {
        store.closeModal();
      }
    });

    return function updateModal(state) {
      const item = state.items.find((entry) => entry.id === state.selectedItemId);
      if (!item) {
        if (activeId) {
          activeId = null;
          root.classList.remove('is-open');
          root.setAttribute('aria-hidden', 'true');
          root.innerHTML = '';
          if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
            lastFocusedEl.focus();
            lastFocusedEl = null;
          }
        }
        return;
      }

      const justOpened = activeId !== item.id;
      if (justOpened && !activeId) {
        lastFocusedEl = document.activeElement;
      }
      activeId = item.id;

      const trayQty = state.tray[item.id] || 0;
      const isFav = state.favorites.has(item.id);

      root.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-dish-title">
          <button type="button" class="modal-close" data-close-modal aria-label="Close dish details">
            ${CLOSE_ICON}
          </button>

          <div class="modal-grid">
            <div class="modal-media">
              <span class="food-card__badge">${item.badge}</span>
              <img src="${item.image}" alt="${item.name}" class="modal-media__img" />
            </div>

            <div class="modal-info">
              <div class="modal-info__header">
                <h2 id="modal-dish-title" class="modal-info__title">${item.name}</h2>
                <span class="modal-info__price">$${item.price.toFixed(2)}</span>
              </div>

              <p class="modal-info__meta">${item.prepTime} prep &middot; ${item.calories} kcal</p>
              <p class="modal-info__desc">${item.description}</p>

              <div class="modal-section">
                <h3 class="modal-section__label">Key Ingredients</h3>
                <div class="modal-chips">
                  ${item.ingredients.map((ing) => `<span class="meta-chip">${ing}</span>`).join('')}
                </div>
              </div>

              <div class="modal-section">
                <h3 class="modal-section__label">Taste Profile</h3>
                <div class="taste-meters">
                  ${renderMeterRow('Sweetness', item.tasteProfile.sweet)}
                  ${renderMeterRow('Savory', item.tasteProfile.savory)}
                  ${renderMeterRow('Richness', item.tasteProfile.richness)}
                </div>
              </div>

              <div class="modal-actions">
                <button type="button" class="btn btn--soft" data-modal-fav>
                  ${isFav ? 'Saved in Favorites' : 'Save Favorite'}
                </button>
                <button type="button" class="btn btn--primary" data-modal-add>
                  ${trayQty > 0 ? `Add Another (${trayQty} in Tray)` : 'Add to Tasting Tray'}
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
      });
      root.querySelector('[data-modal-add]').addEventListener('click', () => {
        store.addToTray(item.id, 1);
        onNotify?.(`Added ${item.name} to tasting tray`);
      });

      if (justOpened) {
        root.querySelector('[data-close-modal]')?.focus();
      }
    };
  }

  App.createFoodModal = createFoodModal;
})(window.CrumbApp = window.CrumbApp || {});
