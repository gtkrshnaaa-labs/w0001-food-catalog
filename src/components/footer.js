(function (App) {
  'use strict';

  function createFooter(root) {
    root.innerHTML = `
      <div class="site-footer__inner">
        <div class="site-footer__brand-block">
          <a href="index.html" class="site-footer__brand">Crumb &amp; Co. Kitchen</a>
          <p class="site-footer__tagline">A small kitchen for slow mornings, warm plates, and second coffees.</p>
          <nav class="footer-nav" aria-label="Footer">
            <a href="pages/menu.html">Menu</a>
            <a href="pages/blog/index.html">Journal</a>
            <a href="pages/story.html">Story</a>
            <a href="pages/visit.html">Visit</a>
          </nav>
          <p class="site-footer__credit">
            Site by <a href="https://github.com/gtkrshnaaa" target="_blank" rel="noopener noreferrer">gtkrshnaaa</a>
          </p>
        </div>
        <div class="site-footer__hours">
          <p class="site-footer__label">Kitchen hours</p>
          <p>Monday to Sunday<br />07:00 - 21:00</p>
        </div>
        <a href="#top" class="site-footer__top">Back to top</a>
      </div>
      <div class="site-footer__base">
        <p>&copy; 2026 Crumb &amp; Co. Kitchen</p>
        <p>Small kitchen, short menu, no shortcuts.</p>
      </div>
    `;
  }

  App.createFooter = createFooter;
})(window.CrumbApp = window.CrumbApp || {});
