---
id: "008"
title: "Remove demo video pipeline and review artifacts"
type: "refactor"
status: "done"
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
- [x] Delete `scripts/review/` pipeline and deck modules
- [x] Delete `docs/review/` video, poster, thumbnails, and chapters
- [x] Remove `review:video` and `render:thumbnail` scripts and review temp ignore rule
- [x] Update README architecture and remove video review and thumbnail sections
- [x] Remove video-specific task files and reset `tasks/CURRENT.md`
- [x] Playwright suite passes after cleanup

## Context / Notes
- Site runtime, Docker deployment, food rendering, and verification evidence stay intact
- Target files: `scripts/review/**`, `docs/review/**`, `package.json`, `.gitignore`, `README.md`, `tasks/**`
- Dependencies: None
