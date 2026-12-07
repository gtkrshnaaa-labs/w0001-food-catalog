(function (App) {
  'use strict';

  function createFeaturedCard(item, position) {
    const productPath = `pages/products/${item.id}.html`;
    const card = document.createElement('article');
    card.className = 'featured-card';
    card.dataset.category = item.category;

    card.innerHTML = `
      <a class="featured-card__media" href="${productPath}" aria-label="Open ${item.name}">
        <span class="featured-card__index" aria-hidden="true">${String(position).padStart(2, '0')}</span>
        <img
          src="${item.image}"
          alt="${item.name}"
          class="featured-card__img"
          width="720"
          height="720"
          loading="lazy"
          decoding="async"
          data-dish-image
        />
      </a>
      <div class="featured-card__body">
        <p class="featured-card__kicker">${item.badge} <span>/ ${item.category}</span></p>
        <h3 class="featured-card__title"><a href="${productPath}">${item.name}</a></h3>
        <p class="featured-card__desc">${item.description}</p>
        <div class="featured-card__meta">
          <span>$${item.price.toFixed(2)}</span>
          <a href="${productPath}">Read the plate <span aria-hidden="true">-></span></a>
        </div>
      </div>
    `;

    return card;
  }

  App.createFeaturedCard = createFeaturedCard;
})(window.CrumbApp = window.CrumbApp || {});
