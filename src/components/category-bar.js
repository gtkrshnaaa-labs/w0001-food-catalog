(function (App) {
  'use strict';

  function createCategoryBar(root, categories, store) {
    root.innerHTML = `
      <div class="category-bar__pills" role="tablist" aria-label="Food categories">
        ${categories
          .map(
            (cat) => `
            <button
              type="button"
              role="tab"
              class="category-pill"
              data-category-id="${cat.id}"
              aria-selected="false"
            >
              ${cat.label}
            </button>
          `
          )
          .join('')}
      </div>
      <p class="category-bar__count" data-result-count></p>
    `;

    const pills = Array.from(root.querySelectorAll('[data-category-id]'));
    const resultCount = root.querySelector('[data-result-count]');

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        store.setCategory(pill.dataset.categoryId);
      });
    });

    return function updateCategoryBar(state) {
      pills.forEach((pill) => {
        const isActive = pill.dataset.categoryId === state.activeCategory;
        pill.classList.toggle('is-active', isActive);
        pill.setAttribute('aria-selected', String(isActive));
      });

      const filtered = store.getFilteredItems();
      resultCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'dish' : 'dishes'} shown`;
    };
  }

  App.createCategoryBar = createCategoryBar;
})(window.CrumbApp = window.CrumbApp || {});
