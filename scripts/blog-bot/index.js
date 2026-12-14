#!/usr/bin/env node
/* eslint-disable no-console */
'use strict';

/**
 * we2Tech content bot.
 *
 * Two modes:
 *   ingest (default) — fetch curated RSS/event sources, compose original posts
 *                      with OpenAI, translate to zh / zh-cn, and publish.
 *   queue            — drain the hand-written blog-posts/*.txt queue (English).
 *
 * Safety:
 *   BLOG_BOT_ENABLED=0     kill switch (the workflow defaults to off)
 *   BLOG_BOT_DRY_RUN=1     fetch + select, but never call the model or write
 *   BLOG_BOT_NO_COMMIT=1   write files only; the caller handles git + build
 *   BLOG_BOT_COUNT         max posts per run (default 2, hard-capped at 5)
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const sources = require('./sources');
const { runIngest, today } = require('./ingest');
const { prunePastEvents } = require('./events');
const { readingTime } = require('./lib/blocks');
const { validatePost, validateEvent } = require('./lib/validate');

const REPO = path.resolve(__dirname, '..', '..');
const POSTS_DIR = path.join(REPO, 'blog-posts');
const SRC_DATA = path.join(REPO, 'src', 'data');
const SEEN_FILE = path.join(__dirname, 'seen.json');

const DATA_FILES = {
  en: path.join(SRC_DATA, 'blog-data.json'),
  zh: path.join(SRC_DATA, 'blog-data-zh.json'),
  'zh-cn': path.join(SRC_DATA, 'blog-data-zh-cn.json'),
};
const EVENTS_FILE = path.join(SRC_DATA, 'events.json');

const COUNT = Math.min(
  5,
  Math.max(1, parseInt(process.env.BLOG_BOT_COUNT || '2', 10))
);
const DRY_RUN = process.env.BLOG_BOT_DRY_RUN === '1';
const NO_COMMIT = process.env.BLOG_BOT_NO_COMMIT === '1';
const SMOKE = process.env.BLOG_BOT_SMOKE === '1';
const MODE = process.env.BLOG_BOT_CONTENT_MODE || 'ingest';
const PUSH_MODE = process.env.BLOG_BOT_MODE || 'push';

function log(message) {
  console.log(`[blog-bot] ${message}`);
}

function fail(message) {
  console.error(`[blog-bot] FAIL: ${message}`);
  process.exit(1);
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw err;
  }
}

function writeJson(file, value) {
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
}

function git(args) {
  execFileSync('git', args, { cwd: REPO, stdio: 'inherit' });
}

function hasStagedChanges() {
  try {
    execFileSync('git', ['diff', '--cached', '--quiet'], { cwd: REPO });
    return false;
  } catch (err) {
    return true;
  }
}

// ── Queue mode ─────────────────────────────────────────────────────────────

function parseMarkdownBody(body) {
  const lines = body.split('\n');
  const blocks = [];
  let para = [];
  let list = [];
  const flushPara = () => {
    if (para.length) {
      blocks.push({ type: 'p', text: para.join(' ').replace(/\s+/g, ' ').trim() });
      para = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      blocks.push({ type: 'ul', items: list.slice() });
      list = [];
    }
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushPara();
      flushList();
      continue;
    }
    if (line.startsWith('## ')) {
      flushPara();
      flushList();
      blocks.push({ type: 'h2', text: line.slice(3).trim() });
      continue;
    }
    if (line.startsWith('- ')) {
      flushPara();
      list.push(line.slice(2).trim());
      continue;
    }
    flushList();
    para.push(line);
  }
  flushPara();
  flushList();
  return blocks;
}

function parsePost(chunk, file) {
  const idx = chunk.indexOf('===BODY===');
  if (idx === -1) fail(`post in ${file} has no ===BODY=== section`);
  const header = chunk.slice(0, idx);
  const body = chunk.slice(idx + '===BODY==='.length);
  const fields = {};
  header.split('\n').forEach((line) => {
    const m = line.match(/^([a-z]+):\s*(.*)$/);
    if (m) fields[m[1]] = m[2].trim();
  });
  ['slug', 'title', 'description', 'category'].forEach((key) => {
    if (!fields[key]) fail(`post in ${file} missing header field "${key}"`);
  });
  return {
    slug: fields.slug,
    title: fields.title,
    description: fields.description,
    category: fields.category,
    tags: (fields.tags || '')
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean),
    date: today(),
    readingTime: '',
    type: 'article',
    content: [],
    _body: body,
  };
}

function runQueue(existing) {
  if (!fs.existsSync(POSTS_DIR)) fail(`posts dir missing: ${POSTS_DIR}`);
  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((file) => file.endsWith('.txt'))
    .sort();

  const published = new Set(existing.en.map((post) => post.slug));
  const queued = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
    const chunks = raw
      .split('===BLOG-END===')
      .map((chunk) => chunk.trim())
      .filter(Boolean);
    for (const chunk of chunks) {
      const post = parsePost(chunk, file);
      if (!published.has(post.slug)) queued.push(post);
    }
  }

  log(`${published.size} published, ${queued.length} queued in blog-posts.`);
  if (!queued.length) return [];

  const picks = queued.slice(0, COUNT);
  for (const post of picks) {
    post.content = parseMarkdownBody(post._body);
    delete post._body;
    post.readingTime = readingTime(post.content);
    const errs = validatePost(post);
    if (errs.length) fail(`queue post "${post.title}": ${errs.join('; ')}`);
  }
  return picks;
}

// ── Persistence ────────────────────────────────────────────────────────────

function mergePosts(existing, additions) {
  const seen = new Set(existing.map((post) => post.slug));
  const fresh = additions.filter((post) => !seen.has(post.slug));
  return [...fresh, ...existing];
}

function mergeEvents(existing, additions) {
  const bySlug = new Map();
  for (const event of [...existing, ...additions]) {
    const errs = validateEvent(event);
    if (errs.length) {
      log(`  skipping invalid event "${event.slug || '?'}": ${errs.join('; ')}`);
      continue;
    }
    bySlug.set(event.slug, event);
  }
  return prunePastEvents(Array.from(bySlug.values()));
}

async function main() {
  if (SMOKE) {
    await require('./smoke').runSmokeTest(log);
    return;
  }

  if (process.env.BLOG_BOT_ENABLED === '0') {
    log('Disabled via BLOG_BOT_ENABLED=0 — nothing to do.');
    return;
  }

  const existing = {
    en: readJson(DATA_FILES.en, []),
    zh: readJson(DATA_FILES.zh, []),
    'zh-cn': readJson(DATA_FILES['zh-cn'], []),
  };
  const registry = readJson(SEEN_FILE, { urls: [], fingerprints: [] });
  const existingEvents = readJson(EVENTS_FILE, []);

  let additions = { en: [], zh: [], 'zh-cn': [], events: [] };
  let nextRegistry = registry;

  if (MODE === 'queue') {
    additions.en = runQueue(existing);
    log(`Queue: ${additions.en.length} post(s) selected.`);
  } else {
    const result = await runIngest({
      sources,
      registry,
      existing,
      count: COUNT,
      dryRun: DRY_RUN,
      log,
      scriptDir: __dirname,
    });
    additions = {
      en: result.en,
      zh: result.zh,
      'zh-cn': result['zh-cn'],
      events: result.events,
    };
    nextRegistry = result.registry;
  }

  const total =
    additions.en.length + additions.zh.length + additions['zh-cn'].length;

  if (DRY_RUN) {
    log(`DRY RUN — ${total} post(s) and ${additions.events.length} event(s) ready; nothing written.`);
    return;
  }

  if (!total && !additions.events.length) {
    log('Nothing new to publish.');
    return;
  }

  writeJson(DATA_FILES.en, mergePosts(existing.en, additions.en));
  writeJson(DATA_FILES.zh, mergePosts(existing.zh, additions.zh));
  writeJson(
    DATA_FILES['zh-cn'],
    mergePosts(existing['zh-cn'], additions['zh-cn'])
  );
  writeJson(EVENTS_FILE, mergeEvents(existingEvents, additions.events));
  writeJson(SEEN_FILE, nextRegistry);

  log(
    `Wrote ${additions.en.length} EN, ${additions.zh.length} zh, ${additions['zh-cn'].length} zh-cn post(s) and ${additions.events.length} event(s).`
  );

  if (NO_COMMIT) {
    log('BLOG_BOT_NO_COMMIT=1 — leaving changes for the caller.');
    return;
  }

  git(['config', 'user.name', 'we2Tech Blog Bot']);
  git(['config', 'user.email', 'blog-bot@we2tech.pro']);
  git([
    'add',
    'src/data/blog-data.json',
    'src/data/blog-data-zh.json',
    'src/data/blog-data-zh-cn.json',
    'src/data/events.json',
    'scripts/blog-bot/seen.json',
  ]);

  if (!hasStagedChanges()) {
    log('No file changes to commit.');
    return;
  }

  const titles = additions.en.map((post) => `"${post.title}"`).join(', ');
  git(['commit', '-m', `blog-bot: publish ${titles || 'events update'}`]);

  if (PUSH_MODE === 'pr') {
    const branch = `blog-bot/${(additions.en[0] || { slug: 'update' }).slug}`;
    git(['checkout', '-b', branch]);
    git(['push', '-u', 'origin', branch]);
    execFileSync(
      'gh',
      [
        'pr',
        'create',
        '--title',
        'Publish blog post(s)',
        '--body',
        'Auto-generated from the content pipeline. Review then merge.',
        '--base',
        'master',
      ],
      { cwd: REPO, stdio: 'inherit' }
    );
    log('Opened PR — review then merge to publish.');
    return;
  }

  git(['push', 'origin', 'master']);
  log('Pushed to master — Vercel will rebuild and deploy.');
}

main().catch((err) => {
  console.error(err && err.stack ? err.stack : err);
  process.exit(1);
});
