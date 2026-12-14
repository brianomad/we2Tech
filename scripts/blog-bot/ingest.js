'use strict';

const { fetchText, allowedByRobots } = require('./lib/http');
const { parseFeed } = require('./lib/rss');
const { createDedupe, canonicalUrl } = require('./lib/dedupe');
const { validatePost, isBanned } = require('./lib/validate');
const { readingTime } = require('./lib/blocks');
const { composePost } = require('./compose');
const { translatePost } = require('./translate');
const { loadStaticEvents } = require('./events');

const NEWS_MAX_AGE_DAYS = Number(process.env.BLOG_BOT_MAX_AGE_DAYS || 10);
const PER_SOURCE_LIMIT = 6;
const LOCALES = ['zh', 'zh-cn'];

function today() {
  return new Date().toISOString().slice(0, 10);
}

function isFresh(item) {
  if (!item.publishedAt) return true;
  const age = Date.now() - Date.parse(item.publishedAt);
  return age <= NEWS_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
}

async function fetchNewsSource(source, log) {
  if (source.type !== 'rss') return [];
  if (!(await allowedByRobots(source.url))) {
    log(`  ${source.id}: blocked by robots.txt — skipped`);
    return [];
  }
  const xml = await fetchText(source.url, { timeout: 15000 });
  return parseFeed(xml).slice(0, PER_SOURCE_LIMIT);
}

function interleave(groups) {
  const out = [];
  let index = 0;
  let added = true;
  while (added) {
    added = false;
    for (const group of groups) {
      if (index < group.length) {
        out.push(group[index]);
        added = true;
      }
    }
    index += 1;
  }
  return out;
}

async function collectNews(sources, log) {
  const enabled = sources.filter(
    (source) => source.kind === 'news' && source.enabled !== false
  );
  const groups = [];

  for (const source of enabled) {
    try {
      const items = await fetchNewsSource(source, log);
      log(`  ${source.id}: ${items.length} item(s)`);
      groups.push(items.map((item) => ({ item, source })));
    } catch (err) {
      log(`  ${source.id}: FAILED — ${err.message}`);
    }
  }

  return interleave(groups);
}

// Editorial relevance. A Hong Kong software agency should not publish a story
// about a video game soundtrack just because it appeared in a tech feed.
const RELEVANT = [
  'ai',
  'artificial intelligence',
  'machine learning',
  'cloud',
  'saas',
  'software',
  'developer',
  'engineering',
  'api',
  'security',
  'privacy',
  'data',
  'database',
  'startup',
  'funding',
  'business',
  'product',
  'design',
  'platform',
  'web',
  'mobile',
  'app',
  'hong kong',
  'technology',
  'digital',
  'automation',
  'cyber',
  'chip',
  'hardware',
  'robotics',
  'ecommerce',
  'payment',
  'infrastructure',
  'open source',
  'javascript',
  'react',
  'nextjs',
  'browser',
  'performance',
];

const IRRELEVANT = [
  'album',
  'music',
  'movie',
  'film',
  'tv show',
  'celebrity',
  'football',
  'basketball',
  'sports',
  'gta',
  'playstation',
  'xbox',
  'nintendo',
  'gaming',
  'console',
  'recipe',
  'travel',
  'fashion',
  'export control',
  'indicted',
  'smuggling',
];

function scoreItem(item, source) {
  const text = `${item.title} ${item.summary}`.toLowerCase();
  let score = Number(source.priority) || 0;
  RELEVANT.forEach((word) => {
    if (text.includes(word)) score += 2;
  });
  IRRELEVANT.forEach((word) => {
    if (text.includes(word)) score -= 4;
  });
  if (item.publishedAt) {
    const ageDays = (Date.now() - Date.parse(item.publishedAt)) / 86400000;
    if (ageDays <= 1) score += 2;
    else if (ageDays <= 3) score += 1;
  }
  return score;
}

