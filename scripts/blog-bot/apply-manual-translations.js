#!/usr/bin/env node
/* eslint-disable no-console */
'use strict';

/**
 * Merge hand-written translations into the locale blog stores.
 *
 * Translations live in manual-translations/<locale>/*.json as
 * { "<slug>": { title, description, category, tags, readingTime, content } }.
 *
 * The script enforces that every translation mirrors the English block
 * structure exactly (same block types in the same order, same bullet counts),
 * so a partial edit can never ship a mangled article.
 */

const fs = require('fs');
const path = require('path');

const SRC_DATA = path.resolve(__dirname, '..', '..', 'src', 'data');
const TRANSLATIONS = path.join(__dirname, 'manual-translations');

const LOCALES = {
  zh: path.join(SRC_DATA, 'blog-data-zh.json'),
  'zh-cn': path.join(SRC_DATA, 'blog-data-zh-cn.json'),
};

function read(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function loadTranslations(locale) {
  const dir = path.join(TRANSLATIONS, locale);
  if (!fs.existsSync(dir)) return {};

  const merged = {};
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    Object.assign(merged, read(path.join(dir, file)));
  }
  return merged;
}

function structureErrors(enPost, translation) {
  const errors = [];
  if (!Array.isArray(translation.content)) return ['content is not an array'];
  if (translation.content.length !== enPost.content.length) {
    errors.push(
      `block count ${translation.content.length} != ${enPost.content.length}`
    );
    return errors;
  }
  enPost.content.forEach((enBlock, i) => {
    const block = translation.content[i];
    if (block.type !== enBlock.type) {
      errors.push(`block ${i} type ${block.type} != ${enBlock.type}`);
      return;
    }
    if (enBlock.type === 'ul' && (!Array.isArray(block.items) || block.items.length !== enBlock.items.length)) {
      const count = Array.isArray(block.items) ? block.items.length : 0;
      errors.push(`block ${i} items ${count} != ${enBlock.items.length}`);
    }
  });
  return errors;
}

function main() {
  const en = read(path.join(SRC_DATA, 'blog-data.json'));
  const bySlugEn = new Map(en.map((post) => [post.slug, post]));
  let failures = 0;

  for (const [locale, file] of Object.entries(LOCALES)) {
    const existing = read(file);
    const bySlug = new Map(existing.map((post) => [post.slug, post]));
    const translations = loadTranslations(locale);
    let applied = 0;

    for (const [slug, translation] of Object.entries(translations)) {
      const enPost = bySlugEn.get(slug);
      if (!enPost) {
        console.error(`${locale}: no English post for "${slug}"`);
        failures += 1;
        continue;
      }

      const errors = structureErrors(enPost, translation);
      if (errors.length) {
        console.error(`${locale}/${slug}: ${errors.join('; ')}`);
        failures += 1;
        continue;
      }

      bySlug.set(slug, {
        ...enPost,
        ...(bySlug.get(slug) || {}),
        title: translation.title,
        description: translation.description,
        category: translation.category,
        tags: translation.tags,
        readingTime: translation.readingTime,
        content: translation.content,
      });
      applied += 1;
    }

    // Keep the locale store in the same order as English, and drop entries that
    // no longer have an English counterpart.
    const output = en
      .filter((post) => bySlug.has(post.slug))
      .map((post) => bySlug.get(post.slug));

    fs.writeFileSync(file, `${JSON.stringify(output, null, 2)}\n`);
    console.log(`${locale}: ${applied} translation(s) applied, ${output.length} post(s) total`);
  }

  if (failures) {
    console.error(`\n${failures} translation(s) failed validation.`);
    process.exit(1);
  }
}

main();
