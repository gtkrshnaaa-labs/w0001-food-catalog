(function (App) {
  'use strict';

  const HEART_ICON = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
    </svg>
  `;

  const PLUS_ICON = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  `;

  function createFoodCard(item, { isFavorite, trayQty, position }, store, onNotify) {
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
          loading="eager"
          decoding="sync"
          data-dish-image
        />
      </div>

      <div class="food-card__body">
        <div class="food-card__eyebrow">
          <p class="food-card__flag">
            <span class="food-card__index" aria-hidden="true">${String(position).padStart(2, '0')}</span>
            <span class="food-card__badge-text">${item.badge}</span>
            <span class="food-card__category">${item.category}</span>
          </p>
          <button
            type="button"
            class="food-card__fav ${isFavorite ? 'is-favorite' : ''}"
            data-toggle-fav
            aria-label="${isFavorite ? 'Remove from favorites' : 'Save to favorites'}"
            aria-pressed="${isFavorite}"
          >
            ${HEART_ICON}
          </button>
        </div>

        <div class="food-card__title-row" data-open-detail>
          <h3 class="food-card__title">${item.name}</h3>
          <span class="food-card__leader" aria-hidden="true"></span>
          <span class="food-card__price">$${item.price.toFixed(2)}</span>
        </div>

        <p class="food-card__desc" data-open-detail>${item.description}</p>
        <p class="food-card__meta-line">${item.prepTime} &middot; ${item.dietary.join(' &middot; ')}</p>

        <div class="food-card__footer">
          <button
            type="button"
            class="food-card__details"
            data-open-detail
            data-details
            aria-label="View details for ${item.name}"
          >
            Details
          </button>
          <button
            type="button"
            class="btn btn--line btn--sm ${trayQty > 0 ? 'is-in-tray' : ''}"
            data-add-tray
          >
            ${PLUS_ICON}
            <span>${trayQty > 0 ? `In tray (${trayQty})` : 'Add to tray'}</span>
            <span class="sr-only"> ${item.name}</span>
          </button>
        </div>
      </div>
    `;

    card.querySelectorAll('[data-open-detail]').forEach((element) => {
      element.addEventListener('click', () => store.openModal(item.id));
    });

    card.querySelector('[data-toggle-fav]').addEventListener('click', () => {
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
