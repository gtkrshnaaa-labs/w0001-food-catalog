---
id: "003"
title: "Reorganize repository tree"
type: "refactor"
status: "done"
created_at: "2026-12-07"
updated_at: "2026-12-07"
---

# [Refactor] Reorganize repository tree

## Description
Reduce root clutter without moving the files that must stay at the root. Shell scripts
belong under `scripts/sh/`, rendering tools under `scripts/tools/`, container
configuration under `docker/`, and Playwright configuration plus generated reports under
`tests/`. Keep `index.html`, `README.md`, `LICENSE`, package manifests, and ignore files
at the repository root.

## Acceptance Criteria
- [x] Root keeps only index.html, README.md, LICENSE, package manifests, and ignore files
- [x] Lifecycle shell scripts move to scripts/sh and all paths resolve from the repo root
- [x] Three.js and media tooling moves to scripts/tools and render:food still works
- [x] Dockerfile, compose, and nginx config move to docker and deploy still works
- [x] Playwright config moves to tests and reports write under tests
- [x] Root test-results and playwright-report directories are removed
- [x] Review video is regenerated against the new paths
- [x] Verification evidence is resealed as revision 5 with the new test command
- [x] README, tree, video deck, and all commands point at the new paths
- [x] Tests pass, repo is clean, and devv is pushed

## Context / Notes
- Root-first manifests: index.html, package.json, package-lock.json, README, LICENSE, dotfiles
- Tools: tools/ -> scripts/tools/
- Shell: root *.sh and scripts/host-budget.sh -> scripts/sh/
- Container: Dockerfile, docker-compose.yml, nginx.conf -> docker/
- Test runner: playwright.config.js -> tests/playwright.config.js
- Generated reports: tests/test-results/, tests/playwright-report/
- Evidence revision 5 keeps UI screenshots unchanged; only paths and test command change
