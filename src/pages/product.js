(function (App) {
  'use strict';

  function initProduct(store, notify) {
    const root = document.getElementById('product-detail');
    if (!root) return () => {};
    const id = document.body.dataset.product;
    const item = App.FOOD_ITEMS.find((entry) => entry.id === id);
    const detail = App.PRODUCT_DETAILS[id];

    if (!item || !detail) {
      root.innerHTML = `
        <div class="empty-state">
          <h1 class="empty-state__title">That plate is not on the menu.</h1>
          <p class="empty-state__desc">The dish may have sold out or changed with the season.</p>
          <a class="btn btn--primary btn--sm" href="pages/menu.html">Back to the menu</a>
        </div>
      `;
      return () => {};
    }

    const related = App.FOOD_ITEMS.filter((entry) => entry.id !== item.id)
      .sort((a, b) => {
        const aMatch = a.category === item.category ? 0 : 1;
        const bMatch = b.category === item.category ? 0 : 1;
        return aMatch - bMatch;
      })
      .slice(0, 3);

    const sync = App.createProductDetail(root, item, detail, related, store, notify);
    return sync;
  }

  App.initProduct = initProduct;
})(window.CrumbApp = window.CrumbApp || {});
