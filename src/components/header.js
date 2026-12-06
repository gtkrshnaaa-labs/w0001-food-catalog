(function (App) {
  'use strict';

  const COOKIE_ICON = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5"></circle>
      <circle cx="9.2" cy="9.8" r="1" fill="currentColor" stroke="none"></circle>
      <circle cx="15" cy="9.8" r="1" fill="currentColor" stroke="none"></circle>
      <circle cx="15.6" cy="14.8" r="0.9" fill="currentColor" stroke="none"></circle>
      <path d="M8.7 13.6c.8 1.4 2 2.1 3.3 2.1s2.5-.7 3.3-2.1"></path>
    </svg>
  `;

  const SEARCH_ICON = `
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  `;

  const CLEAR_ICON = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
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
        <a href="#top" class="brand">
          <span class="brand__mark" aria-hidden="true">${COOKIE_ICON}</span>
          <span class="brand__text">
            <span class="brand__name">Crumb &amp; Co.</span>
            <span class="brand__tag">Bakery &amp; happy plates</span>
          </span>
          <span class="sr-only">back to home</span>
        </a>

        <div class="header-actions">
          <form class="search-field" role="search" data-search-form>
            <label class="sr-only" for="dish-search">Search dishes</label>
            <span class="search-field__icon">${SEARCH_ICON}</span>
            <input
              id="dish-search"
              type="search"
              class="search-field__input"
              placeholder="Search dishes..."
              data-search-input
              autocomplete="off"
            />
            <button type="button" class="search-field__clear" data-search-clear aria-label="Clear search" hidden>
              ${CLEAR_ICON}
            </button>
          </form>

          <button
            type="button"
            class="tray-button"
            data-open-tray
            aria-haspopup="dialog"
            aria-controls="tray-drawer"
            aria-expanded="false"
            aria-label="Open tasting tray"
          >
            ${TRAY_ICON}
            <span class="tray-button__label">Tray</span>
            <span class="tray-button__count" data-tray-count>0</span>
          </button>
        </div>
      </div>
    `;

    const searchForm = root.querySelector('[data-search-form]');
    const searchInput = root.querySelector('[data-search-input]');
    const searchClear = root.querySelector('[data-search-clear]');
    const trayButton = root.querySelector('[data-open-tray]');
    const trayCount = root.querySelector('[data-tray-count]');

    searchForm.addEventListener('submit', (event) => event.preventDefault());

    searchInput.addEventListener('input', (event) => {
      store.setSearchQuery(event.target.value);
    });

    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && searchInput.value) {
        event.stopPropagation();
        searchInput.value = '';
        store.setSearchQuery('');
      }
    });

    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      store.setSearchQuery('');
      searchInput.focus();
    });

    trayButton.addEventListener('click', () => {
      store.setTrayOpen(true);
    });

    function syncScrolledState() {
      root.classList.toggle('is-scrolled', window.scrollY > 8);
    }

    window.addEventListener('scroll', syncScrolledState, { passive: true });
    syncScrolledState();

    return function updateHeader(state) {
      const { count } = store.getTraySummary();
      trayCount.textContent = String(count);
      trayCount.dataset.empty = count === 0 ? 'true' : 'false';
      trayButton.setAttribute('aria-expanded', String(state.isTrayOpen));
      trayButton.setAttribute(
        'aria-label',
        `Open tasting tray, ${count} ${count === 1 ? 'item' : 'items'}`
      );
      searchClear.hidden = state.searchQuery.length === 0;
    };
  }

  App.createHeader = createHeader;
})(window.CrumbApp = window.CrumbApp || {});
