(function (App) {
  'use strict';

  const HEART_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
  `;

  const PLUS_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  `;

  function meters(profile) {
    const rows = [
      ['Sweetness', profile.sweet],
      ['Savory', profile.savory],
      ['Richness', profile.richness],
    ];
    return rows
      .map(([label, value]) => {
        const dots = Array.from({ length: 5 }, (_, index) => {
          return `<span class="meter-dot ${index < value ? 'is-filled' : ''}"></span>`;
        }).join('');
        return `
          <div class="meter-row">
            <span class="meter-row__label">${label}</span>
            <span class="meter-row__meter">
              <span class="meter-row__dots" aria-hidden="true">${dots}</span>
              <span class="meter-row__value">${value}/5</span>
            </span>
          </div>
        `;
      })
      .join('');
  }

  function createProductDetail(root, item, detail, relatedItems, store, onNotify) {
    const productPath = (id) => `pages/products/${id}.html`;
    const initial = store.getState();
    const isFavorite = initial.favorites.has(item.id);
    const trayQty = initial.tray[item.id] || 0;

    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="index.html">Home</a>
        <span aria-hidden="true">/</span>
        <a href="pages/menu.html">Menu</a>
        <span aria-hidden="true">/</span>
        <span>${item.name}</span>
      </nav>

      <header class="product-hero">
        <div class="product-hero__media" data-category="${item.category}">
          <img
            src="${item.image}"
            alt="${item.name}"
            class="product-hero__img"
            width="720"
            height="720"
            loading="eager"
            decoding="async"
            data-dish-image
          />
          <span class="food-card__badge">
            <span class="food-card__badge-dot" aria-hidden="true"></span>
            ${item.badge}
          </span>
        </div>

        <div class="product-hero__info">
          <p class="section-eyebrow">${item.category} / ${item.badge}</p>
          <h1 class="product-hero__title">${item.name}</h1>
          <p class="product-hero__price">$${item.price.toFixed(2)}</p>
          <p class="product-hero__desc">${detail.longDescription}</p>

          <div class="product-meta">
            <span>${item.prepTime} prep</span>
            <span>${item.calories} kcal</span>
            <span>${item.dietary.join(' / ')}</span>
          </div>

          <div class="product-actions">
            <button type="button" class="btn btn--primary" data-product-add>
              ${PLUS_ICON} <span data-product-add-label>${trayQty > 0 ? `In tray (${trayQty})` : 'Add to tray'}</span>
            </button>
            <button type="button" class="btn btn--soft ${isFavorite ? 'is-saved' : ''}" data-product-fav>
              ${HEART_ICON} <span data-product-fav-label>${isFavorite ? 'Saved favorite' : 'Save favorite'}</span>
            </button>
          </div>

          <p class="product-hero__note">Full composition, allergens, and source notes are below.</p>
        </div>
      </header>

      <section class="product-section" aria-labelledby="composition-title">
        <div class="section-heading">
          <p class="section-eyebrow">Composition</p>
          <h2 id="composition-title">What is on the plate.</h2>
          <p>Built in-house, measured at the pass, and finished when the order lands.</p>
        </div>
        <div class="composition-grid">
          <div class="composition-table">
            ${detail.composition
              .map(
                (entry) => `
              <div class="composition-row">
                <span class="composition-row__name">${entry.name}</span>
                <span class="composition-row__amount">${entry.amount}</span>
                <span class="composition-row__note">${entry.note}</span>
              </div>`
              )
              .join('')}
          </div>
          <aside class="allergen-card">
            <p class="side-label">Allergens</p>
            <h3>${detail.allergens.length ? 'Please note' : 'No declared allergens'}</h3>
            <div class="allergen-list">
              ${
                detail.allergens.length
                  ? detail.allergens.map((allergen) => `<span>${allergen}</span>`).join('')
                  : '<span>None on the menu description</span>'
              }
            </div>
            <p class="allergen-note">Cross-contact is possible in a working kitchen. Tell the counter if you have a severe allergy.</p>
          </aside>
        </div>
      </section>

      <section class="product-section product-section--split" aria-labelledby="nutrition-title">
        <div class="nutrition-card">
          <p class="section-eyebrow">Nutrition</p>
          <h2 id="nutrition-title">The numbers.</h2>
          <dl class="nutrition-grid">
            <div><dt>Calories</dt><dd>${detail.nutrition.calories}</dd></div>
            <div><dt>Protein</dt><dd>${detail.nutrition.protein}</dd></div>
            <div><dt>Carbs</dt><dd>${detail.nutrition.carbs}</dd></div>
            <div><dt>Fat</dt><dd>${detail.nutrition.fat}</dd></div>
            <div><dt>Sugar</dt><dd>${detail.nutrition.sugar}</dd></div>
            <div><dt>Fibre</dt><dd>${detail.nutrition.fibre}</dd></div>
          </dl>
        </div>
        <div class="taste-card">
          <p class="section-eyebrow">Taste profile</p>
          <h2>How it lands.</h2>
          <div class="taste-meters">${meters(item.tasteProfile)}</div>
          <p class="taste-card__note">A rough house scale, not a lab result. Taste the plate and decide for yourself.</p>
        </div>
      </section>

      <section class="product-section product-section--notes" aria-labelledby="notes-title">
        <div class="chef-note">
          <p class="section-eyebrow">Chef's note</p>
          <h2 id="notes-title">${detail.chefNote}</h2>
          <p class="chef-note__signature">Crumb &amp; Co. Kitchen</p>
        </div>
        <dl class="detail-list">
          <div><dt>Pair with</dt><dd>${detail.pairing}</dd></div>
          <div><dt>Sourcing</dt><dd>${detail.sourcing}</dd></div>
          <div><dt>At the table</dt><dd>${detail.serving}</dd></div>
        </dl>
      </section>

      <section class="product-section product-related" aria-labelledby="related-title">
        <div class="section-heading section-heading--row">
          <div>
            <p class="section-eyebrow">Keep eating</p>
            <h2 id="related-title">More from the menu.</h2>
          </div>
          <a class="text-link" href="pages/menu.html">See the full menu</a>
        </div>
        <div class="related-grid">
          ${relatedItems
            .map(
              (related) => `
            <a class="related-card" href="${productPath(related.id)}">
              <span class="related-card__media" data-category="${related.category}">
                <img src="${related.image}" alt="${related.name}" width="720" height="720" loading="lazy" decoding="async" data-dish-image />
              </span>
              <span class="related-card__copy">
                <strong>${related.name}</strong>
                <span>${related.category} / $${related.price.toFixed(2)}</span>
              </span>
              <span class="related-card__arrow" aria-hidden="true">-></span>
            </a>`
            )
            .join('')}
        </div>
      </section>
    `;

    function syncActions(state) {
      const qty = state.tray[item.id] || 0;
      const favorite = state.favorites.has(item.id);
      const addLabel = root.querySelector('[data-product-add-label]');
      const favLabel = root.querySelector('[data-product-fav-label]');
      const favButton = root.querySelector('[data-product-fav]');
      if (addLabel) addLabel.textContent = qty > 0 ? `In tray (${qty})` : 'Add to tray';
      if (favLabel) favLabel.textContent = favorite ? 'Saved favorite' : 'Save favorite';
      if (favButton) {
        favButton.classList.toggle('is-saved', favorite);
        favButton.setAttribute('aria-pressed', String(favorite));
      }
    }

    root.querySelector('[data-product-add]').addEventListener('click', () => {
      store.addToTray(item.id, 1);
      onNotify?.(`Added ${item.name} to tasting tray`);
      syncActions(store.getState());
    });

    root.querySelector('[data-product-fav]').addEventListener('click', () => {
      store.toggleFavorite(item.id);
      const favorite = store.getState().favorites.has(item.id);
      onNotify?.(favorite ? `Saved ${item.name} to favorites` : `Removed ${item.name} from favorites`);
      syncActions(store.getState());
    });

    syncActions(store.getState());
    return syncActions;
  }

  App.createProductDetail = createProductDetail;
})(window.CrumbApp = window.CrumbApp || {});
