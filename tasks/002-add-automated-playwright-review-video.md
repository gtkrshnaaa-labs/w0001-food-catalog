---
id: "002"
title: "Add automated Playwright review video"
type: "feature"
status: "done"
created_at: "2026-12-07"
updated_at: "2026-12-07"
---

# [Feature] Add automated Playwright review video

## Description
Create a single JavaScript review pipeline under `scripts/review/` that drives the live
catalog with Playwright, records the walkthrough to WebM, then appends a generated review
deck covering the folder tree, per-file syntax summaries, and the end-to-end user flow.
The output must be one playable WebM plus a poster and chapter manifest.

## Acceptance Criteria
- [x] One script owns recording, deck generation, and final video export
- [x] Cursor, chapter captions, and progress overlay are visible during the live demo
- [x] Demo covers search, filters, dish modal, favorites, tray, checkout, and kitchen notes
- [x] Review deck covers the folder tree and every source or configuration file
- [x] Review deck explains the end-to-end user flow and state persistence
- [x] Final WebM is generated, playable, and verified with media metadata
- [x] Poster and chapter manifest are generated next to the video
- [x] README documents the review command and output
- [x] Task closes with a clean working tree and pushed branch

## Context / Notes
- Runtime app: Dockerized nginx at `http://127.0.0.1:4310`
- Capture: Playwright `recordVideo` at 1920x1080, WebM VP9
- Deck: generated self-contained HTML, driven in the same page after the demo
- Output: `docs/review/crumb-and-co-review.webm`
