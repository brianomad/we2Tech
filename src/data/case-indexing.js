import indexable from './indexable-cases.json';

const ids = new Set(indexable.ids.map(Number));

/**
 * Case pages are templated from a small set of paragraph templates. To avoid
 * shipping hundreds of near-duplicate pages to Google, only the first few cases
 * per primary tag are indexable; the rest stay live, linked and crawlable but
 * carry `noindex,follow`.
 *
 * Regenerate `indexable-cases.json` with:
 *   node scripts/generate-indexable-cases.js
 */
export function isCaseIndexable(id) {
  return ids.has(Number(id));
}

export default ids;
