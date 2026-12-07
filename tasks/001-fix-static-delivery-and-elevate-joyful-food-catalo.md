---
id: "001"
title: "Fix static delivery and elevate joyful food catalog UI"
type: "feature"
status: "done"
created_at: "2026-12-06"
updated_at: "2026-12-07"
---

# [Feature] Fix static delivery and elevate joyful food catalog UI

## Description
The catalog renders correctly over HTTP, but opening `index.html` directly from disk
leaves the page blank because browsers block ES module loading under `file://`.
Rework the runtime so the site displays standalone, then elevate the visual design
into a joyful, warm food-catalog experience without breaking accessibility or the
existing search, filter, favorites, modal, and tray flows.

## Acceptance Criteria
- [x] Opening `index.html` through `file://` renders the full catalog
- [x] No console errors or failed asset requests in file and HTTP modes
- [x] Joyful food theme applied to header, hero, categories, cards, modal, tray, footer
- [x] Responsive layout verified at 1440, 1024, 768, and 390 widths
- [x] Keyboard focus, Escape handling, and focus restoration verified
- [x] Images optimized and served with intrinsic dimensions to prevent layout shift
- [x] Automated Playwright checks cover render, filter, search, modal, tray, favorites
- [x] Verification evidence package sealed with screenshots and 100/100 scores
- [x] README, deploy scripts, Docker config, and local preview instructions updated

## Revision 2 Criteria
- [x] Remove every dish photograph and the old latte illustration from the repository
- [x] Program eight procedural Three.js dish models with no external image assets
- [x] Snapshot the models headlessly to transparent PNG assets at catalog resolution
- [x] Keep one custom SVG dish placeholder as a graceful load fallback
- [x] Wire the snapshots into hero, cards, modal, and tray with palette-matched framing
- [x] Keep every render readable at 56px tray size and full hero size
- [x] Update copy, README, tests, and metadata to reflect program-authored 3D media
- [x] Recapture, rescore, reseal, and regenerate the verification package as revision 2

## Revision 3 Criteria
- [x] Redesign product cards as editorial menu entries instead of generic e-commerce tiles
- [x] Keep every dish render centered, fully inside its media tile, with no overlay covering it
- [x] Prove placement with automated geometry and hit-testing assertions at four viewports
- [x] Verify the full menu media set at desktop and mobile with focused evidence screenshots
- [x] Reduce dish renders to 720px and keep the full media payload under 180KB without visible blur
- [x] Recapture, rescore, reseal, and regenerate the verification package as revision 3

## Revision 4 Criteria
- [x] Regenerate every dish render with its alpha content exactly centered and equal margins
- [x] Guarantee no render content touches or clips at the source frame edge
- [x] Verify the actual PNG alpha center within 3px at four viewports
- [x] Recapture all 22 evidence screenshots and reseal the package as revision 4

## Context / Notes
- Root cause: `type="module"` scripts are blocked by CORS on `file://`
- Target files: `index.html`, `src/**`, `src/styles/**`, `assets/images/food/**`
- Dependencies: none (vanilla HTML, CSS, classic JS modules via namespace)
- Revision 2 replaces all food photography with a single program-authored SVG placeholder
