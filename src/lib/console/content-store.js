import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), '.console-data');
const CONTENT_FILE = path.join(DATA_DIR, 'content.json');
export const MEDIA_DIR = path.join(DATA_DIR, 'media');

function emptyContent() {
  return {
    items: [],
    drafts: [],
    meta: {},
  };
}

function normalize(data) {
  const base = emptyContent();
  if (!data || typeof data !== 'object') return base;
  return {
    items: Array.isArray(data.items) ? data.items : [],
    drafts: Array.isArray(data.drafts) ? data.drafts : [],
    meta: data.meta && typeof data.meta === 'object' ? data.meta : {},
  };
}

export function readContent() {
  try {
    const raw = fs.readFileSync(CONTENT_FILE, 'utf8');
    return normalize(JSON.parse(raw));
  } catch (err) {
    return emptyContent();
  }
}

export function writeContent(data) {
  const next = normalize(data);
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  const tmp = `${CONTENT_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
  fs.renameSync(tmp, CONTENT_FILE);
  try {
    fs.chmodSync(CONTENT_FILE, 0o600);
  } catch (err) {
    // best effort
  }
  return next;
}

export function updateContent(mutator) {
  const current = readContent();
  const result = mutator(current);
  const next = result && result.items && result.drafts ? result : current;
  writeContent(next);
  return next;
}

export function patchContentMeta(patch = {}) {
  const current = readContent();
  current.meta = { ...(current.meta || {}), ...patch };
  writeContent(current);
  return current;
}

export function ensureMediaDir() {
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  return MEDIA_DIR;
}
