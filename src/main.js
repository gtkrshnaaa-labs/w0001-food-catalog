(function (App) {
  'use strict';

  const {
    FOOD_ITEMS,
    createCatalogState,
    createHeader,
    createFooter,
    createFoodModal,
    createTrayDrawer,
    initHome,
    initMenu,
    initProduct,
    initBlog,
  } = App;

  function installDishImageFallback() {
    const placeholderUrl = new URL(App.PLACEHOLDER_IMAGE, document.baseURI).href;

    document.addEventListener(
      'error',
      (event) => {
        const image = event.target;
        if (!(image instanceof HTMLImageElement) || !image.matches('[data-dish-image]')) return;
        if (image.src === placeholderUrl) return;
        image.src = App.PLACEHOLDER_IMAGE;
      },
      true
    );
  }

  function initApp() {
    installDishImageFallback();

    const page = document.body.dataset.page || 'home';
    const store = createCatalogState(FOOD_ITEMS);

    const headerRoot = document.getElementById('site-header');
    const footerRoot = document.getElementById('site-footer');
    const modalRoot = document.getElementById('food-modal');
    const trayRoot = document.getElementById('tray-drawer');
    const toastRoot = document.getElementById('live-toast');

    let toastTimer = null;
    function notify(message) {
      if (!toastRoot) return;
      toastRoot.textContent = message;
      toastRoot.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastRoot.classList.remove('is-visible');
      }, 2600);
    }

    const updateHeader = headerRoot ? createHeader(headerRoot, store, { page }) : null;
    if (footerRoot) createFooter(footerRoot);

    const updateModal = createFoodModal(modalRoot, store, notify);
    const updateTrayDrawer = createTrayDrawer(trayRoot, store, notify);

    let pageUpdate = () => {};

    if (page === 'home') {
      initHome();
    } else if (page === 'menu') {
      pageUpdate = initMenu(store, notify);
    } else if (page === 'product') {
      pageUpdate = initProduct(store, notify);
    } else if (page === 'blog-index' || page === 'blog-post') {
      initBlog();
    }

    function renderAll(state) {
      updateHeader?.(state);
      pageUpdate(state);
      updateModal(state);
      updateTrayDrawer(state);
    }

    store.subscribe(renderAll);
    renderAll(store.getState());
  }

  document.addEventListener('DOMContentLoaded', initApp);
})(window.CrumbApp = window.CrumbApp || {});
