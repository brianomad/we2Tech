import { parseFeed } from './rss';
import { realProjects } from '../../data/real-projects';

const UA = 'we2TechConsole/1.0 (+https://we2tech.pro)';

function siteUrl() {
  return (process.env.PUBLIC_SITE_URL || 'https://we2tech.pro').replace(/\/$/, '');
}

function googleNews(query, hl, gl, ceid) {
  return `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
}

const OWN_SERVICES = [
  {
    slug: 'web-app-development',
    title: 'Web App Development',
    summary: 'Custom web applications, portals and dashboards for Hong Kong businesses.',
  },
  {
    slug: 'mobile-app-development',
    title: 'Mobile App Development',
    summary: 'iOS and Android apps built with React Native and Expo.',
  },
  {
    slug: 'ui-ux-design',
    title: 'UI/UX Design',
    summary: 'Practical interface and user experience design for web and mobile products.',
  },
  {
    slug: 'server-deployment',
    title: 'Server Deployment',
    summary: 'Reliable cloud deployment, server setup and ongoing operations.',
  },
  {
    slug: 'maintenance-support',
    title: 'Maintenance & Support',
    summary: 'Ongoing maintenance, monitoring and improvements for live products.',
  },
  {
    slug: 'it-consulting',
    title: 'IT Consulting',
    summary: 'Technology planning and software delivery advice for Hong Kong teams.',
  },
  {
    slug: 'it-outsourcing',
    title: 'IT Outsourcing',
    summary: 'Dedicated development capacity for teams that need reliable delivery.',
  },
];

export const SOURCES = [
  {
    id: 'techcrunch',
    name: 'TechCrunch',
    type: 'rss',
    url: 'https://techcrunch.com/feed/',
    category: 'Industry news',
    limit: 6,
    enabled: true,
  },
  {
    id: 'the-verge',
    name: 'The Verge',
    type: 'rss',
    url: 'https://www.theverge.com/rss/index.xml',
    category: 'Industry news',
    limit: 6,
    enabled: true,
  },
  {
    id: 'hacker-news',
    name: 'Hacker News',
    type: 'rss',
    url: 'https://hnrss.org/frontpage',
    category: 'Developer community',
    limit: 6,
    enabled: true,
  },
  {
    id: 'product-hunt',
    name: 'Product Hunt',
    type: 'rss',
    url: 'https://www.producthunt.com/feed',
    category: 'Products',
    limit: 6,
    enabled: true,
  },
  {
    id: 'github-trending',
    name: 'GitHub Trending',
    type: 'github',
    url: 'https://github.com/trending',
    category: 'Open source',
    limit: 6,
    enabled: true,
  },
  {
    id: 'meta-developers',
    name: 'Meta Developers Blog',
    type: 'rss',
    url: 'https://developers.facebook.com/blog/feed/',
    category: 'Platform updates',
    limit: 5,
    enabled: true,
  },
  {
    id: 'linkedin-engineering',
    name: 'LinkedIn Engineering Blog',
    type: 'linkedin-blog',
    url: 'https://www.linkedin.com/blog/engineering',
    category: 'Engineering',
    limit: 6,
    enabled: true,
  },
  {
    id: 'we2tech',
    name: 'we2tech.pro (own site)',
    type: 'own',
    url: 'https://we2tech.pro',
    category: 'Own content',
    limit: 24,
    enabled: true,
  },
  {
    id: 'google-news-hk-tech',
    name: 'Google News — 香港科技',
    type: 'rss',
    url: googleNews('香港科技', 'zh-HK', 'HK', 'HK:zh-Hant'),
    category: 'Google News',
    limit: 5,
    enabled: true,
  },
  {
    id: 'google-news-ai-apps',
    name: 'Google News — AI 應用程式開發',
    type: 'rss',
    url: googleNews('AI 應用程式開發', 'zh-HK', 'HK', 'HK:zh-Hant'),
    category: 'Google News',
    limit: 5,
    enabled: true,
  },
  {
    id: 'google-news-mobile-apps',
    name: 'Google News — 流動應用程式',
    type: 'rss',
    url: googleNews('流動應用程式', 'zh-HK', 'HK', 'HK:zh-Hant'),
    category: 'Google News',
    limit: 5,
    enabled: true,
  },
  {
    id: 'google-news-iot',
    name: 'Google News — 物聯網',
    type: 'rss',
    url: googleNews('物聯網', 'zh-HK', 'HK', 'HK:zh-Hant'),
    category: 'Google News',
    limit: 5,
    enabled: true,
  },
];

export function publicSources() {
  return SOURCES.map((source) => ({
    id: source.id,
    name: source.name,
    type: source.type,
    url: source.url,
    category: source.category,
    limit: source.limit,
    enabled: source.enabled !== false,
  }));
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      ...options,
      signal: controller.signal,
      headers: {
        'user-agent': UA,
        accept: 'application/rss+xml, application/atom+xml, application/xml, application/json, text/html;q=0.9, */*;q=0.8',
        ...(options.headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRssSource(source) {
  const res = await fetchWithTimeout(source.url, {}, 15000);
  const xml = await res.text();
  return parseFeed(xml)
    .slice(0, source.limit || 8)
    .map((item) => ({
      ...item,
      summary: (item.summary || '').slice(0, 600),
    }));
}

async function fetchGithubTrending(source) {
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(
    `created:>${since}`
  )}&sort=stars&order=desc&per_page=${source.limit || 6}`;
  const res = await fetchWithTimeout(
    url,
    {
      headers: {
        accept: 'application/vnd.github+json',
        'x-github-api-version': '2022-11-28',
      },
    },
    15000
  );
  const data = await res.json();
  const repos = Array.isArray(data && data.items) ? data.items : [];
  return repos.map((repo) => ({
    title: repo.full_name,
    url: repo.html_url,
    summary: [
      repo.description || 'New open-source repository with recent star growth.',
      `${repo.stargazers_count || 0} stars`,
      repo.language ? repo.language : null,
    ]
      .filter(Boolean)
      .join(' · '),
    imageUrl: null,
    publishedAt: repo.created_at || null,
  }));
}

