#!/usr/bin/env node
/* eslint-disable no-console */
'use strict';

/**
 * Content integrity check. Runs in CI before a build and fails fast with a
 * readable report instead of letting a bad JSON write break the deploy.
 */

const fs = require('fs');
const path = require('path');
const { validatePost, validateEvent } = require('./lib/validate');

const SRC_DATA = path.resolve(__dirname, '..', '..', 'src', 'data');

const FILES = {
  en: path.join(SRC_DATA, 'blog-data.json'),
  zh: path.join(SRC_DATA, 'blog-data-zh.json'),
  'zh-cn': path.join(SRC_DATA, 'blog-data-zh-cn.json'),
};

const EVENTS = path.join(SRC_DATA, 'events.json');

function read(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function main() {
  const errors = [];
  const byLocale = {};

  for (const [locale, file] of Object.entries(FILES)) {
    const posts = read(file);
    byLocale[locale] = posts;

    const slugs = new Set();
    for (const post of posts) {
      if (slugs.has(post.slug)) {
        errors.push(`${locale}: duplicate slug "${post.slug}"`);
      }
      slugs.add(post.slug);
      validatePost(post, { locale }).forEach((err) =>
        errors.push(`${locale}: "${post.slug || post.title}" — ${err}`)
      );
    }
  }

  const enSlugs = new Set((byLocale.en || []).map((post) => post.slug));
  for (const locale of ['zh', 'zh-cn']) {
    for (const post of byLocale[locale] || []) {
      if (!enSlugs.has(post.slug)) {
        errors.push(
          `${locale}: "${post.slug}" has no English counterpart — add the English body or remove the translation`
        );
      }
    }
  }

  const events = read(EVENTS);
  const eventSlugs = new Set();
  for (const event of events) {
    if (eventSlugs.has(event.slug)) {
      errors.push(`events: duplicate slug "${event.slug}"`);
    }
    eventSlugs.add(event.slug);
    validateEvent(event).forEach((err) =>
      errors.push(`events: "${event.slug || event.url}" — ${err}`)
    );
  }

  if (errors.length) {
    console.error(`Content check failed with ${errors.length} issue(s):\n`);
    errors.forEach((err) => console.error(`  - ${err}`));
    process.exit(1);
  }

  console.log(
    `Content OK — ${byLocale.en.length} EN, ${byLocale.zh.length} zh, ` +
      `${byLocale['zh-cn'].length} zh-cn post(s), ${events.length} event(s).`
  );
}

main();
