# Crumb & Co. - Joyful Artisan Food Catalog

A warm, tactile food catalog built with semantic HTML, modular CSS, and dependency-free classic JavaScript. The interface pairs a sunny kitchen palette with procedurally rendered 3D dish illustrations, live search, category filters, favorites, a dish detail modal, and a persistent tasting tray.

The app renders directly from `file://` without a build step, and ships with a hardened nginx container plus Playwright coverage for the full interaction surface.

## Features

- **Standalone delivery**: classic deferred scripts through the `window.CrumbApp` namespace, so opening `index.html` works without a server.
- **Live search and category filters**: filter across breakfast, pastry, savory, desserts, and drinks with live result counts.
- **Dish detail modal**: ingredients, prep time, calories, dietary tags, and taste profile meters.
- **Tasting tray drawer**: increment, decrement, clear, and place a tasting order with `localStorage` persistence.
- **Favorites**: save dishes locally across reloads.
- **Editorial menu list**: two-column printed-menu layout with numbered entries, category-tinted render tiles, dotted price leaders, plain metadata, and unobstructed food imagery.
- **Accessibility**: skip link, visible focus rings, focus trap, Escape handling, focus restoration, live regions, and zero WCAG AA or best-practice violations in the automated axe checks.
- **Performance**: eight 720px 8-bit PNG dish renders, one SVG fallback, intrinsic dimensions, and a total image payload around 200KB.

## Architecture

```text
w0001-food-catalog/
├── index.html
├── README.md
├── LICENSE
├── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── deploy.sh
├── redeploy.sh
├── runtest.sh
├── teardown.sh
├── package.json
├── playwright.config.js
├── assets/
│   ├── favicon.svg
│   └── images/
│       └── food/
│           ├── avocado-egg-toast.png
│           ├── brioche-berry-pancakes.png
│           ├── chicken-katsu-sando.png
│           ├── dish-placeholder.svg
│           ├── iced-caramel-latte.png
│           ├── matcha-cream-croissant.png
│           ├── strawberry-mochi-donut.png
│           ├── truffle-mushroom-ramen.png
│           └── yuzu-sparkling-lemonade.png
├── scripts/
│   └── host-budget.sh
├── tools/
│   ├── food-renderer/
│   │   ├── index.html
│   │   ├── materials.js
│   │   ├── renderer.js
│   │   └── models/
│   ├── optimize-food.py
│   └── render-food.js
├── src/
│   ├── main.js
│   ├── data/
│   │   └── catalog.data.js
│   ├── lib/
│   │   └── focus-trap.js
│   ├── state/
│   │   └── catalog.state.js
│   ├── components/
│   │   ├── header.js
│   │   ├── hero.js
│   │   ├── category-bar.js
│   │   ├── food-card.js
│   │   ├── food-modal.js
│   │   └── tray-drawer.js
│   └── styles/
│       ├── tokens.css
│       ├── base.css
│       └── components.css
├── tasks/
└── tests/
    ├── e2e/
    │   ├── catalog.spec.js
    │   ├── capture-evidence.js
    │   └── finalize-evidence.js
    └── verifications/
```

## Local Preview

Open `index.html` directly in any modern browser. No server or install step is required.

To serve over HTTP instead:

```bash
python3 -m http.server 4310 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:4310`.

## Container Deployment

`deploy.sh` samples the host CPU and `MemAvailable` at launch, computes 50% of the free capacity, and injects those values into the container limits. It refuses to start when host headroom is below the safety floor.

```bash
./deploy.sh
```

The catalog is published on `http://127.0.0.1:4310` by default. Override the port with `HOST_PORT=4311 ./deploy.sh`.

Other lifecycle commands:

```bash
./redeploy.sh   # fast-forward the current branch, then redeploy
./runtest.sh    # start the container if needed and run Playwright
./teardown.sh   # remove the catalog container and network
```

The runtime container is an unprivileged nginx image (`USER 101`), drops all Linux capabilities, enables `no-new-privileges`, and applies explicit CPU, memory, swap, and PID caps.

## Automated Tests

```bash
npm ci --ignore-scripts --no-audit --no-fund
npx playwright install chromium
npx playwright test
```

On a machine that already has a matching Chromium cache, the install command is a no-op.

Coverage includes HTTP and `file://` rendering, the eight-render asset set, search and category filters, empty states, modal focus trapping and restoration, tray quantity changes, checkout, favorite persistence, responsive overflow checks, square hero media, media centering and hit-testing audits at four viewports, and axe accessibility audits.

## Video Review

The repository includes a single-file review pipeline at `scripts/review/capture-review.js`. It drives the live catalog with Playwright, records the walkthrough to WebM, then appends a generated review deck covering the folder tree, per-file syntax summaries, and the end-to-end user flow.

```bash
./deploy.sh
npm run review:video
```

Output:

- `docs/review/crumb-and-co-review.webm`
- `docs/review/crumb-and-co-review-poster.jpg`
- `docs/review/chapters.json`

The recording runs at 1920x1080 with a custom cursor, chapter panel, progress bar, and generated slides. It is a captioned visual review with no external voiceover dependency. Set `REVIEW_KEEP_TEMP=1` to inspect the generated cover, deck stills, and demo stills before the temporary directory is removed.

## Verification Evidence

The sealed revision 4 package lives at [tests/verifications/tasks/task-001-joyful-food-catalog/VERIFICATION.md](tests/verifications/tasks/task-001-joyful-food-catalog/VERIFICATION.md). It contains 22 evidence screenshots at 100/100, a 9/9 Playwright pass, zero axe violations, a manifest seal, and a rendered PDF.

The [global verification report](tests/verifications/GLOBAL_VERIFICATION.md) lists only sealed 100/100 packages.

## Design Notes

The visual direction is a sunlit neighborhood bakery with an editorial backbone: warm cream canvases, butter highlights, tomato CTAs, berry and pistachio accents, Fraunces headlines, hairline rules, and a full-width kitchen-notes band instead of a generic three-card feature grid. The catalog reads like a printed menu: numbered entries, category-tinted dish tiles, dotted price leaders, plain metadata, hairline separators, and text actions. Nothing overlays the food render, and each image is centered inside its tile at every breakpoint.

The dish media is authored in code. `tools/food-renderer` builds each dish from Three.js primitives, renders it with warm studio lighting and contact shadows, and snapshots the WebGL canvas to a transparent PNG. The PNGs are quantized to a 256-color palette at 720px for crisp rendering without excess weight while keeping the whole set around 200KB. A single hand-authored `dish-placeholder.svg` is used only when a render fails to load.

### Why PNG instead of SVG

Three.js can render true 3D geometry with lighting, shadows, and transparency to a raster canvas. Its optional `SVGRenderer` can emit SVG nodes, but it drops most lighting and shadow behavior and produces large, brittle DOM output. A PNG snapshot preserves the intended material and lighting, while the flat SVG placeholder covers failure states.

### Re-rendering the dish set

```bash
npm run render:food
```

The script starts a temporary local server, launches headless Chromium with WebGL enabled, writes the eight PNGs, and runs `tools/optimize-food.py` to quantize them. It requires the pinned `three` devDependency and Pillow. Runtime delivery remains dependency-free: the container only serves the generated PNGs and the SVG fallback.
