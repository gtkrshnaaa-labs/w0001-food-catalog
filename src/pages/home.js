(function (App) {
  'use strict';

  function initHome() {
    const heroRoot = document.getElementById('hero-section');
    const featuredRoot = document.getElementById('home-menu-grid');
    const journalFeature = document.getElementById('journal-feature');
    const journalList = document.getElementById('journal-list');

    if (heroRoot) {
      App.renderHero(heroRoot, App.FOOD_ITEMS[0], App.FOOD_ITEMS.length);
    }

    if (featuredRoot) {
      const fragment = document.createDocumentFragment();
      App.FOOD_ITEMS.slice(0, 3).forEach((item, index) => {
        fragment.appendChild(App.createFeaturedCard(item, index + 1));
      });
      featuredRoot.appendChild(fragment);
    }

    if (journalFeature && App.BLOG_POSTS.length) {
      journalFeature.appendChild(App.createBlogCard(App.BLOG_POSTS[0], 'large'));
    }

    if (journalList) {
      journalList.innerHTML = App.BLOG_POSTS.slice(1, 3)
        .map(
          (post) => `
          <a class="journal-link" href="pages/blog/${post.slug}.html">
            <span class="journal-link__meta">${post.category} / ${post.readTime}</span>
            <strong>${post.title}</strong>
            <span class="journal-link__excerpt">${post.excerpt}</span>
            <span class="journal-link__more">Read the note <span aria-hidden="true">-></span></span>
          </a>`
        )
        .join('');
    }
  }

  App.initHome = initHome;
})(window.CrumbApp = window.CrumbApp || {});