function pickCandidates(entries, registry, count, log) {
  const dedupe = createDedupe(registry);
  const ranked = entries
    .filter(({ item }) => isFresh(item))
    .filter(({ item }) => {
      if (isBanned(`${item.title} ${item.summary}`)) {
        log(`  skip (banned topic): ${item.title}`);
        return false;
      }
      return true;
    })
    .map((entry) => ({ ...entry, score: scoreItem(entry.item, entry.source) }))
    .filter(({ score }) => score >= 3)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return Date.parse(b.item.publishedAt || 0) - Date.parse(a.item.publishedAt || 0);
    });

  const picked = [];
  for (const entry of ranked) {
    if (picked.length >= count) break;
    const { item } = entry;
    const candidate = {
      title: item.title,
      url: canonicalUrl(item.url),
      publishedAt: item.publishedAt,
      summary: item.summary,
    };
    if (!dedupe.isNew(candidate)) continue;
    dedupe.accept(candidate);
    picked.push({ item: candidate, source: entry.source });
  }

  return { picked, dedupe };
}

function monthlySourcedCount(posts) {
  const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
  return posts.filter(
    (post) => post.source && Date.parse(post.date) >= cutoff
  ).length;
}

/**
 * Fetch sources, compose new posts and return per-locale additions.
 * Nothing is written here; index.js owns persistence.
 */
async function runIngest({ sources, registry, existing, count, dryRun, log, scriptDir }) {
  const cap = Number(process.env.BLOG_BOT_MONTHLY_CAP || 100);
  const spent = monthlySourcedCount(existing.en || []);
  const remaining = Math.max(0, cap - spent);
  const budget = Math.min(count, remaining);

  if (budget === 0) {
    log(`Monthly content cap reached (${cap}); skipping ingestion.`);
    return { en: [], zh: [], 'zh-cn': [], events: [], registry, published: 0 };
  }

  log('Collecting news sources…');
  const entries = await collectNews(sources, log);
  const { picked, dedupe } = pickCandidates(entries, registry, budget, log);

  log(`${picked.length} item(s) selected for composition.`);
  if (dryRun) {
    picked.forEach(({ item }) => log(`  would publish: ${item.title}`));
    return { en: [], zh: [], 'zh-cn': [], events: [], registry, published: 0 };
  }

  const result = { en: [], zh: [], 'zh-cn': [], events: [], registry, published: 0 };
  const date = today();

  for (const { item, source } of picked) {
    try {
      log(`Composing: ${item.title}`);
      const { post } = await composePost({ item, source, date });
      post.readingTime = readingTime(post.content);

      const errs = validatePost(post, { requireSource: true });
      if (errs.length) {
        log(`  rejected (${errs.join('; ')})`);
        continue;
      }

      result.en.push(post);
      result.published += 1;

      for (const locale of LOCALES) {
        try {
          const { post: translated } = await translatePost(post, locale);
          if (!translated) {
            log(`  ${locale}: structure changed, keeping English fallback`);
            continue;
          }
          const localeErrs = validatePost(translated, {
            requireSource: true,
            locale,
          });
          if (localeErrs.length) {
            log(`  ${locale}: rejected (${localeErrs.join('; ')})`);
            continue;
          }
          result[locale].push(translated);
        } catch (err) {
          log(`  ${locale}: translation failed — ${err.message}`);
        }
      }
    } catch (err) {
      log(`  compose failed — ${err.message}`);
    }
  }

  // Events are structured, not generated.
  log('Refreshing events…');
  for (const source of sources) {
    if (source.kind !== 'event' || source.enabled === false) continue;
    if (source.type === 'static') {
      const events = loadStaticEvents(source, scriptDir);
      result.events.push(...events);
      log(`  ${source.id}: ${events.length} event(s)`);
    }
  }

  result.registry = dedupe.snapshot();
  return result;
}

module.exports = {
  runIngest,
  collectNews,
  pickCandidates,
  monthlySourcedCount,
  today,
  LOCALES,
};
