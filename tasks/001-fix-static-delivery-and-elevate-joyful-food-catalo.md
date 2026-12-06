---
id: "001"
title: "Fix static delivery and elevate joyful food catalog UI"
type: "feature"
status: "in-progress"
created_at: "2026-12-06"
updated_at: "2026-12-06"
---

# [Feature] Fix static delivery and elevate joyful food catalog UI

## Description
The catalog renders correctly over HTTP, but opening `index.html` directly from disk
leaves the page blank because browsers block ES module loading under `file://`.
Rework the runtime so the site displays standalone, then elevate the visual design
into a joyful, warm food-catalog experience without breaking accessibility or the
existing search, filter, favorites, modal, and tray flows.

## Acceptance Criteria
- [ ] Opening `index.html` through `file://` renders the full catalog
- [ ] No console errors or failed asset requests in file and HTTP modes
- [ ] Joyful food theme applied to header, hero, categories, cards, modal, tray, footer
- [ ] Responsive layout verified at 1440, 1024, 768, and 390 widths
- [ ] Keyboard focus, Escape handling, and focus restoration verified
- [ ] Images optimized and served with intrinsic dimensions to prevent layout shift
- [ ] Automated Playwright checks cover render, filter, search, modal, tray, favorites
- [ ] Verification evidence package sealed with screenshots and 100/100 scores
- [ ] README, deploy scripts, Docker config, and local preview instructions updated

## Context / Notes
- Root cause: `type="module"` scripts are blocked by CORS on `file://`
- Target files: `index.html`, `src/**`, `src/styles/**`, `assets/images/food/**`
- Dependencies: none (vanilla HTML, CSS, classic JS modules via namespace)
