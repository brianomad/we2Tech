'use strict';

const crypto = require('crypto');

/** Strip tracking noise so the same story from two feeds dedupes correctly. */
function canonicalUrl(input) {
  try {
    const url = new URL(input);
    url.hash = '';
    const drop = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'utm_id',
      'fbclid',
      'gclid',
      'ref',
      'source',
    ];
    drop.forEach((key) => url.searchParams.delete(key));
    url.hostname = url.hostname.replace(/^www\./, '').toLowerCase();
    let out = url.toString();
    out = out.replace(/\/$/, '');
    return out;
  } catch (err) {
    return String(input || '').trim();
  }
}

/** Normalise a headline into a fingerprint we can compare across sources. */
function normalizeTitle(title = '') {
  return String(title)
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function fingerprint(title) {
  return crypto
    .createHash('sha1')
    .update(normalizeTitle(title))
    .digest('hex');
}

function hashUrl(url) {
  return crypto.createHash('sha1').update(canonicalUrl(url)).digest('hex');
}

/**
 * Dedupe an item against a persisted registry and against the rest of the batch.
 * A story that has been syndicated by several feeds is only kept once.
 */
function createDedupe(registry = {}) {
  const urls = new Set(registry.urls || []);
  const prints = new Set(registry.fingerprints || []);
  const accepted = [];

  function isNew(item) {
    const u = hashUrl(item.url);
    const f = fingerprint(item.title);
    if (urls.has(u) || prints.has(f)) return false;
    // Guard against the same headline changing one word between feeds.
    const tokens = new Set(normalizeTitle(item.title).split(' ').filter(Boolean));
    for (const existing of accepted) {
      const other = new Set(
        normalizeTitle(existing.title).split(' ').filter(Boolean)
      );
      if (!tokens.size || !other.size) continue;
      let overlap = 0;
      tokens.forEach((t) => {
        if (other.has(t)) overlap += 1;
      });
      const ratio = overlap / Math.max(tokens.size, other.size);
      if (ratio >= 0.8) return false;
    }
    return true;
  }

  function accept(item) {
    urls.add(hashUrl(item.url));
    prints.add(fingerprint(item.title));
    accepted.push(item);
  }

  return {
    isNew,
    accept,
    snapshot() {
      return {
        urls: Array.from(urls),
        fingerprints: Array.from(prints),
      };
    },
  };
}

module.exports = {
  canonicalUrl,
  normalizeTitle,
  fingerprint,
  hashUrl,
  createDedupe,
};
