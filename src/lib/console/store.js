import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), '.console-data');
const DATA_FILE = path.join(DATA_DIR, 'social.json');

const PLATFORMS = ['instagram', 'threads', 'linkedin'];

const EMPTY = {
  connections: {},
  history: [],
};

export function isConsoleAllowed(req) {
  // Hard guard: never exposed by a production deployment.
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.CONSOLE_ALLOW_PRODUCTION !== 'true'
  ) {
    return false;
  }
  if (process.env.CONSOLE_ENABLED === 'false') return false;
  if (process.env.CONSOLE_ENABLED === 'true') return true;
  const host = String((req && req.headers && req.headers.host) || '')
    .split(':')[0]
    .toLowerCase();
  const allowedHosts = String(process.env.CONSOLE_ALLOWED_HOSTS || '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    allowedHosts.includes(host)
  );
}

function readStore() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    return {
      connections: data && typeof data.connections === 'object' ? data.connections : {},
      history: Array.isArray(data && data.history) ? data.history : [],
    };
  } catch (err) {
    return { connections: {}, history: [] };
  }
}

function writeStore(data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`, { mode: 0o600 });
  try {
    fs.chmodSync(DATA_FILE, 0o600);
  } catch (err) {
    // best effort
  }
}

function envConnection(platform) {
  if (platform === 'instagram') {
    const token = process.env.META_IG_ACCESS_TOKEN || '';
    const accountId = process.env.META_IG_USER_ID || '';
    if (token || accountId) {
      return {
        accountId,
        accessToken: token,
        expiresAt: process.env.META_IG_TOKEN_EXPIRES_AT || null,
        source: 'env',
      };
    }
  }
  if (platform === 'threads') {
    const token = process.env.THREADS_ACCESS_TOKEN || '';
    const accountId = process.env.THREADS_USER_ID || '';
    if (token || accountId) {
      return {
        accountId,
        accessToken: token,
        expiresAt: process.env.THREADS_TOKEN_EXPIRES_AT || null,
        source: 'env',
      };
    }
  }
  if (platform === 'linkedin') {
    const token = process.env.LINKEDIN_ACCESS_TOKEN || '';
    const accountId = process.env.LINKEDIN_AUTHOR_URN || '';
    if (token || accountId) {
      return {
        accountId,
        accessToken: token,
        refreshToken: process.env.LINKEDIN_REFRESH_TOKEN || '',
        expiresAt: process.env.LINKEDIN_TOKEN_EXPIRES_AT || null,
        source: 'env',
      };
    }
  }
  return null;
}

export function getConnection(platform) {
  const store = readStore();
  const local = store.connections[platform];
  if (local && (local.accessToken || local.accountId)) {
    return { ...local, source: 'local' };
  }
  const env = envConnection(platform);
  return env ? { ...env } : null;
}

export function daysRemaining(expiresAt) {
  if (!expiresAt) return null;
  const time = Date.parse(expiresAt);
  if (Number.isNaN(time)) return null;
  return Math.ceil((time - Date.now()) / 86400000);
}

export function publicConnection(platform) {
  const conn = getConnection(platform);
  if (!conn) {
    return {
      platform,
      connected: false,
      accountId: null,
      expiresAt: null,
      daysRemaining: null,
      source: null,
      lastRefreshedAt: null,
      refreshTokenConfigured: false,
    };
  }
  return {
    platform,
    connected: Boolean(conn.accountId && conn.accessToken),
    accountId: conn.accountId || null,
    expiresAt: conn.expiresAt || null,
    daysRemaining: daysRemaining(conn.expiresAt),
    source: conn.source || 'local',
    lastRefreshedAt: conn.lastRefreshedAt || null,
    refreshTokenConfigured: Boolean(conn.refreshToken),
  };
}

export function saveConnection(platform, payload = {}) {
  if (!PLATFORMS.includes(platform)) throw new Error('Unsupported platform');
  const store = readStore();
  const current = store.connections[platform] || {};
  const next = { ...current };
  if (payload.accountId !== undefined) next.accountId = String(payload.accountId || '').trim();
  if (payload.accessToken) next.accessToken = String(payload.accessToken).trim();
  if (payload.refreshToken) next.refreshToken = String(payload.refreshToken).trim();
  if (payload.expiresAt !== undefined) next.expiresAt = payload.expiresAt ? String(payload.expiresAt) : null;
  next.lastRefreshedAt = new Date().toISOString();
  store.connections[platform] = next;
  writeStore(store);
  return publicConnection(platform);
}

export function clearConnection(platform) {
  if (!PLATFORMS.includes(platform)) throw new Error('Unsupported platform');
  const store = readStore();
  delete store.connections[platform];
  writeStore(store);
  return publicConnection(platform);
}

export function updateConnection(platform, patch = {}) {
  if (!PLATFORMS.includes(platform)) throw new Error('Unsupported platform');
  const store = readStore();
  const current = store.connections[platform] || {};
  store.connections[platform] = { ...current, ...patch, lastRefreshedAt: new Date().toISOString() };
  writeStore(store);
  return publicConnection(platform);
}

export function updateHistory(mutator) {
  const store = readStore();
  let changed = false;
  store.history = (store.history || []).map((entry) => {
    const next = mutator(entry);
    if (next && next !== entry) changed = true;
    return next || entry;
  });
  if (changed) writeStore(store);
  return store.history;
}

export function addHistory(entry) {
  const store = readStore();
  const item = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    ...entry,
  };
  store.history = [item, ...store.history].slice(0, 100);
  writeStore(store);
  return item;
}

export function getHistory() {
  return readStore().history.slice(0, 50);
}

export function getMediaOptions() {
  const media = [];
  const add = (label, url) => {
    if (!media.some((item) => item.url === url)) media.push({ label, url });
  };
  const siteUrl = (process.env.PUBLIC_SITE_URL || 'https://we2tech.pro').replace(/\/$/, '');
  try {
    const realDir = path.join(process.cwd(), 'public', 'images', 'real-projects');
    fs.readdirSync(realDir)
      .filter((file) => file.endsWith('.webp'))
      .slice(0, 12)
      .forEach((file) => add(file.replace(/\.webp$/, ''), `${siteUrl}/images/real-projects/${file}`));
  } catch (err) {
    // ignore
  }
  try {
    const caseDir = path.join(process.cwd(), 'public', 'images', 'cases');
    fs.readdirSync(caseDir)
      .filter((file) => /^case-\d+\.jpg$/.test(file))
      .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]))
      .slice(0, 12)
      .forEach((file) => add(file.replace(/\.jpg$/, ''), `${siteUrl}/images/cases/${file}`));
  } catch (err) {
    // ignore
  }
  return media;
}

export function getConsoleStatus() {
  const consoleBase = (process.env.CONSOLE_BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
  return {
    localOnly: true,
    siteUrl: (process.env.PUBLIC_SITE_URL || 'https://we2tech.pro').replace(/\/$/, ''),
    platforms: PLATFORMS,
    connections: {
      instagram: publicConnection('instagram'),
      threads: publicConnection('threads'),
      linkedin: publicConnection('linkedin'),
    },
    linkedinOAuth: {
      configured: Boolean(process.env.LINKEDIN_CLIENT_ID && process.env.LINKEDIN_CLIENT_SECRET),
      redirectUri:
        process.env.LINKEDIN_REDIRECT_URI || `${consoleBase}/api/console/linkedin/callback`,
      scopes: process.env.LINKEDIN_SCOPES || 'w_member_social openid profile email',
    },
    history: getHistory(),
    media: getMediaOptions(),
  };
}

export { PLATFORMS };
