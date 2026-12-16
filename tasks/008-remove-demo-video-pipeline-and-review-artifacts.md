---
id: "008"
title: "Remove demo video pipeline and review artifacts"
type: "refactor"
status: "in-progress"
created_at: "2026-12-16"
updated_at: "2026-12-16"
---

# [Refactor] Remove demo video pipeline and review artifacts

## Description
Delete every demo video authoring asset and artifact from the repository so the
catalog stays lightweight: the Playwright review recorder, generated review deck,
soundtrack synthesizer, launch thumbnail renderer, rendered WebM, posters, and
video-specific task records.

## Acceptance Criteria
- [ ] Delete `scripts/review/` pipeline and deck modules
- [ ] Delete `docs/review/` video, poster, thumbnails, and chapters
- [ ] Remove `review:video` and `render:thumbnail` scripts and review temp ignore rule
- [ ] Update README architecture and remove video review and thumbnail sections
- [ ] Remove video-specific task files and reset `tasks/CURRENT.md`
- [ ] Playwright suite passes after cleanup

## Context / Notes
- Site runtime, Docker deployment, food rendering, and verification evidence stay intact
- Target files: `scripts/review/**`, `docs/review/**`, `package.json`, `.gitignore`, `README.md`, `tasks/**`
- Dependencies: None
