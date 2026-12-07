# Crumb & Co. - Joyful Artisan Food Catalog

Built and maintained by [gtkrshnaaa](https://github.com/gtkrshnaaa).

A warm, tactile multi-page food site built with semantic HTML, modular CSS, and dependency-free classic JavaScript. The interface pairs a sunny kitchen palette with procedurally rendered 3D dish illustrations, a full menu, eight dish detail pages, a kitchen journal, story and visit pages, live search, favorites, and a persistent tasting tray.

The site renders directly from `file://` without a build step, and ships with a hardened nginx container plus Playwright coverage for every route and interaction.

![Crumb & Co. launch thumbnail](docs/review/crumb-and-co-thumbnail-16x9.jpg)

## Features

- **Standalone delivery**: classic deferred scripts through the `window.CrumbApp` namespace, so opening `index.html` works without a server.
- **Live search and category filters**: filter across breakfast, pastry, savory, desserts, and drinks with live result counts.
- **Short dish preview**: card clicks open a concise dialog with a direct link to the full dish page.
- **Eight product pages**: composition, allergens, nutrition, taste profile, chef's note, sourcing, serving, pairing, and related dishes.
- **Kitchen journal**: a journal index and four full articles with pull quotes and related dishes.
- **Story and visit pages**: the kitchen point of view, hours, address, walk-in notes, and an inline neighborhood map.
- **Tasting tray drawer**: increment, decrement, clear, and place a tasting order with `localStorage` persistence.
- **Favorites**: save dishes locally across reloads.
- **Editorial menu list**: two-column printed-menu layout with numbered entries, category-tinted render tiles, dotted price leaders, plain metadata, and unobstructed food imagery.
- **Shared static shell**: one header, footer, preview modal, and tray rendered on every page from the same deferred script order.
- **Creator attribution**: every footer credits gtkrshnaaa, and every page exposes author, creator, and publisher metadata.
- **Accessibility**: skip link, visible focus rings, focus trap, Escape handling, focus restoration, live regions, and zero WCAG AA or best-practice violations in the automated axe checks.
- **Performance**: eight 720px 8-bit PNG dish renders, one SVG fallback, intrinsic dimensions, and a total image payload around 200KB.

## Architecture

```text
w0001-food-catalog/
├── index.html
├── pages/
│   ├── menu.html
│   ├── story.html
│   ├── visit.html
│   ├── products/              8 full dish pages
│   └── blog/                  journal index + 4 articles
├── README.md
├── LICENSE
├── package.json
├── package-lock.json
├── .gitignore
├── .dockerignore
├── assets/
│   ├── favicon.svg
│   └── images/food/            8 dish PNGs + SVG fallback
├── src/
│   ├── main.js
│   ├── data/                  catalog, product, blog
│   ├── pages/                 home, menu, product, blog
│   ├── state/catalog.state.js
│   ├── lib/focus-trap.js
│   ├── components/            header, footer, hero, cards, search,
│   │                          modal, tray, product detail, article
│   └── styles/                tokens, base, components, home,
│                               menu, product, blog, info
├── scripts/
│   ├── sh/                    deploy, redeploy, runtest,
│   │                          teardown, host-budget
│   ├── tools/                 food-renderer, render-food,
│   │                          optimize-food
│   └── review/                capture-review
├── docker/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── nginx.conf
├── tests/
│   ├── playwright.config.js
│   ├── e2e/                   catalog, capture, finalize
│   └── verifications/         sealed evidence
├── tasks/
└── docs/
    └── review/                WebM, poster, thumbnails, chapters
```
## Pages

| Route | Purpose |
| --- | --- |
| `index.html` | Home with hero, three featured plates, kitchen notes, journal preview, and visit CTA |
| `pages/menu.html` | Full menu with search, filters, previews, favorites, and tray |
| `pages/products/<dish>.html` | Eight dish pages with composition, allergens, nutrition, taste, sourcing, and related plates |
| `pages/blog/index.html` | Journal index |
| `pages/blog/<slug>.html` | Four full journal articles |
| `pages/story.html` | Kitchen story and values |
| `pages/visit.html` | Hours, address, walk-in notes, and neighborhood map |

## Local Preview

Open `index.html` directly in any modern browser. No server or install step is required.

To serve over HTTP instead:

```bash
python3 -m http.server 4310 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:4310`.

## Container Deployment

`scripts/sh/deploy.sh` samples the host CPU and `MemAvailable` at launch, computes 50% of the free capacity, and injects those values into the container limits. It refuses to start when host headroom is below the safety floor.

```bash
./scripts/sh/deploy.sh
```

The catalog is published on `http://127.0.0.1:4310` by default. Override the port with `HOST_PORT=4311 ./scripts/sh/deploy.sh`.

Other lifecycle commands:

```bash
./scripts/sh/redeploy.sh   # fast-forward the current branch, then redeploy
./scripts/sh/runtest.sh    # start the container if needed and run Playwright
./scripts/sh/teardown.sh   # remove the catalog container and network
```

The runtime container is an unprivileged nginx image (`USER 101`), drops all Linux capabilities, enables `no-new-privileges`, and applies explicit CPU, memory, swap, and PID caps.

## Automated Tests

```bash
npm ci --ignore-scripts --no-audit --no-fund
npx playwright install chromium
npx playwright test --config tests/playwright.config.js
```

On a machine that already has a matching Chromium cache, the install command is a no-op.

Coverage includes HTTP and `file://` rendering, every routed page, the eight-render asset set, search and category filters, empty states, preview focus trapping and restoration, all eight product pages, all four journal articles, story and visit content, internal link resolution, tray quantity changes, checkout, favorite persistence, responsive overflow checks, square hero media, media centering and hit-testing audits at four viewports, and axe accessibility audits across all seventeen routes plus the preview and tray.

## Video Review

The repository includes a single-file review pipeline at `scripts/review/capture-review.js`. It drives every route with Playwright, records a constant-speed cursor tour, synthesizes click and navigation sound effects, then appends a generated review deck covering the folder tree, per-file syntax summaries, and the end-to-end user flow. The final WebM carries a gtkrshnaaa watermark on the left, renders at 1600x900 HD+, and is kept out of Git because of its size.

```bash
./scripts/sh/deploy.sh
npm run review:video
```

Output:

- `docs/review/crumb-and-co-review.webm` (local render, ignored by Git)
- `docs/review/crumb-and-co-review-poster.jpg`
- `docs/review/chapters.json`

The recording runs at 1920x1080 with a constant-speed custom cursor, chapter panel, progress bar, generated slides, and a gtkrshnaaa watermark. It opens every one of the seventeen routes, including all eight dish pages and all four journal articles. Synthesized click, page transition, dialog, and checkout cues are mixed into the final WebM.

The final encode uses the `jrottenberg/ffmpeg:8-alpine` image inside a dynamically capped container. It renders at 1600x900 HD+ with VP9 CRF 25 and a 96 kbps Opus track, so the result can be large and is intentionally ignored by Git. Run `npm run review:video` whenever you need the file locally. Set `REVIEW_KEEP_TEMP=1` to inspect the generated cover, deck stills, demo stills, soundtrack, and raw recording before the temporary directory is removed.

## Thumbnail

The launch artwork is generated from actual website interface previews captured from the live pages.

```bash
npm run render:thumbnail
```

Outputs:

- `docs/review/crumb-and-co-thumbnail-16x9.jpg` for YouTube and wide catalog cards
- `docs/review/crumb-and-co-thumbnail-1x1.jpg` for square catalog cards, arranged as a 2x2 interface grid

Both variants carry the gtkrshnaaa mark, the Crumb & Co. identity, and real UI screenshots from the home, menu, product, and journal pages. The renderer is at `scripts/review/render-thumbnail.js`.

## Verification Evidence

The sealed revision 7 package lives at [tests/verifications/tasks/task-001-joyful-food-catalog/VERIFICATION.md](tests/verifications/tasks/task-001-joyful-food-catalog/VERIFICATION.md). It contains 46 evidence screenshots at 100/100 covering every route and key state, a 15/15 Playwright pass, zero axe violations, a manifest seal, and a rendered PDF.

The [global verification report](tests/verifications/GLOBAL_VERIFICATION.md) lists only sealed 100/100 packages.

## Design Notes

The visual direction is a sunlit neighborhood bakery with an editorial backbone: warm cream canvases, butter highlights, tomato CTAs, berry and pistachio accents, Fraunces headlines, hairline rules, and a full-width kitchen-notes band instead of a generic three-card feature grid. The menu reads like a printed ledger, while detail and journal pages switch to a calmer reading measure. Nothing overlays the food render, and each image is centered inside its tile at every breakpoint.

The dish media is authored in code. `scripts/tools/food-renderer` builds each dish from Three.js primitives, renders it with warm studio lighting and contact shadows, and snapshots the WebGL canvas to a transparent PNG. The PNGs are quantized to a 256-color palette at 720px for crisp rendering without excess weight while keeping the whole set around 200KB. A single hand-authored `dish-placeholder.svg` is used only when a render fails to load.

### Why PNG instead of SVG

Three.js can render true 3D geometry with lighting, shadows, and transparency to a raster canvas. Its optional `SVGRenderer` can emit SVG nodes, but it drops most lighting and shadow behavior and produces large, brittle DOM output. A PNG snapshot preserves the intended material and lighting, while the flat SVG placeholder covers failure states.

### Re-rendering the dish set

```bash
npm run render:food
```

The script starts a temporary local server, launches headless Chromium with WebGL enabled, writes the eight PNGs, and runs `scripts/tools/optimize-food.py` to quantize them. It requires the pinned `three` devDependency and Pillow. Runtime delivery remains dependency-free: the container only serves the generated PNGs and the SVG fallback.
