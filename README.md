# Crumb & Co. - 3D Artisan Food Catalog

A tactile, joyful food catalog built with semantic HTML, modular CSS, and dependency-free classic JavaScript modules, featuring 3D food illustrations.

## Architecture

Only `index.html`, `README.md`, and `LICENSE` live at the repository root. All source code and assets are organized cleanly:

```text
w0001-food-catalog/
├── index.html
├── README.md
├── LICENSE
├── assets/
│   └── images/
│       └── food/
└── src/
    ├── main.js
    ├── data/
    │   └── catalog.data.js
    ├── state/
    │   └── catalog.state.js
    ├── components/
    │   ├── header.js
    │   ├── hero.js
    │   ├── category-bar.js
    │   ├── food-card.js
    │   ├── food-modal.js
    │   └── tray-drawer.js
    └── styles/
        ├── tokens.css
        ├── base.css
        └── components.css
```

## Features

- **Live Search & Category Filtering**: Filter across Breakfast, Pastry, Savory, Desserts, and Drinks.
- **Dish Detail Modal**: Inspect ingredients, prep time, calories, and taste profile meters.
- **Tasting Tray Drawer**: Add, increment, decrement, or clear items with `localStorage` persistence.
- **Favorites**: Save favorite dishes locally.

## Local Preview

Open `index.html` directly in a browser, or serve the folder over HTTP:

```bash
python3 -m http.server 4310
```

The app loads classic deferred scripts through the shared `window.CrumbApp`
namespace, so it renders from `file://` and from any static host without a build step.
