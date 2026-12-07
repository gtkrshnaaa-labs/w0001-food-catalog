(function (App) {
  'use strict';

  const CLOSE_ICON = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  `;

  const BAG_ICON = `
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  `;

  function createTrayDrawer(root, store, onNotify) {
    root.className = 'drawer-backdrop';
    root.setAttribute('aria-hidden', 'true');

    let wasOpen = false;
    let lastFocusedEl = null;
    const trap = App.trapFocus(root);

    root.addEventListener('click', (event) => {
      if (event.target === root) store.setTrayOpen(false);
    });

    window.addEventListener('keydown', (event) => {
      if (!store.getState().isTrayOpen) return;
      if (event.key === 'Escape') {
        store.setTrayOpen(false);
        return;
      }
      trap(event);
    });

    function browseMenu() {
      store.setTrayOpen(false);
      const target = document.getElementById('catalog-title');
      if (!target) {
        window.location.href = 'pages/menu.html';
        return;
      }
      target.setAttribute('tabindex', '-1');
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.focus({ preventScroll: true });
    }

    return function updateTrayDrawer(state) {
      if (!state.isTrayOpen) {
        if (wasOpen) {
          wasOpen = false;
          root.classList.remove('is-open');
          root.setAttribute('aria-hidden', 'true');
          if (lastFocusedEl && lastFocusedEl.isConnected) {
            lastFocusedEl.focus();
          }
          lastFocusedEl = null;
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
        <div class="tray-drawer" role="dialog" aria-modal="true" aria-label="Tasting tray">
          <div class="tray-drawer__header">
            <div>
              <p class="tray-drawer__eyebrow">Your picks</p>
              <h2 class="tray-drawer__title">Tasting tray</h2>
              <p class="tray-drawer__sub">${count} ${count === 1 ? 'item' : 'items'} ready to enjoy</p>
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
                <span class="tray-empty__icon" aria-hidden="true">${BAG_ICON}</span>
                <h3 class="tray-empty__title">Your tray is waiting</h3>
                <p class="tray-empty__desc">Add a few happy plates from the menu and they will show up here.</p>
                <button type="button" class="btn btn--soft btn--sm" data-browse-menu>Browse the menu</button>
              </div>
            `
                : entries
                    .map(
                      ({ item, qty }) => `
                <div class="tray-item">
                  <img
                    src="${item.image}"
                    alt="${item.name}"
                    class="tray-item__img"
                    width="720"
                    height="720"
                    loading="lazy"
                    decoding="async"
                    data-dish-image
                  />
                  <div class="tray-item__info">
                    <p class="tray-item__name">${item.name}</p>
                    <p class="tray-item__meta">$${item.price.toFixed(2)} each</p>
                  </div>
                  <div class="tray-qty">
                    <button
                      type="button"
                      class="tray-qty__btn"
                      data-tray-dec="${item.id}"
                      aria-label="Decrease ${item.name} quantity"
                    >-</button>
                    <span class="tray-qty__val" aria-label="Quantity">${qty}</span>
                    <button
                      type="button"
                      class="tray-qty__btn"
                      data-tray-inc="${item.id}"
                      aria-label="Increase ${item.name} quantity"
                    >+</button>
                  </div>
                </div>
              `
                    )
                    .join('')
            }
          </div>

          <div class="tray-drawer__footer">
            <div class="tray-total">
              <span>Estimated total</span>
              <strong>$${total.toFixed(2)}</strong>
            </div>
            <p class="tray-drawer__note">We plate every order fresh at the counter.</p>
            <div class="tray-drawer__actions">
              <button type="button" class="btn btn--soft" data-clear-tray ${entries.length === 0 ? 'disabled' : ''}>
                Clear
              </button>
              <button type="button" class="btn btn--primary" data-checkout-tray ${entries.length === 0 ? 'disabled' : ''}>
                Place tasting order
              </button>
            </div>
          </div>
        </div>
      `;

      root.classList.add('is-open');
      root.setAttribute('aria-hidden', 'false');

      root.querySelector('[data-close-tray]').addEventListener('click', () => store.setTrayOpen(false));
      root.querySelector('[data-browse-menu]')?.addEventListener('click', browseMenu);

      root.querySelector('[data-clear-tray]')?.addEventListener('click', () => {
        store.clearTray();
        onNotify?.('Tasting tray cleared');
        root.querySelector('[data-browse-menu]')?.focus();
      });

      root.querySelector('[data-checkout-tray]')?.addEventListener('click', () => {
        store.clearTray();
        store.setTrayOpen(false);
        onNotify?.('Order placed. We will have your tray ready at the counter.');
      });

      if (justOpened) {
        root.querySelector('[data-close-tray]')?.focus();
      }

      root.querySelectorAll('[data-tray-dec]').forEach((button) => {
        button.addEventListener('click', () => {
          const id = button.dataset.trayDec;
          store.addToTray(id, -1);
          const nextButton =
            root.querySelector(`[data-tray-dec="${id}"]`) ??
            root.querySelector('[data-close-tray]');
          nextButton?.focus();
        });
      });

      root.querySelectorAll('[data-tray-inc]').forEach((button) => {
        button.addEventListener('click', () => {
          const id = button.dataset.trayInc;
          store.addToTray(id, 1);
          root.querySelector(`[data-tray-inc="${id}"]`)?.focus();
        });
      });
    };
  }

  App.createTrayDrawer = createTrayDrawer;
})(window.CrumbApp = window.CrumbApp || {});
