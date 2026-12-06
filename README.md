# Crumb & Co. - Joyful Artisan Food Catalog

A warm, tactile food catalog built with semantic HTML, modular CSS, and dependency-free classic JavaScript. The interface pairs a sunny kitchen palette with 3D food photography, live search, category filters, favorites, a dish detail modal, and a persistent tasting tray.

The app renders directly from `file://` without a build step, and ships with a hardened nginx container plus Playwright coverage for the full interaction surface.

## Features

- **Standalone delivery**: classic deferred scripts through the `window.CrumbApp` namespace, so opening `index.html` works without a server.
- **Live search and category filters**: filter across breakfast, pastry, savory, desserts, and drinks with live result counts.
- **Dish detail modal**: ingredients, prep time, calories, dietary tags, and taste profile meters.
- **Tasting tray drawer**: increment, decrement, clear, and place a tasting order with `localStorage` persistence.
- **Favorites**: save dishes locally across reloads.
- **Joyful design system**: Fraunces display type, DM Sans UI type, butter and tomato accents, category-tinted cards, marquee strip, and kitchen promise cards.
- **Accessibility**: skip link, visible focus rings, focus trap, Escape handling, focus restoration, live regions, and zero WCAG AA or best-practice violations in the automated axe checks.
- **Performance**: 720px WebP food photography, intrinsic image dimensions, and a total image payload under 250KB.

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
├── scripts/
│   └── host-budget.sh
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
    │   └── catalog.spec.js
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

Coverage includes HTTP and `file://` rendering, search and category filters, empty states, modal focus trapping and restoration, tray quantity changes, checkout, favorite persistence, responsive overflow checks, square hero media, and axe accessibility audits.

## Verification Evidence

The sealed task package lives at [tests/verifications/tasks/task-001-joyful-food-catalog/VERIFICATION.md](tests/verifications/tasks/task-001-joyful-food-catalog/VERIFICATION.md). It contains 20 evidence screenshots at 100/100, a 9/9 Playwright pass, zero axe violations, a manifest seal, and a rendered PDF.

The [global verification report](tests/verifications/GLOBAL_VERIFICATION.md) lists only sealed 100/100 packages.

## Design Notes

The visual direction is a sunlit neighborhood bakery: warm cream canvases, butter highlights, tomato CTAs, berry and pistachio accents, editorial Fraunces headlines, and rounded tactile surfaces. Cards inherit a category tint while keeping text contrast at WCAG AA.

All images are locally served WebP assets derived from the original 1024px sources and resized to 720px for a crisp 2x rendering on cards and hero media.
