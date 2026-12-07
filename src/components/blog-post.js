(function (App) {
  'use strict';

  function formatDate(value) {
    return new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric' }).format(
      new Date(`${value}T12:00:00`)
    );
  }

  function renderBlogPost(root, post, relatedItems) {
    root.innerHTML = `
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="index.html">Home</a>
        <span aria-hidden="true">/</span>
        <a href="pages/blog/index.html">Journal</a>
        <span aria-hidden="true">/</span>
        <span>${post.title}</span>
      </nav>

      <article class="journal-article">
        <header class="journal-article__head">
          <p class="section-eyebrow">${post.category} / ${post.readTime}</p>
          <h1 class="journal-article__title">${post.title}</h1>
          <p class="journal-article__excerpt">${post.excerpt}</p>
          <p class="journal-article__meta">${formatDate(post.date)} / Crumb &amp; Co. Kitchen</p>
        </header>

        <figure class="journal-article__media">
          <img src="${post.image}" alt="${post.imageAlt}" width="720" height="720" loading="eager" decoding="async" data-dish-image />
        </figure>

        <div class="journal-body">
          ${post.sections
            .map(
              (section, index) => `
              <section class="journal-section">
                <h2>${section.heading}</h2>
                ${section.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join('')}
              </section>
              ${index === 0 ? `<blockquote class="pull-quote">${post.pullQuote}</blockquote>` : ''}
            `
            )
            .join('')}
        </div>

        <footer class="journal-article__footer">
          <div>
            <p class="section-eyebrow">Keep reading</p>
            <h2>Take another note.</h2>
          </div>
          <a class="text-link" href="pages/blog/index.html">Back to the journal</a>
        </footer>

        ${
          relatedItems.length
            ? `
          <section class="journal-related" aria-labelledby="journal-related-title">
            <p class="section-eyebrow">From the kitchen</p>
            <h2 id="journal-related-title">Taste what you just read.</h2>
            <div class="related-grid">
              ${relatedItems
                .map(
                  (item) => `
                <a class="related-card" href="pages/products/${item.id}.html">
                  <span class="related-card__media" data-category="${item.category}">
                    <img src="${item.image}" alt="${item.name}" width="720" height="720" loading="lazy" decoding="async" data-dish-image />
                  </span>
                  <span class="related-card__copy">
                    <strong>${item.name}</strong>
                    <span>${item.category} / $${item.price.toFixed(2)}</span>
                  </span>
                  <span class="related-card__arrow" aria-hidden="true">-></span>
                </a>`
                )
                .join('')}
            </div>
          </section>`
            : ''
        }
      </article>
    `;
  }

  App.renderBlogPost = renderBlogPost;
})(window.CrumbApp = window.CrumbApp || {});
