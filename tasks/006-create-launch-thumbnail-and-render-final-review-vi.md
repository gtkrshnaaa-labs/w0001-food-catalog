---
id: "006"
title: "Create launch thumbnail and render final review video"
type: "feature"
status: "done"
created_at: "2026-12-07"
updated_at: "2026-12-07"
---

# [Feature] Create launch thumbnail and render final review video

## Description
Design a strong 16:9 thumbnail for the Crumb & Co. catalog and review video, with a
square catalog variant. Keep the warm editorial identity, feature the rendered dishes,
and credit gtkrshnaaa. Render the final HD+ review video locally so the file is present
on this laptop without being tracked by Git.

## Acceptance Criteria
- [x] Reusable thumbnail renderer exists under scripts/review
- [x] 1920x1080 thumbnail is generated with real website UI previews and creator credit
- [x] 1080x1080 square catalog variant is generated as a 2x2 interface grid
- [x] Thumbnail copy and layout stay readable at YouTube card size
- [x] README documents the thumbnail command and output paths
- [x] Final HD+ review video is rendered locally and playable
- [x] Video output is committed and pushed to devv and main
- [x] Working tree is clean and devv plus main are pushed

## Context / Notes
- Thumbnail direction: warm cream canvas, Fraunces display type, real browser UI previews
- Review video: 610.7 seconds, 1600x900 HD+, constant-speed cursor, 52 sound events
- Committed video: docs/review/crumb-and-co-review.webm (22.3MB)
- Thumbnail renderer: scripts/review/render-thumbnail.js
