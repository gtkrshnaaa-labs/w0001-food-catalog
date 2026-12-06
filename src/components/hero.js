(function (App) {
  'use strict';

  function renderHero(root, featuredItem, onExplore, onOpenFeatured) {
    root.innerHTML = `
      <div class="hero__content">
        <div class="hero__eyebrow">
          <span class="hero__dot" aria-hidden="true"></span>
          <span>Freshly Crafted Daily</span>
        </div>
        <h1 class="hero__title">Warm bites, sweet mornings, and joyful plates.</h1>
        <p class="hero__subtitle">
          Explore our curated 3D-illustrated kitchen catalog. Filter by mood, inspect every ingredient, and build your personal tasting tray.
        </p>
        <div class="hero__actions">
          <button type="button" class="btn btn--primary" data-hero-explore>Browse Full Menu</button>
          ${
            featuredItem
              ? `<button type="button" class="btn btn--ghost" data-hero-featured>Inspect ${featuredItem.name}</button>`
              : ''
          }
        </div>
      </div>

      ${
        featuredItem
          ? `
        <div class="hero__showcase" data-hero-featured-card role="button" tabindex="0" aria-label="View ${featuredItem.name}">
          <div class="hero__showcase-badge">${featuredItem.badge}</div>
          <img
            src="${featuredItem.image}"
            alt="${featuredItem.name}"
            class="hero__showcase-img"
            loading="eager"
          />
          <div class="hero__showcase-meta">
            <div>
              <p class="hero__showcase-name">${featuredItem.name}</p>
              <p class="hero__showcase-sub">${featuredItem.prepTime} &middot; ${featuredItem.calories} kcal</p>
            </div>
            <span class="hero__showcase-price">$${featuredItem.price.toFixed(2)}</span>
          </div>
        </div>
      `
          : ''
      }
    `;

    root.querySelector('[data-hero-explore]')?.addEventListener('click', onExplore);
    root.querySelector('[data-hero-featured]')?.addEventListener('click', () => {
      if (featuredItem) onOpenFeatured(featuredItem.id);
    });
    const card = root.querySelector('[data-hero-featured-card]');
    if (card && featuredItem) {
      card.addEventListener('click', () => onOpenFeatured(featuredItem.id));
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpenFeatured(featuredItem.id);
        }
      });
    }
  }

  App.renderHero = renderHero;
})(window.CrumbApp = window.CrumbApp || {});