const LINKEDIN_TOPIC_SLUGS = new Set([
  'data-streaming-processing',
  'ab-testing-experimentation',
  'artificial-intelligence',
  'natural-language-processing',
  'messaging-notifications',
  'member-customer-experience',
  'platform-platformization',
  'additional-innovations',
  'developer-experience-productivity',
  'culture',
  'code',
  'cloud-computing',
  'automation',
  'analytics',
  'architecture',
  'accessibility',
  'data',
  'data-management',
  'data-modeling',
  'data-science',
  'distributed-systems',
  'economic-graph',
  'engineering',
  'infrastructure',
  'machine-learning',
  'mobile',
  'open-source',
  'performance',
  'product',
  'security',
  'software-engineering',
  'tools',
  'ux',
  'web',
]);

function decodeBasic(value) {
  return String(value || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchLinkedInBlog(source) {
  const res = await fetchWithTimeout(
    source.url,
    { headers: { accept: 'text/html,application/xhtml+xml' } },
    15000
  );
  const html = await res.text();
  const seen = new Set();
  const items = [];
  const re = /href=["'](https:\/\/www\.linkedin\.com\/blog\/engineering\/([^"'#?]+))["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match = re.exec(html);
  while (match && items.length < (source.limit || 6)) {
    const url = match[1];
    const slug = match[2];
    const title = decodeBasic(match[3].replace(/<[^>]+>/g, ' '));
    match = re.exec(html);
    if (!slug || seen.has(slug)) continue;
    if (LINKEDIN_TOPIC_SLUGS.has(slug) || slug.length < 18) continue;
    if (!title || title.length < 8) continue;
    seen.add(slug);
    items.push({
      title,
      url,
      summary: 'LinkedIn Engineering Blog article',
      imageUrl: null,
      publishedAt: null,
    });
  }
  return items;
}

async function fetchOwnSite(source) {
  const site = siteUrl();
  const items = [];

  try {
    const res = await fetchWithTimeout(`${site}/feed.xml`, {}, 12000);
    const xml = await res.text();
    parseFeed(xml)
      .slice(0, 6)
      .forEach((item) => {
        items.push({
          ...item,
          summary: (item.summary || '').slice(0, 500),
          sourceLabel: 'we2Tech Blog',
        });
      });
  } catch (err) {
    // Own site feed can be unavailable while developing offline; static items still work.
  }

  realProjects.forEach((project) => {
    const title = project.title && (project.title.en || project.title.zh);
    const summary = project.summary && (project.summary.en || project.summary.zh);
    if (!title) return;
    items.push({
      title,
      url: `${site}/cases/projects/${project.slug}`,
      summary: summary || '',
      imageUrl: project.image ? `${site}${project.image}` : null,
      publishedAt: null,
    });
  });

  OWN_SERVICES.forEach((service) => {
    items.push({
      title: service.title,
      url: `${site}/services/${service.slug}`,
      summary: service.summary,
      imageUrl: null,
      publishedAt: null,
    });
  });

  items.push({
    title: 'Real Projects & Case Studies — 206 projects',
    url: `${site}/cases`,
    summary:
      'Explore 206 real web, mobile and software projects delivered by we2Tech across Hong Kong and beyond.',
    imageUrl: `${site}/images/home-hero.jpg`,
    publishedAt: null,
  });

  items.push({
    title: 'About we2Tech — A technology team you can talk to',
    url: `${site}/about`,
    summary:
      'we2Tech is a Hong Kong-based development team. Small senior teams, short feedback loops and clear written decisions; you talk to the people building the product.',
    imageUrl: null,
    publishedAt: null,
  });

  items.push({
    title: 'Meet the team — The people who design, build and support your product',
    url: `${site}/team`,
    summary: 'The people who design, build and support your product.',
    imageUrl: null,
    publishedAt: null,
  });

  items.push({
    title: 'FAQ — Frequently asked questions about working with we2Tech',
    url: `${site}/faq`,
    summary:
      'Answers to common questions about scope, cost, timelines, technologies and support for we2Tech app and web development services in Hong Kong.',
    imageUrl: null,
    publishedAt: null,
  });

  const seen = new Set();
  return items
    .filter((item) => {
      if (!item.title || !item.url || seen.has(item.url)) return false;
      seen.add(item.url);
      return true;
    })
    .slice(0, source.limit || 14);
}

export async function fetchSourceItems(source) {
  if (!source) throw new Error('Unknown source');
  if (source.type === 'github') return fetchGithubTrending(source);
  if (source.type === 'linkedin-blog') return fetchLinkedInBlog(source);
  if (source.type === 'own') return fetchOwnSite(source);
  return fetchRssSource(source);
}
