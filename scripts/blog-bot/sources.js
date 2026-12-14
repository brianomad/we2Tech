'use strict';

/**
 * Curated source list for the content bot.
 *
 * Prefer RSS/Atom and JSON APIs over HTML scraping: feeds are stable, permitted
 * and provide title/link/date for free. Add a source by dropping an entry in
 * here; `kind: 'news'` items are rewritten into blog posts, `kind: 'event'`
 * items become entries on /events.
 *
 * Every source can be disabled with `enabled: false` without deleting it.
 */

const GOOGLE_NEWS_HK = (query) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(
    query
  )}&hl=en-HK&gl=HK&ceid=HK:en`;

module.exports = [
  // ── Industry news ────────────────────────────────────────────────────────
  {
    id: 'techcrunch',
    priority: 1,
    name: 'TechCrunch',
    type: 'rss',
    kind: 'news',
    url: 'https://techcrunch.com/feed/',
    category: 'Industry',
    tags: ['tech news', 'startups'],
    enabled: true,
  },
  {
    id: 'the-verge',
    priority: 1,
    name: 'The Verge',
    type: 'rss',
    kind: 'news',
    url: 'https://www.theverge.com/rss/index.xml',
    category: 'Industry',
    tags: ['tech news', 'products'],
    enabled: true,
  },
  {
    id: 'ars-technica',
    priority: 1,
    name: 'Ars Technica',
    type: 'rss',
    kind: 'news',
    url: 'https://feeds.arstechnica.com/arstechnica/index',
    category: 'Industry',
    tags: ['tech news', 'analysis'],
    enabled: true,
  },
  {
    id: 'infoq',
    priority: 3,
    name: 'InfoQ',
    type: 'rss',
    kind: 'news',
    url: 'https://feed.infoq.com/',
    category: 'Engineering',
    tags: ['software engineering', 'architecture'],
    enabled: true,
  },
  {
    id: 'smashing',
    priority: 3,
    name: 'Smashing Magazine',
    type: 'rss',
    kind: 'news',
    url: 'https://www.smashingmagazine.com/feed/',
    category: 'Design',
    tags: ['web design', 'frontend'],
    enabled: true,
  },
  {
    id: 'webdev',
    priority: 3,
    name: 'web.dev',
    type: 'rss',
    kind: 'news',
    url: 'https://web.dev/feed.xml',
    category: 'Engineering',
    tags: ['web development', 'performance'],
    enabled: true,
  },
  {
    id: 'nextjs-blog',
    priority: 3,
    name: 'Next.js',
    type: 'rss',
    kind: 'news',
    url: 'https://nextjs.org/feed.xml',
    category: 'Engineering',
    tags: ['nextjs', 'react'],
    enabled: true,
  },
  {
    id: 'aws-blog',
    priority: 3,
    name: 'AWS',
    type: 'rss',
    kind: 'news',
    url: 'https://aws.amazon.com/blogs/aws/feed/',
    category: 'Cloud',
    tags: ['cloud', 'aws'],
    enabled: true,
  },
  {
    id: 'techinasia',
    name: 'Tech in Asia',
    type: 'rss',
    kind: 'news',
    url: 'https://www.techinasia.com/feed',
    category: 'Industry',
    tags: ['asia', 'startups'],
    // Feed returns 403 to automated clients. Re-enable if they whitelist feeds.
    enabled: false,
  },
  {
    id: 'rest-of-world',
    priority: 1,
    name: 'Rest of World',
    type: 'rss',
    kind: 'news',
    url: 'https://restofworld.org/feed/latest/',
    category: 'Industry',
    tags: ['global technology', 'emerging markets'],
    enabled: true,
  },
  {
    id: 'google-news-hk-tech',
    name: 'Google News',
    type: 'rss',
    kind: 'news',
    url: GOOGLE_NEWS_HK('Hong Kong technology business'),
    category: 'Hong Kong',
    tags: ['hong kong', 'technology'],
    // news.google.com disallows automated access via robots.txt.
    enabled: false,
  },

  // ── Hong Kong events ─────────────────────────────────────────────────────
  // Most HK event sites do not publish RSS. Curate upcoming events into
  // scripts/blog-bot/events-source.json (see README) and they are picked up
  // here. Structured data only — event facts must never be model-generated.
  {
    id: 'hk-events-file',
    name: 'Curated events',
    type: 'static',
    kind: 'event',
    file: 'events-source.json',
    enabled: true,
  },
];
