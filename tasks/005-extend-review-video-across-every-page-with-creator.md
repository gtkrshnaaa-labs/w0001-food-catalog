---
id: "005"
title: "Extend review video across every page with creator watermark and sound"
type: "feature"
status: "in-progress"
created_at: "2026-12-07"
updated_at: "2026-12-07"
---

# [Feature] Extend review video across every page with creator watermark and sound

## Description
Make the review video a complete tour of all seventeen routes. Every product detail page and
every journal article must be opened explicitly. The video must run for at least ten minutes,
carry a visible gtkrshnaaa watermark, include sound effects for clicks and navigation, and
use a constant-speed cursor instead of time-based pointer travel.

## Acceptance Criteria
- [ ] Footer on every page credits gtkrshnaaa as the creator
- [ ] Every HTML page exposes author, creator, and publisher metadata for gtkrshnaaa
- [ ] Video carries a tidy gtkrshnaaa watermark that does not cover content
- [ ] Cursor animation uses a fixed pixels-per-second speed
- [ ] Video includes click, page transition, dialog, and checkout sound effects
- [ ] Video opens home, menu, eight product pages, journal index, four articles, story, and visit
- [ ] Final video duration is at least 10 minutes
- [ ] Final video stays under the 100 MB GitHub file limit
- [ ] Automated tests cover the creator footer and metadata
- [ ] Evidence is re-sealed for the creator credit changes
- [ ] README, chapters, poster, and review deck reflect the final tour
- [ ] Working tree is clean and both devv and main are pushed

## Context / Notes
- Existing video: 163.5 seconds, representative tour only
- Target: full route tour, longer deck durations, muxed audio, compressed WebM
- Watermark: top center in video, footer credit on the site
- Audio: synthesized WAV effects mixed and encoded to Opus
- Cursor: requestAnimationFrame travel at fixed 1000 px/s
