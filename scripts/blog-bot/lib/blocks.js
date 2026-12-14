'use strict';

const { BLOCK_TYPES } = require('./validate');

function slugify(input = '') {
  const base = String(input)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
  return base || `post-${Date.now()}`;
}

function clean(value) {
  return String(value == null ? '' : value)
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Coerce whatever the model returned into the strict block schema the site
 * renders: p / h2 / ul only. Unknown shapes are dropped rather than rendered.
 */
function toBlocks(raw) {
  if (!Array.isArray(raw)) return [];
  const blocks = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const type = String(entry.type || '').toLowerCase();
    if (!BLOCK_TYPES.includes(type)) continue;

    if (type === 'ul') {
      const items = Array.isArray(entry.items)
        ? entry.items.map(clean).filter((item) => item.length > 0)
        : clean(entry.text)
            .split(/\n|;|\u2022/)
            .map(clean)
            .filter((item) => item.length > 0);
      if (items.length >= 2) blocks.push({ type: 'ul', items });
      continue;
    }

    const text = clean(entry.text);
    if (!text) continue;
    blocks.push({ type, text });
  }
  return blocks;
}

function readingTime(blocks) {
  const words = blocks
    .map((block) =>
      block.type === 'ul'
        ? block.items.join(' ')
        : block.text || ''
    )
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

function wordCount(blocks) {
  return blocks
    .map((block) => (block.type === 'ul' ? block.items.join(' ') : block.text || ''))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

module.exports = { slugify, clean, toBlocks, readingTime, wordCount };
