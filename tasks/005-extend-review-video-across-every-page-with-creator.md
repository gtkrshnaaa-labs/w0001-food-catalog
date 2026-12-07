---
id: "005"
title: "Extend review video across every page with creator watermark and sound"
type: "feature"
status: "done"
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
- [x] Footer on every page credits gtkrshnaaa as the creator
- [x] Every HTML page exposes author, creator, and publisher metadata for gtkrshnaaa
- [x] Video carries a tidy gtkrshnaaa watermark on the left, directly below the review panel
- [x] Cursor animation uses a fixed pixels-per-second speed
- [x] Video includes click, page transition, dialog, and checkout sound effects
- [x] Video opens home, menu, eight product pages, journal index, four articles, story, and visit
- [x] Final video duration is at least 10 minutes
- [x] Final video renders above 720p at 1600x900 HD+ and is committed to Git
- [x] Automated tests cover the creator footer and metadata
- [x] Evidence is re-sealed for the creator credit changes
- [x] README, chapters, poster, and review deck reflect the final tour
- [x] Working tree is clean and both devv and main are pushed

## Context / Notes
- First pass: 163.5 seconds, representative tour only
- Target: full 17-route tour, longer deck durations, muxed audio, HD+ WebM
- Current render: 616 seconds, 39 chapters, 52 sound events, 1600x900 HD+, 22.5MB local output
- Watermark: left side below the review panel, footer credit on the site
- Audio: synthesized WAV effects mixed and encoded to Opus
- Cursor: requestAnimationFrame travel at fixed 1000 px/s
- Video output lives in docs/review and is committed to Git
