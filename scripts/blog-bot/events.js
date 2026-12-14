'use strict';

const fs = require('fs');
const path = require('path');
const { validateEvent } = require('./lib/validate');

/**
 * Events are loaded from structured data only.
 *
 * Event facts (date, venue, price, registration link) are never model-generated:
 * a hallucinated date or venue is the most damaging failure mode in this
 * pipeline. The source file is curated by hand or by a source-specific importer
 * that writes the same schema.
 *
 * events-source.json shape:
 * [
 *   {
 *     "slug": "cyberport-venture-day-2026",
 *     "url": "https://...",
 *     "start": "2026-03-14T14:00:00+08:00",
 *     "end": "2026-03-14T18:00:00+08:00",
 *     "venue": { "name": "Cyberport", "address": "100 Cyberport Road" },
 *     "price": "Free",
 *     "source": { "name": "Cyberport", "url": "https://..." },
 *     "title": { "en": "...", "zh": "...", "zh-cn": "..." },
 *     "summary": { "en": "...", "zh": "...", "zh-cn": "..." }
 *   }
 * ]
 */

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}

function pick(value, fallback = '') {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object') {
    return value.en || value.zh || value['zh-cn'] || fallback;
  }
  return fallback;
}

function normalizeEvent(raw, source) {
  const title = raw.title || {};
  const summary = raw.summary || {};
  const enTitle = typeof title === 'string' ? title : title.en;
  const enSummary = typeof summary === 'string' ? summary : summary.en;

  const start = raw.start || raw.date || '';
  const end = raw.end || start;

  return {
    slug: raw.slug,
    url: raw.url,
    start,
    end,
    venue: raw.venue || {},
    price: raw.price || '',
    source: raw.source || { name: source.name, url: source.url || raw.url },
    title: {
      en: enTitle || '',
      zh: typeof title === 'object' ? title.zh || '' : '',
      'zh-cn': typeof title === 'object' ? title['zh-cn'] || '' : '',
    },
    summary: {
      en: enSummary || '',
      zh: typeof summary === 'object' ? summary.zh || '' : '',
      'zh-cn': typeof summary === 'object' ? summary['zh-cn'] || '' : '',
    },
  };
}

function loadStaticEvents(source, scriptDir) {
  const file = path.join(scriptDir, source.file);
  const raw = readJson(file, []);
  if (!Array.isArray(raw)) return [];
  return raw.map((entry) => normalizeEvent(entry, source));
}

function prunePastEvents(events, now = new Date()) {
  return events
    .filter((event) => {
      const end = Date.parse(event.end || event.start);
      return Number.isNaN(end) ? true : end >= now.getTime();
    })
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}

function getLocaleValue(event, field, locale) {
  const value = event[field] || {};
  return value[locale] || value.en || '';
}

module.exports = {
  loadStaticEvents,
  normalizeEvent,
  prunePastEvents,
  getLocaleValue,
  pick,
  readJson,
  validateEvent,
};
