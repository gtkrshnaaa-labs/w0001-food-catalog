'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');

/**
 * Real code windows shown in the deck's editor pane.
 *
 * Each entry names a repository path and the exact line window to display, so
 * the video never claims code the repository does not contain. Windows are kept
 * short because the pane has to stay legible inside a 1080p frame.
 */
const EXCERPTS = {
  'w0001-food-catalog/src/main.js': {
    path: 'src/main.js',
    start: 1,
    count: 16,
    language: 'javascript',
    focus: [2, 8],
    caption: 'Page switch and store subscription happen here, not in each page.',
  },
  'w0001-food-catalog/src/state/catalog.state.js': {
    path: 'src/state/catalog.state.js',
    start: 24,
    count: 16,
    language: 'javascript',
    focus: [27, 35],
    caption: 'One state object holds items, filters, and tray. Listeners live in a Set.',
  },
  'w0001-food-catalog/src/pages/menu.js': {
    path: 'src/pages/menu.js',
    start: 14,
    count: 16,
    language: 'javascript',
    focus: [18, 29],
    caption: 'A grid signature skips needless rebuilds while focus is preserved.',
  },
  'w0001-food-catalog/src/data/catalog.data.js': {
    path: 'src/data/catalog.data.js',
    start: 1,
    count: 15,
    language: 'javascript',
    focus: [1, 9],
    caption: 'The menu contract is data, not markup: price, prep time, tags, taste.',
  },
  'w0001-food-catalog/scripts/review/capture-review.js': {
    path: 'scripts/review/capture-review.js',
    start: 1,
    count: 14,
    language: 'javascript',
    focus: [4, 10],
    caption: 'Playwright, Docker FFmpeg, and the artifact paths in one entrypoint.',
  },
  'w0001-food-catalog/pages/menu.html': {
    path: 'pages/menu.html',
    start: 1,
    count: 16,
    language: 'html',
    focus: [3, 9],
    caption: 'A base tag plus root-absolute asset paths keep nested routes working.',
  },
  'w0001-food-catalog/pages/products/brioche-berry-pancakes.html': {
    path: 'pages/products/brioche-berry-pancakes.html',
    start: 1,
    count: 15,
    language: 'html',
    focus: [4, 10],
    caption: 'Every dish page declares its slug on the body and reuses the shell.',
  },
  'w0001-food-catalog/pages/blog/index.html': {
    path: 'pages/blog/index.html',
    start: 1,
    count: 15,
    language: 'html',
    focus: [4, 10],
    caption: 'The journal index is the same shell with one different mount point.',
  },
  'w0001-food-catalog/docker/nginx.conf': {
    path: 'docker/nginx.conf',
    start: 1,
    count: 16,
    language: 'nginx',
    focus: [6, 12],
    caption: 'Explicit cache classes and response headers sit next to the server.',
  },
  'w0001-food-catalog/docker/Dockerfile': {
    path: 'docker/Dockerfile',
    start: 1,
    count: 15,
    language: 'dockerfile',
    focus: [2, 8],
    caption: 'Unprivileged nginx, then a non-root user with only what ships.',
  },
  'w0001-food-catalog/docker/docker-compose.yml': {
    path: 'docker/docker-compose.yml',
    start: 1,
    count: 16,
    language: 'yaml',
    focus: [4, 12],
    caption: 'Capabilities dropped, escalation forbidden, pids and CPU capped.',
  },
  'w0001-food-catalog/tasks': {
    path: 'tasks/CURRENT.md',
    start: 1,
    count: 3,
    language: 'markdown',
    focus: [1, 3],
    caption: 'One pointer names the active task. No remote tracker, no drift.',
  },
  'w0001-food-catalog/docs/review': {
    path: 'docs/review/chapters.json',
    start: 1,
    count: 14,
    language: 'json',
    focus: [1, 9],
    caption: 'Chapter marks are generated from the render, so they never lie.',
  },
  'w0001-food-catalog/scripts/sh': {
    path: 'scripts/sh/deploy.sh',
    start: 1,
    count: 15,
    language: 'bash',
    focus: [3, 11],
    caption: 'One command builds, runs, and waits for a health check.',
  },
  'w0001-food-catalog/scripts/tools': {
    path: 'scripts/tools/render-food.js',
    start: 1,
    count: 14,
    language: 'javascript',
    focus: [2, 10],
    caption: 'Procedural models render once at build time, never in the browser.',
  },
  'w0001-food-catalog/tests/e2e': {
    path: 'tests/e2e/catalog.spec.js',
    start: 1,
    count: 15,
    language: 'javascript',
    focus: [3, 11],
    caption: 'One spec file drives every route through a live server.',
  },
  'w0001-food-catalog/tests/verifications': {
    path: 'tests/verifications/global-manifest.json',
    start: 1,
    count: 14,
    language: 'json',
    focus: [2, 9],
    caption: 'Evidence is scored against goal and intent, then sealed.',
  },
  'w0001-food-catalog/assets/images/food': {
    path: 'package.json',
    start: 6,
    count: 8,
    language: 'json',
    focus: [7, 12],
    caption: 'The render and review commands that regenerate every asset.',
  },
  'w0001-food-catalog/src/components': {
    path: 'src/components/food-card.js',
    start: 1,
    count: 16,
    language: 'javascript',
    focus: [3, 12],
    caption: 'A component returns a string. No component owns state.',
  },
  'w0001-food-catalog/src/styles': {
    path: 'src/styles/base.css',
    start: 1,
    count: 14,
    language: 'css',
    focus: [2, 10],
    caption: 'Tokens first, then one stylesheet per surface.',
  },
  'w0001-food-catalog/src/lib': {
    path: 'src/lib/focus-trap.js',
    start: 1,
    count: 16,
    language: 'javascript',
    focus: [3, 11],
    caption: 'The only cross-cutting utility: a real Tab cycle.',
  },
  'w0001-food-catalog/src/pages': {
    path: 'src/pages/home.js',
    start: 1,
    count: 14,
    language: 'javascript',
    focus: [3, 10],
    caption: 'Each route gets one small controller with its own mount point.',
  },
  'w0001-food-catalog/src/data': {
    path: 'src/data/product.data.js',
    start: 1,
    count: 14,
    language: 'javascript',
    focus: [2, 9],
    caption: 'Depth lives in a separate contract keyed by slug.',
  },
  'w0001-food-catalog/src/state': {
    path: 'src/state/catalog.state.js',
    start: 1,
    count: 14,
    language: 'javascript',
    focus: [3, 10],
    caption: 'A Set of listeners. Subscribe, notify, unsubscribe.',
  },
  'w0001-food-catalog/pages': {
    path: 'index.html',
    start: 1,
    count: 14,
    language: 'html',
    focus: [3, 10],
    caption: 'Every route starts from the same document contract.',
  },
};

/** Read one excerpt from disk and return numbered, highlightable lines. */
function loadExcerpt(key) {
  const spec = EXCERPTS[key];
  if (!spec) return null;
  const absolute = path.join(ROOT, spec.path);
  if (!fs.existsSync(absolute)) return null;
  const fileLines = fs.readFileSync(absolute, 'utf8').split('\n');
  const start = Math.max(1, spec.start);
  const end = Math.min(fileLines.length, start + spec.count - 1);
  const lines = [];
  for (let number = start; number <= end; number += 1) {
    lines.push({
      number,
      text: (fileLines[number - 1] ?? '').replace(/\t/g, '  ').slice(0, 120),
      focus: number >= spec.focus[0] && number <= spec.focus[1],
    });
  }
  return {
    path: spec.path,
    language: spec.language,
    caption: spec.caption,
    total: fileLines.length,
    lines,
  };
}

module.exports = { EXCERPTS, loadExcerpt };
