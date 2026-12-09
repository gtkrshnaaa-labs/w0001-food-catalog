---
id: "007"
title: "Build keyframe engine and deterministic deck capture"
type: "feature"
status: "todo"
created_at: "2026-02-14"
updated_at: "2026-02-14"
---

# [Feature] Build keyframe engine and deterministic deck capture

## Description
Replace the linear-interpolation deck renderer with a real keyframe engine and
frame-stepped deterministic capture so the review video reads as intentional motion
instead of a slideshow. Every animated property must be a pure function of time.

## Acceptance Criteria
- [ ] Easing library ships at least eight curves and rejects unknown names
- [ ] Keyframe interpolation supports per-segment easing and time shifting for stagger
- [ ] Deck exposes `window.__deck.seek(ms)` as a pure function of timeline time
- [ ] Deck capture steps frames instead of recording video, producing constant frame rate
- [ ] Deck frames render at 1920x1080 and survive a downscale without text softening
- [ ] Final encode concatenates the live tour segment with the deck segment at CFR 30
- [ ] `REVIEW_DECK_FPS`, `REVIEW_DECK_LIMIT_MS`, `REVIEW_DECK_ONLY` allow fast drafts
- [ ] `ffprobe` reports constant frame rate on the rendered output

## Context / Notes
- Target files: `scripts/review/deck/*`, `scripts/review/capture-review.js`
- The live product tour stays on `recordVideo` because it is real browser interaction
- FFmpeg runs in `jrottenberg/ffmpeg:8-alpine` under the 50% host budget already enforced
