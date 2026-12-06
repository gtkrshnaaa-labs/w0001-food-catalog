(function (App) {
  'use strict';

  function createCategoryBar(root, categories, store) {
    root.innerHTML = `
      <div class="category-bar__pills" role="group" aria-label="Filter the menu by category">
        ${categories
          .map(
            (cat) => `
            <button
              type="button"
              class="category-pill"
              data-category-id="${cat.id}"
              aria-pressed="false"
            >
              <span class="category-pill__label">${cat.label}</span>
              <span class="category-pill__count" data-category-count="${cat.id}">0</span>
            </button>
          `
          )
          .join('')}
      </div>
      <p class="category-bar__count" data-result-count role="status" aria-live="polite"></p>
    `;

    const pills = Array.from(root.querySelectorAll('[data-category-id]'));
    const resultCount = root.querySelector('[data-result-count]');
    const countNodes = new Map(
      Array.from(root.querySelectorAll('[data-category-count]')).map((node) => [
        node.dataset.categoryCount,
        node,
      ])
    );

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        store.setCategory(pill.dataset.categoryId);
      });
    });

    return function updateCategoryBar(state) {
      const counts = store.getCategoryCounts();

      pills.forEach((pill) => {
        const isActive = pill.dataset.categoryId === state.activeCategory;
        pill.classList.toggle('is-active', isActive);
        pill.setAttribute('aria-pressed', String(isActive));
      });

      countNodes.forEach((node, categoryId) => {
        node.textContent = String(counts[categoryId] || 0);
      });

      const filtered = store.getFilteredItems();
      const dishLabel = filtered.length === 1 ? 'dish' : 'dishes';

      resultCount.textContent = state.searchQuery
        ? `${filtered.length} ${dishLabel} found for "${state.searchQuery}"`
        : `${filtered.length} ${dishLabel} on the menu`;
    };
  }

  App.createCategoryBar = createCategoryBar;
})(window.CrumbApp = window.CrumbApp || {});
