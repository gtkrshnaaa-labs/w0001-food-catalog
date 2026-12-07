---
id: "006"
title: "Create launch thumbnail and render final review video"
type: "feature"
status: "in-progress"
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
- [ ] Reusable thumbnail renderer exists under scripts/review
- [ ] 1920x1080 thumbnail is generated with clear title, dish renders, and creator credit
- [ ] 1080x1080 square catalog variant is generated
- [ ] Thumbnail copy and layout stay readable at YouTube card size
- [ ] README documents the thumbnail command and output paths
- [ ] Final HD+ review video is rendered locally and playable
- [ ] Video output remains ignored by Git
- [ ] Working tree is clean and devv plus main are pushed

## Context / Notes
- Thumbnail direction: warm cream canvas, Fraunces display type, three dish renders
- Review video: 1600x900 HD+, 10+ minutes, constant-speed cursor, sound effects
- Video path: docs/review/crumb-and-co-review.webm (ignored by Git)
