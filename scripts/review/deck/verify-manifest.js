'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const { ROOT_TREE, flatten } = require('./tree-manifest');

/** Resolve a manifest file node to a real repository path. */
function resolvePath(row) {
  if (row.id.startsWith('product-')) return path.join('pages/products', row.name);
  if (row.id === 'root') return '.';
  const known = {
    'index.html': 'index.html',
    'main.js': 'src/main.js',
    'catalog.data.js': 'src/data/catalog.data.js',
    'catalog.state.js': 'src/state/catalog.state.js',
    'menu.js': 'src/pages/menu.js',
    'capture-review.js': 'scripts/review/capture-review.js',
  };
  if (known[row.id]) return known[row.id];
  return null;
}

const rows = flatten(ROOT_TREE);
const files = rows.filter((row) => row.kind === 'file');
const folders = rows.filter((row) => row.kind === 'folder');

const problems = [];
const locChecks = [];

for (const row of files) {
  const relative = resolvePath(row);
  if (!relative) continue;
  const absolute = path.join(ROOT, relative);
  if (!fs.existsSync(absolute)) {
    problems.push(`missing file: ${relative}`);
    continue;
  }
  if (row.loc) {
    const text = fs.readFileSync(absolute, 'utf8');
    const actual = text.endsWith('\n') ? text.split('\n').length - 1 : text.split('\n').length;
    locChecks.push({ path: relative, declared: row.loc, actual });
    if (actual !== row.loc) problems.push(`line count drift: ${relative} declared ${row.loc} actual ${actual}`);
  }
}

const emptyFolders = rows.filter((row) => row.kind === 'folder' && row.childCount === 0).map((row) => row.id);

const keySet = new Set(rows.map((row) => row.key));
if (keySet.size !== rows.length) problems.push(`duplicate node keys: ${rows.length - keySet.size}`);
for (const row of rows) {
  if (row.parentKey && !keySet.has(row.parentKey)) problems.push(`orphan node: ${row.key}`);
}

console.log(`nodes: ${rows.length}`);
console.log(`unique keys: ${keySet.size}`);
console.log(`files: ${files.length}`);
console.log(`folders: ${folders.length}`);
console.log(`max depth: ${Math.max(...rows.map((row) => row.depth))}`);
console.log(`loc verified: ${locChecks.length}`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log('manifest OK');
