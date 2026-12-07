---
id: "004"
title: "Expand catalog into multi-page site with product details and journal"
type: "feature"
status: "done"
created_at: "2026-12-07"
updated_at: "2026-12-07"
---

# [Feature] Expand catalog into multi-page site with product details and journal

## Description
Turn the single-page catalog into a complete static site with a home page, full menu,
eight product detail pages, a journal index with article pages, a story page, and a visit
page. Keep `index.html` at the root and place every other HTML page in a clean `pages/`
tree. The card popup becomes a short preview and links to the full product page.

## Acceptance Criteria
- [x] Root keeps index.html plus mandatory manifests, README, LICENSE, and dotfiles
- [x] Shared header navigation, footer, tray, and preview modal work on every page
- [x] Home page has expanded hero, menu preview, kitchen notes, journal preview, and visit CTA
- [x] Menu page keeps search, filters, favorites, preview cards, and tray
- [x] Eight product detail pages cover composition, allergens, nutrition, taste, sourcing, pairing, and actions
- [x] Journal index and three full article pages render from shared data
- [x] Story and visit pages are complete editorial pages
- [x] Card preview is short and links to the full product page
- [x] All HTML pages use a clean `pages/` structure with correct base paths
- [x] Every page and internal link is reachable and covered by automated checks
- [x] Review video tours every page and the deck file index includes all new files
- [x] Verification evidence is sealed for the expanded site
- [x] Tests pass, working tree is clean, and devv is pushed

## Context / Notes
- HTML: index.html, pages/menu, pages/story, pages/visit, pages/products/*, pages/blog/*
- Shared shell: header, footer, modal, tray injected on every page
- Preview modal: short card preview only; full composition on product pages
- Journal: four articles with related products
- Evidence: revision 6, 45 screenshots at 100/100, 14/14 Playwright, 0 axe violations
- Review video: every route toured, deck rebuilt with the new pages tree and file index
