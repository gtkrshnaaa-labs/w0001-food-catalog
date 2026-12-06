(function (App) {
  'use strict';

  const SPARK_ICON = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 2.8l2.2 6.6 6.6 2.2-6.6 2.2L12 20.4l-2.2-6.6L3.2 11.6l6.6-2.2z"></path>
    </svg>
  `;

  const HEART_ICON = `
    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
  `;

  function renderHero(root, featuredItem, totalCount, onExplore, onOpenFeatured) {
    root.innerHTML = `
      <div class="hero__content">
        <p class="hero__eyebrow">
          <span class="hero__dot" aria-hidden="true"></span>
          Ovens on at 6:30
        </p>
        <h1 class="hero__title">
          Good food.<br />
          <span class="hero__highlight">Sunny mood.</span>
        </h1>
        <p class="hero__subtitle">
          Pancakes with too much maple, croissants with ceremonial matcha, and a ramen bowl worth staying for. Build a tray and we will plate it at the counter.
        </p>
        <div class="hero__actions">
          <button type="button" class="btn btn--primary" data-hero-explore>
            Browse the menu
          </button>
          ${
            featuredItem
              ? `<button type="button" class="btn btn--ghost" data-hero-featured>Inspect ${featuredItem.name}</button>`
              : ''
          }
        </div>

        <ul class="hero__facts">
          <li>
            <strong>${totalCount}</strong>
            <span>dishes made today</span>
          </li>
          <li>
            <strong>6:30</strong>
            <span>ovens on</span>
          </li>
          <li>
            <strong>In-house</strong>
            <span>bread, broth, caramel</span>
          </li>
        </ul>
      </div>

      ${
        featuredItem
          ? `
        <div class="hero__stage">
          <span class="hero__sun" aria-hidden="true"></span>
          <span class="hero__spark hero__spark--one" aria-hidden="true">${SPARK_ICON}</span>
          <span class="hero__spark hero__spark--two" aria-hidden="true">${SPARK_ICON}</span>

          <div class="hero__showcase" data-hero-featured-card>
            <span class="hero__showcase-badge">${featuredItem.badge}</span>
            <img
              src="${featuredItem.image}"
              alt="${featuredItem.name}"
              class="hero__showcase-img"
              width="900"
              height="900"
              loading="eager"
              fetchpriority="high"
              decoding="async"
              data-dish-image
            />
            <div class="hero__showcase-meta">
              <div>
                <p class="hero__showcase-name">${featuredItem.name}</p>
                <p class="hero__showcase-sub">${featuredItem.prepTime} &middot; ${featuredItem.calories} kcal</p>
              </div>
              <span class="hero__showcase-price">$${featuredItem.price.toFixed(2)}</span>
            </div>
          </div>

          <span class="hero__note">
            <span class="hero__note-icon" aria-hidden="true">${HEART_ICON}</span>
            Baked with cultured butter
          </span>
        </div>
      `
          : ''
      }
    `;

    root.querySelector('[data-hero-explore]')?.addEventListener('click', onExplore);
    root.querySelector('[data-hero-featured]')?.addEventListener('click', () => {
      if (featuredItem) onOpenFeatured(featuredItem.id);
    });
  }

  App.renderHero = renderHero;
})(window.CrumbApp = window.CrumbApp || {});
