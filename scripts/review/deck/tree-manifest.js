'use strict';

/**
 * Single source of truth for the review video's file explorer.
 *
 * Every node carries the text the deck shows when it is selected: a one-line
 * role for the row tooltip and a short detail card for the zoom-in beat. Paths
 * and line counts match the real repository.
 */

const node = (name, kind, role, detail, extra = {}) => ({
  id: extra.id || name,
  name,
  kind,
  role,
  detail,
  loc: extra.loc ?? null,
  children: extra.children ?? null,
});

const product = (slug, name, detail) =>
  node(`${slug}.html`, 'file', name, detail, { id: `product-${slug}` });

const article = (slug, name) =>
  node(`${slug}.html`, 'file', name, 'Full essay, pull quote, and related dishes.');

const ROOT_TREE = node('w0001-food-catalog', 'folder', 'Repository root', 'A static seventeen-route food catalog: vanilla JavaScript, no framework, no runtime dependency, no bundler step.', {
  id: 'root',
  children: [
    node('index.html', 'file', 'Root home document', 'Hero, featured dishes, the kitchen band, journal preview, and the visit call to action. It also hosts the shared modal and tray roots.', { loc: 119 }),
    node('pages', 'folder', 'Routed HTML', 'Sixteen further routes share one deferred script order, one header, one footer, and one overlay root.', {
      children: [
        node('menu.html', 'file', 'Full menu route', 'Search toolbar, category bar, and the catalog grid. Every card link resolves into the products tree.'),
        node('story.html', 'file', 'Kitchen story route', 'Editorial opening, a wide image, a pull quote, the values list, and the room section.'),
        node('visit.html', 'file', 'Visit route', 'Hours, address, walk-in notes, and an inline SVG neighborhood map with no external tile request.'),
        node('products', 'folder', 'Eight dish pages', 'One full page per plate: composition, allergens, nutrition, taste profile, sourcing, and ranked related dishes.', {
          children: [
            product('brioche-berry-pancakes', 'Brioche Berry Pancakes', 'House favorite. Full composition, allergens, nutrition, taste, sourcing, and related dishes.'),
            product('matcha-cream-croissant', 'Matcha Cream Croissant', 'Pastry route with the same detail contract and a different related-dish ranking.'),
            product('chicken-katsu-sando', 'Crispy Chicken Katsu Sando', 'Savory route. Same layout, driven entirely by the product data contract.'),
            product('truffle-mushroom-ramen', 'Truffle Mushroom Ramen', 'Bowl route with allergen and sourcing blocks rendered from data.'),
            product('strawberry-mochi-donut', 'Strawberry Mochi Donut', 'Dessert route reusing the shared detail component.'),
            product('iced-caramel-latte', 'Iced Caramel Oat Latte', 'Drink route reusing the shared detail component. The file slug is shorter than the dish title.'),
            product('avocado-egg-toast', 'Avocado Egg Brioche Toast', 'Breakfast route reusing the shared detail component.'),
            product('yuzu-sparkling-lemonade', 'Yuzu Sparkling Lemonade', 'Drink route closing the eight-plate set.'),
          ],
        }),
        node('blog', 'folder', 'Journal index and articles', 'One index page plus four essays, each with sections, a pull quote, read time, and related dish ids.', {
          children: [
            node('index.html', 'file', 'Journal index', 'One feature essay and three more notes from the kitchen.'),
            article('why-we-bake-before-sunrise', 'Why we bake before sunrise'),
            article('a-note-on-matcha', 'A note on matcha'),
            article('the-case-for-a-short-menu', 'The case for a short menu'),
            article('rendering-the-menu-in-3d', 'Rendering the menu in 3D'),
          ],
        }),
      ],
    }),
    node('src', 'folder', 'Application source', 'Vanilla JavaScript grouped by responsibility: bootstrap, data contracts, page controllers, state, components, and styles.', {
      children: [
        node('main.js', 'file', 'Application bootstrap', 'Switches on the page marker, subscribes to the store, wires image fallback, and updates the overlay. It destructures window.CrumbApp at evaluation time.', { loc: 85 }),
        node('data', 'folder', 'Data contracts', 'Menu, product depth, and journal content are three separate immutable modules with no network call at runtime.', {
          children: [
            node('catalog.data.js', 'file', 'Menu data contract', 'Eight dishes with category, price, prep time, dietary tags, and a taste profile.', { loc: 149 }),
            node('product.data.js', 'file', 'Product detail contract', 'Composition, allergens, nutrition, chef note, sourcing, serving, and pairing per slug.'),
            node('blog.data.js', 'file', 'Journal contract', 'Four posts with sections, pull quotes, read time, and related dish ids.'),
          ],
        }),
        node('state', 'folder', 'State', 'One local store owns filters, search, favorites, and the tray. Selectors are derived, never duplicated.', {
          children: [
            node('catalog.state.js', 'file', 'Reactive local store', 'A Set of listeners, derived selectors for filtered items and counts, and tray persistence. No framework, no proxy trick.', { loc: 146 }),
          ],
        }),
        node('pages', 'folder', 'Page controllers', 'One small controller per route. Each renders into its own mount point and never reaches across pages.', {
          children: [
            node('home.js', 'file', 'Home controller', 'Hero, three featured dishes, the journal feature, and two journal links.'),
            node('menu.js', 'file', 'Menu controller', 'Search query, grid signature, focus preservation across re-renders, and the empty state.', { loc: 112 }),
            node('product.js', 'file', 'Product controller', 'Slug lookup, related dish ranking, and the missing plate fallback.'),
            node('blog.js', 'file', 'Blog controller', 'Index listing and single-article rendering with pull quotes and related dishes.'),
          ],
        }),
        node('components', 'folder', 'Components', 'Twelve render functions. Each returns an HTML string and owns no state of its own.'),
        node('lib', 'folder', 'Shared library', 'The single cross-cutting utility: a focus trap that cycles Tab across visible focusable elements.'),
        node('styles', 'folder', 'Styles', 'Design tokens plus one stylesheet per surface, so no route pays for another route layout.'),
      ],
    }),
    node('assets/images/food', 'folder', 'Generated media', 'Eight PNG renders produced before delivery by the procedural renderer, plus an SVG fallback for offline use.'),
    node('scripts', 'folder', 'Tooling', 'Nothing here ships to the browser: shell orchestration, the 3D render pipeline, and the review video pipeline.', {
      children: [
        node('sh', 'folder', 'Shell orchestration', 'deploy, redeploy, runtest, teardown, and host-budget: the single-enter path for every environment step.'),
        node('tools', 'folder', 'Media toolchain', 'The procedural food renderer and its optimizer, run once, never at request time.'),
        node('review', 'folder', 'Review pipeline', 'Playwright capture plus a Docker FFmpeg encode that turns the tour and the deck into one WebM.', {
          children: [
            node('capture-review.js', 'file', 'Review pipeline', 'Tours seventeen routes, renders the deck, synthesizes the soundtrack, and muxes the final file.', { loc: 1263 }),
          ],
        }),
      ],
    }),
    node('docker', 'folder', 'Delivery', 'A three-file container definition: unprivileged nginx, a hardened compose file, and an explicit response-header policy.', {
      children: [
        node('Dockerfile', 'file', 'Image definition', 'Builds on unprivileged nginx, drops to uid 101, and copies only the files the browser needs.'),
        node('docker-compose.yml', 'file', 'Runtime budget', 'Drops every capability, forbids privilege escalation, limits pids, and caps CPU and memory at half the host.'),
        node('nginx.conf', 'file', 'Response policy', 'Cache strategy per asset class plus CSP, content-type, frame, and referrer headers.'),
      ],
    }),
    node('tests', 'folder', 'Proof', 'A Playwright suite over every route plus a sealed evidence package with manifest, screenshots, and PDFs.', {
      children: [
        node('e2e', 'folder', 'End-to-end suite', 'Route sweep, media placement, creator credit, computed hit-testing, pixel alignment, and an axe audit.'),
        node('verifications', 'folder', 'Sealed evidence', 'Screenshots scored against goal and intent, with manifest, Markdown, PDF, and a seal.'),
      ],
    }),
    node('tasks', 'folder', 'Chronology', 'One markdown file per unit of work, with a pointer file naming the active task.'),
    node('docs/review', 'folder', 'Generated artifacts', 'The WebM review, its poster, the chapter manifest, and the YouTube listing.'),
  ],
});

/**
 * Depth-first list of nodes with a unique path key, depth, and parent key.
 *
 * Duplicate display names are common in a real repository (`index.html`,
 * `pages`), so every row carries a `key` derived from its ancestors and a
 * `parentKey` used by the explorer to toggle disclosure state.
 */
function flatten(tree) {
  const rows = [];
  const walk = (current, depth, parentKey, parentPath) => {
    const key = parentPath ? `${parentPath}/${current.name}` : current.name;
    rows.push({
      key,
      parentKey,
      id: current.id,
      name: current.name,
      kind: current.kind,
      depth,
      role: current.role,
      detail: current.detail,
      loc: current.loc,
      childCount: current.children ? current.children.length : 0,
    });
    (current.children || []).forEach((child) => walk(child, depth + 1, key, key));
  };
  walk(tree, 0, null, '');
  return rows;
}

module.exports = { ROOT_TREE, flatten };
