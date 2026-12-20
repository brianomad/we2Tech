const blogByLocale = {
  en: require('./src/data/blog-data.json'),
  zh: require('./src/data/blog-data-zh.json'),
  'zh-cn': require('./src/data/blog-data-zh-cn.json'),
};
const events = require('./src/data/events.json');
const indexableCases = require('./src/data/indexable-cases.json');
const teamMembers = require('./src/data/team.json');

const eventsEmpty = !Array.isArray(events) || events.length === 0;
const indexableCaseSlugs = new Set(indexableCases.slugs || []);

function splitLocale(path) {
  if (path === '/zh-cn') return ['zh-cn', '/'];
  if (path === '/zh') return ['zh', '/'];
  if (path.startsWith('/zh-cn/')) return ['zh-cn', path.slice(6)];
  if (path.startsWith('/zh/')) return ['zh', path.slice(3)];
  return ['en', path];
}

module.exports = {
  siteUrl: 'https://we2tech.pro',
  generateRobotsTxt: true,
  changefreq: 'monthly',
  priority: 0.6,
  transform: async (config, path) => {
    const [locale, rest] = splitLocale(path);

    // An empty events page is thin content; keep it out of the sitemap until
    // there is something to index.
    if (eventsEmpty && rest === '/events') return null;

    // The team page is noindex until named profiles are approved.
    if (!teamMembers.length && rest === '/team') return null;

    // Local-only admin console (returns 404 in production).
    if (rest === '/console' || rest.startsWith('/console/')) return null;

    let changefreq = 'monthly';
    let priority = 0.6;
    let lastmod;

    if (rest === '/') {
      changefreq = 'daily';
      priority = 1.0;
    } else if (['/cases', '/blog', '/contact', '/faq', '/events'].includes(rest)) {
      changefreq = 'weekly';
      priority = 0.8;
    } else if (rest.startsWith('/services/')) {
      changefreq = 'monthly';
      priority = 0.9;
    } else if (rest.startsWith('/blog/')) {
      changefreq = 'monthly';
      priority = 0.7;
      const post = (blogByLocale[locale] || []).find(
        (item) => `/blog/${item.slug}` === rest
      );
      if (post) lastmod = post.updated || post.date;
    } else if (rest.startsWith('/cases/projects/')) {
      changefreq = 'monthly';
      priority = 0.7;
    } else if (rest.startsWith('/cases/')) {
      const slug = rest.slice('/cases/'.length);
      if (!indexableCaseSlugs.has(slug)) return null;
      changefreq = 'monthly';
      priority = 0.6;
    }

    return { loc: path, changefreq, priority, lastmod };
  },
};
