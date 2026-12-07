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

  const TRAY_ICON = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <path d="M16 10a4 4 0 0 1-8 0"></path>
    </svg>
  `;

  const NAV_ITEMS = [
    { id: 'menu', label: 'Menu', href: 'pages/menu.html' },
    { id: 'journal', label: 'Journal', href: 'pages/blog/index.html' },
    { id: 'story', label: 'Story', href: 'pages/story.html' },
    { id: 'visit', label: 'Visit', href: 'pages/visit.html' },
  ];

  function navIdForPage(page) {
    if (page === 'product') return 'menu';
    if (page === 'blog-index' || page === 'blog-post') return 'journal';
    return page;
  }

  function createHeader(root, store, { page }) {
    const activeId = navIdForPage(page);

    root.innerHTML = `
      <div class="site-header__inner">
        <a href="index.html" class="brand">
          <span class="brand__mark" aria-hidden="true">${COOKIE_ICON}</span>
          <span class="brand__text">
            <span class="brand__name">Crumb &amp; Co.</span>
            <span class="brand__tag">Bakery &amp; kitchen journal</span>
          </span>
          <span class="sr-only">back to home</span>
        </a>

        <nav class="site-nav" id="site-nav" aria-label="Primary">
          ${NAV_ITEMS.map(
            (item) => `
            <a href="${item.href}" class="site-nav__link ${activeId === item.id ? 'is-active' : ''}" ${activeId === item.id ? 'aria-current="page"' : ''}>
              ${item.label}
            </a>`
          ).join('')}
        </nav>

        <div class="header-actions">
          <button
            type="button"
            class="nav-toggle"
            data-nav-toggle
            aria-controls="site-nav"
            aria-expanded="false"
            aria-label="Open navigation"
          >
            <span></span><span></span><span></span>
          </button>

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

    const navToggle = root.querySelector('[data-nav-toggle]');
    const trayButton = root.querySelector('[data-open-tray]');
    const trayCount = root.querySelector('[data-tray-count]');

    function setNavigation(open) {
      root.classList.toggle('is-nav-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    }

    navToggle.addEventListener('click', () => {
      setNavigation(!root.classList.contains('is-nav-open'));
    });

    root.querySelectorAll('.site-nav__link').forEach((link) => {
      link.addEventListener('click', () => setNavigation(false));
    });

    document.addEventListener('click', (event) => {
      if (!root.classList.contains('is-nav-open')) return;
      if (root.contains(event.target)) return;
      setNavigation(false);
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && root.classList.contains('is-nav-open')) {
        setNavigation(false);
        navToggle.focus();
      }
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
    };
  }

  App.createHeader = createHeader;
})(window.CrumbApp = window.CrumbApp || {});
