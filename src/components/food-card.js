(function (App) {
  'use strict';

  const HEART_ICON = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
  `;

  const PLUS_ICON = `
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  `;

  const CHECK_ICON = `
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  `;

  function createFoodCard(item, { isFavorite, trayQty }, store, onNotify) {
    const card = document.createElement('article');
    card.className = 'food-card';
    card.dataset.itemId = item.id;
    card.dataset.category = item.category;

    card.innerHTML = `
      <div class="food-card__media" data-open-detail>
        <img
          src="${item.image}"
          alt="${item.name}"
          class="food-card__img"
          width="900"
          height="900"
          decoding="async"
          data-dish-image
        />
        <span class="food-card__badge">
          <span class="food-card__badge-dot" aria-hidden="true"></span>
          ${item.badge}
        </span>
        <button
          type="button"
          class="food-card__fav ${isFavorite ? 'is-favorite' : ''}"
          data-toggle-fav
          aria-label="${isFavorite ? 'Remove from favorites' : 'Save to favorites'}"
          aria-pressed="${isFavorite}"
        >
          ${HEART_ICON}
        </button>
        ${
          trayQty > 0
            ? `<span class="food-card__tray-flag">${CHECK_ICON} In tray: ${trayQty}</span>`
            : ''
        }
      </div>

      <div class="food-card__body">
        <div class="food-card__top" data-open-detail>
          <div class="food-card__heading">
            <span class="food-card__kicker">${item.category}</span>
            <h3 class="food-card__title">${item.name}</h3>
          </div>
          <span class="food-card__price">$${item.price.toFixed(2)}</span>
        </div>
        <p class="food-card__desc" data-open-detail>${item.description}</p>

        <div class="food-card__tags">
          ${item.dietary.map((tag) => `<span class="diet-tag">${tag}</span>`).join('')}
          <span class="meta-chip">${item.prepTime}</span>
        </div>

        <div class="food-card__footer">
          <button
            type="button"
            class="btn btn--soft btn--sm"
            data-open-detail
            data-details
            aria-label="View details for ${item.name}"
          >
            Details
          </button>
          <button type="button" class="btn btn--primary btn--sm" data-add-tray>
            ${PLUS_ICON}
            <span>${trayQty > 0 ? `In tray (${trayQty})` : 'Add to tray'}</span>
            <span class="sr-only"> ${item.name}</span>
          </button>
        </div>
      </div>
    `;

    card.querySelectorAll('[data-open-detail]').forEach((element) => {
      element.addEventListener('click', (event) => {
        if (event.target.closest('[data-toggle-fav]')) return;
        store.openModal(item.id);
      });
    });

    card.querySelector('[data-toggle-fav]').addEventListener('click', (event) => {
      event.stopPropagation();
      store.toggleFavorite(item.id);
      onNotify?.(isFavorite ? `Removed ${item.name} from favorites` : `Saved ${item.name} to favorites`);
    });

    card.querySelector('[data-add-tray]').addEventListener('click', () => {
      store.addToTray(item.id, 1);
      onNotify?.(`Added ${item.name} to tasting tray`);
    });

    return card;
  }

  App.createFoodCard = createFoodCard;
})(window.CrumbApp = window.CrumbApp || {});
