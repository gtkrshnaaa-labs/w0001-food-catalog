(function (App) {
  'use strict';

  function formatDate(value) {
    return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(
      new Date(`${value}T12:00:00`)
    );
  }

  function createBlogCard(post, variant = '') {
    const href = `pages/blog/${post.slug}.html`;
    const card = document.createElement('article');
    card.className = `blog-card ${variant ? `blog-card--${variant}` : ''}`;

    card.innerHTML = `
      <a class="blog-card__media" href="${href}" aria-label="Read ${post.title}">
        <img
          src="${post.image}"
          alt="${post.imageAlt}"
          class="blog-card__img"
          width="720"
          height="720"
          loading="lazy"
          decoding="async"
          data-dish-image
        />
      </a>
      <div class="blog-card__body">
        <p class="blog-card__meta">${post.category} <span>/ ${formatDate(post.date)}</span></p>
        <h3 class="blog-card__title"><a href="${href}">${post.title}</a></h3>
        <p class="blog-card__excerpt">${post.excerpt}</p>
        <div class="blog-card__footer">
          <span>${post.readTime}</span>
          <a href="${href}">Read the note <span aria-hidden="true">-></span></a>
        </div>
      </div>
    `;

    return card;
  }

  App.createBlogCard = createBlogCard;
})(window.CrumbApp = window.CrumbApp || {});
