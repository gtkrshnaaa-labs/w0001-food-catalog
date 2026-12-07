---
id: "004"
title: "Expand catalog into multi-page site with product details and journal"
type: "feature"
status: "in-progress"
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
- [ ] Root keeps index.html plus mandatory manifests, README, LICENSE, and dotfiles
- [ ] Shared header navigation, footer, tray, and preview modal work on every page
- [ ] Home page has expanded hero, menu preview, kitchen notes, journal preview, and visit CTA
- [ ] Menu page keeps search, filters, favorites, preview cards, and tray
- [ ] Eight product detail pages cover composition, allergens, nutrition, taste, sourcing, pairing, and actions
- [ ] Journal index and three full article pages render from shared data
- [ ] Story and visit pages are complete editorial pages
- [ ] Card preview is short and links to the full product page
- [ ] All HTML pages use a clean `pages/` structure with correct base paths
- [ ] Every page and internal link is reachable and covered by automated checks
- [ ] Review video tours every page and the deck file index includes all new files
- [ ] Verification evidence is sealed for the expanded site
- [ ] Tests pass, working tree is clean, and devv is pushed

## Context / Notes
- HTML: index.html, pages/menu, pages/story, pages/visit, pages/products/*, pages/blog/*
- Shared shell: header, footer, modal, tray injected on every page
- Preview modal: short card preview only; full composition on product pages
- Journal: three articles with related products
- Review video and evidence must be regenerated after the pages exist
