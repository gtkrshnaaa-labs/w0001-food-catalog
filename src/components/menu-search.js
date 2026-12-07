(function (App) {
  'use strict';

  const SEARCH_ICON = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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

  function createMenuSearch(root, store) {
    root.innerHTML = `
      <form class="menu-search" role="search" data-menu-search>
        <label class="sr-only" for="menu-search-input">Search the menu</label>
        <span class="menu-search__icon">${SEARCH_ICON}</span>
        <input
          id="menu-search-input"
          type="search"
          class="menu-search__input"
          placeholder="Search dishes, ingredients, cravings..."
          autocomplete="off"
          data-menu-search-input
        />
        <button type="button" class="menu-search__clear" data-menu-search-clear aria-label="Clear search" hidden>
          ${CLEAR_ICON}
        </button>
      </form>
    `;

    const form = root.querySelector('[data-menu-search]');
    const input = root.querySelector('[data-menu-search-input]');
    const clear = root.querySelector('[data-menu-search-clear]');

    form.addEventListener('submit', (event) => event.preventDefault());

    input.addEventListener('input', () => {
      store.setSearchQuery(input.value);
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && input.value) {
        event.stopPropagation();
        input.value = '';
        store.setSearchQuery('');
      }
    });

    clear.addEventListener('click', () => {
      input.value = '';
      store.setSearchQuery('');
      input.focus();
    });

    return {
      input,
      update(state) {
        clear.hidden = state.searchQuery.length === 0;
      },
    };
  }

  App.createMenuSearch = createMenuSearch;
})(window.CrumbApp = window.CrumbApp || {});
