(function (App) {
  'use strict';

  const CLOSE_ICON = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  `;

  function createTrayDrawer(root, store, onNotify) {
    root.className = 'drawer-backdrop';
    root.setAttribute('aria-hidden', 'true');
    let wasOpen = false;
    let lastFocusedEl = null;

    root.addEventListener('click', (event) => {
      if (event.target === root) {
        store.setTrayOpen(false);
      }
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && store.getState().isTrayOpen) {
        store.setTrayOpen(false);
      }
    });

    return function updateTrayDrawer(state) {
      if (!state.isTrayOpen) {
        if (wasOpen) {
          wasOpen = false;
          root.classList.remove('is-open');
          root.setAttribute('aria-hidden', 'true');
          if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
            lastFocusedEl.focus();
            lastFocusedEl = null;
          }
        }
        return;
      }

      const justOpened = !wasOpen;
      if (justOpened) {
        lastFocusedEl = document.activeElement;
        wasOpen = true;
      }

      const { count, total, entries } = store.getTraySummary();

      root.innerHTML = `
        <aside class="tray-drawer" role="dialog" aria-modal="true" aria-label="Tasting Tray">
          <div class="tray-drawer__header">
            <div>
              <h2 class="tray-drawer__title">Your Tasting Tray</h2>
              <p class="tray-drawer__sub">${count} ${count === 1 ? 'item' : 'items'} selected</p>
            </div>
            <button type="button" class="modal-close" data-close-tray aria-label="Close tasting tray">
              ${CLOSE_ICON}
            </button>
          </div>

          <div class="tray-drawer__body">
            ${
              entries.length === 0
                ? `
              <div class="tray-empty">
                <p class="tray-empty__title">Your tray is empty</p>
                <p class="tray-empty__desc">Pick a few dishes from the catalog to build your tasting order.</p>
              </div>
            `
                : entries
                    .map(
                      ({ item, qty }) => `
                <div class="tray-item">
                  <img src="${item.image}" alt="${item.name}" class="tray-item__img" />
                  <div class="tray-item__info">
                    <p class="tray-item__name">${item.name}</p>
                    <p class="tray-item__price">$${(item.price * qty).toFixed(2)}</p>
                  </div>
                  <div class="tray-qty">
                    <button type="button" class="tray-qty__btn" data-tray-dec="${item.id}" aria-label="Decrease quantity">-</button>
                    <span class="tray-qty__val">${qty}</span>
                    <button type="button" class="tray-qty__btn" data-tray-inc="${item.id}" aria-label="Increase quantity">+</button>
                  </div>
                </div>
              `
                    )
                    .join('')
            }
          </div>

          <div class="tray-drawer__footer">
            <div class="tray-total">
              <span>Estimated Total</span>
              <strong>$${total.toFixed(2)}</strong>
            </div>
            <div class="tray-drawer__actions">
              <button type="button" class="btn btn--soft" data-clear-tray ${entries.length === 0 ? 'disabled' : ''}>
                Clear Tray
              </button>
              <button type="button" class="btn btn--primary" data-checkout-tray ${entries.length === 0 ? 'disabled' : ''}>
                Place Tasting Order
              </button>
            </div>
          </div>
        </aside>
      `;

      root.classList.add('is-open');
      root.setAttribute('aria-hidden', 'false');

      root.querySelector('[data-close-tray]').addEventListener('click', () => store.setTrayOpen(false));
      root.querySelector('[data-clear-tray]')?.addEventListener('click', () => {
        store.clearTray();
        onNotify?.('Tasting tray cleared');
      });
      root.querySelector('[data-checkout-tray]')?.addEventListener('click', () => {
        store.clearTray();
        store.setTrayOpen(false);
        onNotify?.('Tasting order placed! Freshly preparing your tray.');
      });

      if (justOpened) {
        root.querySelector('[data-close-tray]')?.focus();
      }

      root.querySelectorAll('[data-tray-dec]').forEach((btn) => {
        btn.addEventListener('click', () => store.addToTray(btn.dataset.trayDec, -1));
      });
      root.querySelectorAll('[data-tray-inc]').forEach((btn) => {
        btn.addEventListener('click', () => store.addToTray(btn.dataset.trayInc, 1));
      });
    };
  }

  App.createTrayDrawer = createTrayDrawer;
})(window.CrumbApp = window.CrumbApp || {});
