'use strict';

/**
 * Small HTTP helpers for the content bot.
 *
 * Node 18+ ships a global fetch, so the bot runs with no runtime dependencies.
 * Everything here is defensive: timeouts, a descriptive user agent, and a
 * best-effort robots.txt check so we do not hammer sources that disallow us.
 */

const DEFAULT_UA =
  process.env.BLOG_BOT_UA || 'we2TechBot/1.0 (+https://we2tech.pro/bot)';

const robotsCache = new Map();

function timeoutSignal(ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, cancel: () => clearTimeout(timer) };
}

async function request(url, { timeout = 12000, headers = {}, method = 'GET' } = {}) {
  const { signal, cancel } = timeoutSignal(timeout);
  try {
    const res = await fetch(url, {
      method,
      signal,
      redirect: 'follow',
      headers: {
        'user-agent': DEFAULT_UA,
        accept: 'text/html,application/xhtml+xml,application/xml,application/json;q=0.9,*/*;q=0.8',
        ...headers,
      },
    });
    return res;
  } finally {
    cancel();
  }
}

async function fetchText(url, options = {}) {
  const res = await request(url, options);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
  }
  return res.text();
}

async function fetchJson(url, options = {}) {
  const res = await request(url, {
    ...options,
    headers: { accept: 'application/json', ...(options.headers || {}) },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText} for ${url}`);
  }
  return res.json();
}

/** Parse the subset of robots.txt we care about for a single user agent. */
function parseRobots(text, ua) {
  const token = ua.toLowerCase().split('/')[0].split(' ')[0];
  const groups = [];
  let current = null;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();

    if (key === 'user-agent') {
      if (!current || current.rules.length) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
    } else if ((key === 'disallow' || key === 'allow') && current) {
      current.rules.push({ type: key, path: value });
    }
  }

  const matching = groups.filter((g) =>
    g.agents.some((a) => a === '*' || token.includes(a) || a.includes(token))
  );
  return matching.flatMap((g) => g.rules);
}

async function robotsFor(url) {
  const origin = new URL(url).origin;
  if (robotsCache.has(origin)) return robotsCache.get(origin);

  let rules = [];
  try {
    const text = await fetchText(`${origin}/robots.txt`, { timeout: 6000 });
    rules = parseRobots(text, DEFAULT_UA);
  } catch (err) {
    // No robots.txt (or unreachable) means no declared restrictions.
    rules = [];
  }

  robotsCache.set(origin, rules);
  return rules;
}

function matchesRule(pathname, rule) {
  if (!rule || rule === '/') return rule === '/';
  const clean = rule.replace(/\*+$/, '');
  return pathname.startsWith(clean);
}

async function allowedByRobots(url) {
  if (process.env.BLOG_BOT_IGNORE_ROBOTS === '1') return true;
  try {
    const rules = await robotsFor(url);
    const { pathname } = new URL(url);
    const disallowed = rules.some(
      (r) => r.type === 'disallow' && matchesRule(pathname, r.path)
    );
    const allowed = rules.some(
      (r) => r.type === 'allow' && matchesRule(pathname, r.path)
    );
    return allowed || !disallowed;
  } catch (err) {
    return true;
  }
}

module.exports = {
  DEFAULT_UA,
  request,
  fetchText,
  fetchJson,
  allowedByRobots,
  parseRobots,
};
