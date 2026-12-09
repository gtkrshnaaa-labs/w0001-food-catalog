'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const { EXCERPTS, loadExcerpt } = require('./excerpts');
const { flatten } = require('./tree-manifest');
const { ROOT_TREE } = require('./tree-manifest');

const keys = Object.keys(EXCERPTS);
const problems = [];

for (const key of keys) {
  const excerpt = loadExcerpt(key);
  if (!excerpt) {
    problems.push(`excerpt failed to load: ${key}`);
    continue;
  }
  const absolute = path.join(ROOT, EXCERPTS[key].path);
  if (!fs.existsSync(absolute)) problems.push(`missing source file: ${EXCERPTS[key].path}`);
  if (!excerpt.lines.length) problems.push(`empty window: ${key}`);
  if (excerpt.lines.some((line) => line.number < 1)) problems.push(`bad line numbers: ${key}`);
  const focusCount = excerpt.lines.filter((line) => line.focus).length;
  if (!focusCount) problems.push(`no focused lines: ${key}`);
}

const treeKeys = new Set(flatten(ROOT_TREE).map((row) => row.key));
const orphanExcerpts = keys.filter((key) => !treeKeys.has(key));

console.log(`excerpts: ${keys.length}`);
console.log(`loaded: ${keys.filter((key) => loadExcerpt(key)).length}`);
console.log(`total lines across windows: ${keys.reduce((sum, key) => sum + (loadExcerpt(key)?.lines.length || 0), 0)}`);
console.log(`excerpts not present in tree manifest: ${orphanExcerpts.length ? orphanExcerpts.join(', ') : 'none'}`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
if (orphanExcerpts.length) {
  console.error('Every excerpt key must match a tree node key so the explorer can select it.');
  process.exit(1);
}
console.log('excerpts OK');
