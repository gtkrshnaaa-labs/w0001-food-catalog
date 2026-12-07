(function (App) {
  'use strict';

  function initBlog() {
    const page = document.body.dataset.page;
    const posts = App.BLOG_POSTS;

    if (page === 'blog-index') {
      const featureRoot = document.getElementById('blog-feature');
      const gridRoot = document.getElementById('blog-grid');
      if (featureRoot && posts.length) {
        featureRoot.appendChild(App.createBlogCard(posts[0], 'large'));
      }
      if (gridRoot) {
        posts.slice(1).forEach((post) => gridRoot.appendChild(App.createBlogCard(post)));
      }
      return;
    }

    if (page === 'blog-post') {
      const root = document.getElementById('blog-post-root');
      const post = App.getBlogPost(document.body.dataset.post);
      if (!root) return;
      if (!post) {
        root.innerHTML = `
          <div class="empty-state">
            <h1 class="empty-state__title">That note is missing.</h1>
            <p class="empty-state__desc">The journal entry may have moved.</p>
            <a class="btn btn--primary btn--sm" href="pages/blog/index.html">Back to the journal</a>
          </div>
        `;
        return;
      }
      const related = post.relatedProductIds
        .map((id) => App.FOOD_ITEMS.find((item) => item.id === id))
        .filter(Boolean);
      App.renderBlogPost(root, post, related);
    }
  }

  App.initBlog = initBlog;
})(window.CrumbApp = window.CrumbApp || {});
