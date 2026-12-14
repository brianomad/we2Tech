#!/usr/bin/env node
/* eslint-disable no-console */
'use strict';

/**
 * Regenerate src/data/indexable-cases.json.
 *
 * Keeps the first N cases (default 3) per primary tag indexable and marks the
 * rest noindex. Increase PER_TAG or curate the list by hand if a case matters
 * commercially.
 */

const fs = require('fs');
const path = require('path');

const PER_TAG = Number(process.env.CASES_PER_TAG || 3);
const REPO = path.resolve(__dirname, '..');
const DATA = path.join(REPO, 'src', 'sections', 'case-data.js');
const OUT = path.join(REPO, 'src', 'data', 'indexable-cases.json');

function slugify(value = '') {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const source = fs
  .readFileSync(DATA, 'utf8')
  .replace(/export default enriched;/, 'return enriched;');

const cases = new Function(source)();
const counts = {};
const ids = [];
const slugs = [];

for (const item of cases) {
  const tag = (item.tags && item.tags[0]) || 'Other';
  counts[tag] = (counts[tag] || 0) + 1;
  if (counts[tag] <= PER_TAG) {
    ids.push(item.id);
    slugs.push(item.slug || slugify(item.title));
  }
}

fs.writeFileSync(OUT, `${JSON.stringify({ perTag: PER_TAG, ids, slugs }, null, 2)}\n`);

console.log(
  `Indexable cases: ${ids.length}/${cases.length} across ${Object.keys(counts).length} tags (perTag=${PER_TAG}).`
);
