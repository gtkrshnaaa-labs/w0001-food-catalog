(function (App) {
  'use strict';

  const SEARCH_ICON = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  `;

  const TRAY_ICON = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  `;

  function createHeader(root, store) {
    root.innerHTML = `
      <div class="site-header__inner">
        <a href="#top" class="brand" aria-label="Crumb &amp; Co. Home">
          <span class="brand__mark" aria-hidden="true">C</span>
          <span class="brand__text">
            <span class="brand__name">Crumb &amp; Co.</span>
            <span class="brand__tag">Artisan Food Catalog</span>
          </span>
        </a>

        <div class="header-actions">
          <label class="search-field" aria-label="Search dishes">
            <span class="search-field__icon">${SEARCH_ICON}</span>
            <input
              type="search"
              class="search-field__input"
              placeholder="Search dishes, flavors..."
              data-search-input
              autocomplete="off"
            />
          </label>

          <button type="button" class="tray-button" data-open-tray aria-label="Open tasting tray">
            ${TRAY_ICON}
            <span>Tray</span>
            <span class="tray-button__count" data-tray-count>0</span>
          </button>
        </div>
      </div>
    `;

    const searchInput = root.querySelector('[data-search-input]');
    const trayButton = root.querySelector('[data-open-tray]');
    const trayCount = root.querySelector('[data-tray-count]');

    searchInput.addEventListener('input', (event) => {
      store.setSearchQuery(event.target.value);
    });

    trayButton.addEventListener('click', () => {
      store.setTrayOpen(true);
    });

    return function updateHeader() {
      const { count } = store.getTraySummary();
      trayCount.textContent = String(count);
      trayCount.dataset.empty = count === 0 ? 'true' : 'false';
    };
  }

  App.createHeader = createHeader;
})(window.CrumbApp = window.CrumbApp || {});
