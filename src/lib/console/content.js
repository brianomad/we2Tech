import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import {
  addHistory,
  getConnection,
  getHistory,
  updateHistory,
} from './store';
import {
  MEDIA_DIR,
  ensureMediaDir,
  patchContentMeta,
  readContent,
  writeContent,
} from './content-store';
import {
  SOURCES,
  fetchSourceItems,
  publicSources,
} from './sources';
import { extractArticlePreview } from './rss';
import {
  publishInstagram,
  publishLinkedIn,
  publishThreads,
  verifyPublishedMedia,
} from './social';

const execFileAsync = promisify(execFile);
const PLATFORM_KEYS = ['instagram', 'threads', 'linkedin'];
const PLATFORM_LABELS = {
  instagram: 'Instagram',
  threads: 'Threads',
  linkedin: 'LinkedIn',
};
const VALID_LANGUAGES = ['en', 'zh-Hant', 'zh-CN'];
const UA = 'we2TechConsole/1.0 (+https://we2tech.pro)';
const MAX_CONTENT_ITEMS = 400;

function siteUrl() {
  return (process.env.PUBLIC_SITE_URL || 'https://we2tech.pro').replace(/\/$/, '');
}

function nowIso() {
  return new Date().toISOString();
}

function makeId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

function hashId(value) {
  return crypto.createHash('sha1').update(String(value)).digest('hex').slice(0, 12);
}

function cleanString(value, max = 4000) {
  return String(value === undefined || value === null ? '' : value).slice(0, max);
}

const DEFAULT_IMAGE_COPY = {
  kicker: 'TECH INSIGHT • 科技洞察',
  headline: 'we2Tech 科技洞察',
  serviceLine: '香港網站・App・系統開發',
  threadsPrompt: '你點睇呢個發展？',
  topicIcon: 'general',
  theme: 'insight',
  focalPoint: '',
  mockup: '',
  badges: [],
  question: '',
};

const IMAGE_THEMES = ['project', 'insight', 'tip'];
const THEME_KICKERS = {
  project: 'PROJECT INSIGHT • 項目洞察',
  insight: 'TECH INSIGHT • 科技洞察',
  tip: 'PRACTICAL TIP • 實用貼士',
};
const THEME_KICKERS_EN = {
  project: 'PROJECT INSIGHT',
  insight: 'TECH INSIGHT',
  tip: 'PRACTICAL TIP',
};
const MAX_HEADLINE_CHARS_ZH = 28;
const MAX_HEADLINE_CHARS_EN = 64;
const DEFAULT_FOCAL_POINTS = {
  instagram: '50% 50%',
  threads: '50% 34%',
  linkedin: '42% 50%',
};

function sanitizeFocalPoint(value) {
  const text = cleanOneLine(value, 40);
  if (!text) return '';
  if (/^\d{1,3}%\s+\d{1,3}%$/.test(text)) return text;
  if (/^(left|center|right|top|bottom)(\s+(left|center|right|top|bottom))?$/i.test(text)) {
    return text.toLowerCase();
  }
  return '';
}

function detectThemeFromSource(source) {
  const info = source || {};
  const url = String(info.url || '').toLowerCase();
  const text = `${info.title || ''} ${info.summary || ''} ${info.category || ''}`.toLowerCase();
  if (url.includes('/cases/projects/')) return 'project';
  if (url.includes('we2tech.pro') || info.itemId) {
    if (/\/services\/|\/it-consulting|\/it-outsourcing/.test(url)) return 'tip';
    if (/how to|guide|tips|checklist|教學|指南|貼士|步驟|攻略/.test(text)) return 'tip';
  }
  if (/how to|guide|tips|checklist|faq|教學|指南|貼士|步驟|攻略/.test(text)) return 'tip';
  if (/project|case study|案例|項目分享/.test(text)) return 'project';
  return 'insight';
}

function cleanOneLine(value, max = 200) {
  return cleanString(value, max).replace(/\s+/g, ' ').trim();
}

function visibleCharCount(value) {
  return Array.from(String(value || '')).filter(
    (ch) => !/[\s，。、！？：；,.!?:;·\-—…「」『』（）()"“”'‘’]/.test(ch)
  ).length;
}

function clampHeadline(value, maxVisible = 28) {
  const text = cleanOneLine(value, 160).replace(/^["'「『]+|["'」』]+$/g, '');
  let out = '';
  let count = 0;
  for (const ch of Array.from(text)) {
    const ignored = /[\s，。、！？：；,.!?:;·\-—…「」『』（）()"“”'‘’]/.test(ch);
    if (!ignored) {
      if (count >= maxVisible) break;
      count += 1;
    }
    out += ch;
  }
  return out.trim();
}

const BRAND_IMAGE_VERSION = 'unified-v6';

function sanitizeBadges(value) {
  const raw = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(/[|;\n]/)
      : [];
  return raw
    .map((item) => cleanOneLine(item, 32))
    .filter(Boolean)
    .slice(0, 3);
}

function effectiveMockup(value) {
  return String(value || '').trim().toLowerCase() === 'phone' ? 'phone' : '';
}

function getPlatformSourceImageUrl(draft, platform) {
  const value = draft && draft.platformSourceImages && draft.platformSourceImages[platform];
  if (value && validHttpUrl(value)) return String(value).trim();
  return (draft && draft.articleImageUrl) || '';
}

function imageInputKey(platform, sourceUrl, copy) {
  const payload = [
    BRAND_IMAGE_VERSION,
    platform,
    sourceUrl || '',
    copy.kicker || '',
    copy.headline || '',
    copy.topicIcon || 'general',
    copy.theme || 'insight',
    copy.focalPoint || '',
    effectiveMockup(copy.mockup),
    sanitizeBadges(copy.badges).join('|'),
    copy.question || '',
  ].join('|');
  return crypto.createHash('sha1').update(payload).digest('hex');
}

function effectiveImageCopy(draft) {
  const stored = (draft && draft.imageCopy) || {};
  const source = (draft && draft.source) || {};
  const theme = IMAGE_THEMES.includes(stored.theme)
    ? stored.theme
    : detectThemeFromSource(source);
  const fallbackHeadline =
    clampHeadline(source.title || '', MAX_HEADLINE_CHARS_ZH) || DEFAULT_IMAGE_COPY.headline;
  const kicker =
    cleanOneLine(stored.kicker, 60) || THEME_KICKERS[theme] || DEFAULT_IMAGE_COPY.kicker;
  const headline = clampHeadline(stored.headline, MAX_HEADLINE_CHARS_ZH) || fallbackHeadline;
  const serviceLine = cleanOneLine(stored.serviceLine, 36) || DEFAULT_IMAGE_COPY.serviceLine;
  const threadsPrompt =
    cleanOneLine(stored.threadsPrompt, 60) || DEFAULT_IMAGE_COPY.threadsPrompt;
  const question = cleanOneLine(stored.question, 60) || threadsPrompt;
  const topicIcon = TOPIC_ICONS.includes(stored.topicIcon)
    ? stored.topicIcon
    : detectTopicIcon(
        `${source.title || ''} ${source.summary || ''} ${source.category || ''} ${kicker} ${headline}`
      );
  return {
    kicker,
    headline,
    serviceLine,
    threadsPrompt,
    question,
    topicIcon,
    theme,
    focalPoint: sanitizeFocalPoint(stored.focalPoint || ''),
    mockup: effectiveMockup(stored.mockup),
    badges: sanitizeBadges(stored.badges),
  };
}

function effectiveEnglishImageCopy(draft) {
  const base = effectiveImageCopy(draft);
  const stored = (draft && draft.imageCopyEn) || {};
  const source = (draft && draft.source) || {};
  const fallbackHeadline =
    clampHeadline(source.title || '', MAX_HEADLINE_CHARS_EN) || 'we2Tech insights';
  const storedBadges = sanitizeBadges(stored.badges);
  return {
    ...base,
    kicker:
      cleanOneLine(stored.kicker, 60) ||
      THEME_KICKERS_EN[base.theme] ||
      THEME_KICKERS_EN.insight,
    headline: clampHeadline(stored.headline, MAX_HEADLINE_CHARS_EN) || fallbackHeadline,
    badges: storedBadges.length ? storedBadges : base.badges,
  };
}

// Per-platform override (for example a one-off Chinese Instagram headline while
// LinkedIn keeps its English copy). Empty fields fall back to the base copy.
function sanitizeImageCopyOverride(value) {
  if (!value || typeof value !== 'object') return {};
  const out = {};
  if (value.kicker !== undefined) out.kicker = cleanOneLine(value.kicker, 60);
  if (value.headline !== undefined) out.headline = cleanOneLine(value.headline, 140);
  if (value.badges !== undefined) out.badges = sanitizeBadges(value.badges);
  if (value.mockup !== undefined) out.mockup = effectiveMockup(value.mockup);
  if (value.question !== undefined) out.question = cleanOneLine(value.question, 60);
  if (value.theme !== undefined) {
    const theme = cleanOneLine(value.theme, 20).toLowerCase();
    if (IMAGE_THEMES.includes(theme)) out.theme = theme;
  }
  return out;
}

// Threads uses the Traditional Chinese image copy; Instagram and LinkedIn use
// the English copy by default. A draft may override any platform's copy.
function platformImageCopy(draft, platform) {
  const base = platform === 'threads' ? effectiveImageCopy(draft) : effectiveEnglishImageCopy(draft);
  const overrides = (draft && draft.imageCopyOverrides) || {};
  const override = sanitizeImageCopyOverride(overrides[platform]);
  return {
    ...base,
    ...(override.kicker !== undefined ? { kicker: override.kicker || base.kicker } : {}),
    ...(override.headline !== undefined
      ? { headline: override.headline || base.headline }
      : {}),
    ...(override.badges !== undefined ? { badges: override.badges } : {}),
    ...(override.mockup !== undefined ? { mockup: override.mockup } : {}),
    ...(override.question !== undefined
      ? { question: override.question || base.question }
      : {}),
    ...(override.theme !== undefined ? { theme: override.theme } : {}),
  };
}

function normalizeImageCopyFromAi(data, source, preferredTheme) {
  const raw = data || {};
  const sourceInfo = source || {};
  const aiTheme = cleanOneLine(raw.imageTheme || '', 20).toLowerCase();
  const theme = IMAGE_THEMES.includes(preferredTheme)
    ? preferredTheme
    : IMAGE_THEMES.includes(aiTheme)
    ? aiTheme
    : detectThemeFromSource(sourceInfo);
  const fallbackHeadline =
    clampHeadline(sourceInfo.title || '', MAX_HEADLINE_CHARS_ZH) || DEFAULT_IMAGE_COPY.headline;
  const kicker =
    cleanOneLine(raw.imageKicker || raw.kicker || '', 60) || THEME_KICKERS[theme];
  const headline =
    clampHeadline(raw.imageHeadline || raw.headline || '', MAX_HEADLINE_CHARS_ZH) || fallbackHeadline;
  const requestedIcon = cleanOneLine(raw.imageTopicIcon || raw.topicIcon || '', 20).toLowerCase();
  const englishKicker =
    cleanOneLine(raw.imageKickerEn || raw.imageKicker_en || raw.kickerEn || '', 60) ||
    THEME_KICKERS_EN[theme];
  const englishHeadline =
    clampHeadline(
      raw.imageHeadlineEn || raw.imageHeadline_en || raw.headlineEn || '',
      MAX_HEADLINE_CHARS_EN
    ) ||
    clampHeadline(sourceInfo.title || '', MAX_HEADLINE_CHARS_EN) ||
    'we2Tech insights';
  return {
    imageCopy: {
      kicker,
      headline,
      serviceLine:
        cleanOneLine(raw.imageServiceLine || raw.serviceLine || '', 36) ||
        DEFAULT_IMAGE_COPY.serviceLine,
      threadsPrompt:
        cleanOneLine(raw.threadsPrompt || raw.threads_prompt || '', 60) ||
        DEFAULT_IMAGE_COPY.threadsPrompt,
      question:
        cleanOneLine(raw.threadsQuestion || raw.question || '', 60) ||
        cleanOneLine(raw.threadsPrompt || raw.threads_prompt || '', 60) ||
        DEFAULT_IMAGE_COPY.threadsPrompt,
      topicIcon: TOPIC_ICONS.includes(requestedIcon)
        ? requestedIcon
        : detectTopicIcon(`${sourceInfo.title || ''} ${sourceInfo.summary || ''} ${kicker} ${headline}`),
      theme,
      focalPoint: '',
      mockup: '',
      badges: [],
    },
    imageCopyEn: {
      kicker: englishKicker,
      headline: englishHeadline,
      badges: [],
    },
  };
}

function canonicalUrl(raw) {
  try {
    const url = new URL(String(raw || '').trim());
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    url.hash = '';
    const remove = [];
    url.searchParams.forEach((_, key) => {
      if (/^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$)/i.test(key)) remove.push(key);
    });
    remove.forEach((key) => url.searchParams.delete(key));
    return url.toString();
  } catch (err) {
    return '';
  }
}

function titleKey(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
    .trim();
}

function validHttpUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (err) {
    return false;
  }
}

async function fetchTextWithTimeout(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': UA,
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchArticlePreview(url) {
  if (!validHttpUrl(url)) return null;
  try {
    const html = await fetchTextWithTimeout(url, 9000);
    return extractArticlePreview(html, url);
  } catch (err) {
    return null;
  }
}

const IMAGE_CANDIDATE_RULES = {
  minWidth: 800,
  minHeight: 450,
  minBytes: 5000,
  maxBytes: 20 * 1024 * 1024,
  minRatio: 0.8,
  maxRatio: 2.4,
  maxProbe: 8,
  maxStored: 4,
};

const BAD_IMAGE_URL_RE = /(?:^|[\/_.-])(logo|icon|avatar|sprite|tracking|pixel|badge|favicon|spinner|emoji|blank|placeholder|author|profile|headshot|headshot|1x1)(?:[\/_.-]|$)/i;

const TOPIC_ICONS = [
  'ai',
  'mobile',
  'web',
  'cloud',
  'ecommerce',
  'security',
  'data',
  'iot',
  'community',
  'general',
];

const OWN_FALLBACK_IMAGES = [
  {
    path: '/images/real-projects/qimen-dun-jia-app.webp',
    alt: 'Qi Men Dun Jia mobile app',
    keywords: ['ai', '人工智能', 'machine learning', 'algorithm', 'data', 'analytics', 'analysis', '算法', '數據'],
  },
  {
    path: '/images/real-projects/student-community-app.webp',
    alt: 'Hong Kong university student community app',
    keywords: ['community', 'campus', 'student', 'social', 'forum', '社群', '校園', '學生', '討論'],
  },
  {
    path: '/images/real-projects/candle-brand-storefront.webp',
    alt: 'Bilingual e-commerce storefront',
    keywords: ['ecommerce', 'e-commerce', 'shop', 'store', 'retail', 'payment', '電商', '網店', '零售', '支付', 'brand'],
  },
  {
    path: '/images/real-projects/pet-care-marketplace.webp',
    alt: 'Hong Kong pet care marketplace',
    keywords: ['marketplace', 'booking', 'pet', 'care', 'grooming', 'service', '預約', '平台', '配對'],
  },
  {
    path: '/images/real-projects/driving-school-marketplace.webp',
    alt: 'Hong Kong driving-school marketplace',
    keywords: ['school', 'driving', 'education', 'transport', 'car', '預約', '學校', '駕駛'],
  },
  {
    path: '/images/real-projects/couples-private-space-app.webp',
    alt: 'Private couples app with subscriptions',
    keywords: ['subscription', 'couple', 'private', 'photo', 'album', 'mobile', 'app', 'chat', 'mobile app', '流動應用'],
  },
];

function isLikelyBadImageUrl(url) {
  const value = String(url || '');
  if (!validHttpUrl(value)) return true;
  if (/^data:/i.test(value)) return true;
  if (/\.(svg|gif)(\?|#|$)/i.test(value)) return true;
  try {
    const parsed = new URL(value);
    const pathAndQuery = `${parsed.pathname}${parsed.search}`;
    const compact = pathAndQuery.toLowerCase();
    if (/[?&](w|width|h|height)=([1-9]|[1-9][0-9])(&|$)/.test(compact)) return true;
    if (BAD_IMAGE_URL_RE.test(pathAndQuery)) return true;
    if (/\/(spacer|blank|transparent|1x1|pixel)\.(png|jpe?g|webp)/i.test(compact)) return true;
  } catch (err) {
    return true;
  }
  return false;
}

async function downloadCandidateBuffer(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': UA,
        accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
      },
    });
    if (!res.ok) return null;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType && !contentType.includes('image/') && !contentType.includes('octet-stream')) {
      return null;
    }
    const length = Number(res.headers.get('content-length') || 0);
    if (length && length > IMAGE_CANDIDATE_RULES.maxBytes) return null;
    const buffer = Buffer.from(await res.arrayBuffer());
    if (!buffer.length || buffer.length > IMAGE_CANDIDATE_RULES.maxBytes) return null;
    return buffer;
  } catch (err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function extractRelevanceTokens(text) {
  const tokens = new Set();
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u4e00-\u9fff]+/g, ' ')
    .split(/\s+/)
    .forEach((word) => {
      if (!word) return;
      if (word.length >= 3 && !/^[0-9]+$/.test(word)) tokens.add(word);
    });
  const cjk = String(text || '').match(/[\u4e00-\u9fff]{2,}/g) || [];
  cjk.forEach((chunk) => {
    if (chunk.length <= 8) tokens.add(chunk);
    for (let i = 0; i < chunk.length - 1; i += 1) {
      const pair = chunk.slice(i, i + 2);
      if (pair.length === 2) tokens.add(pair);
    }
  });
  return Array.from(tokens).slice(0, 24);
}

function scoreImageCandidate(candidate, context) {
  const ratio = candidate.width / candidate.height;
  let score = 0;
  const reasons = [];
  if (candidate.source === 'rss' || candidate.source === 'manual') {
    score += 45;
    reasons.push('rss');
  } else if (candidate.source === 'og') {
    score += 42;
    reasons.push('og:image');
  } else if (candidate.source === 'twitter') {
    score += 34;
    reasons.push('twitter');
  } else if (candidate.source === 'jsonld') {
    score += 26;
    reasons.push('jsonld');
  } else if (candidate.source === 'image_src' || candidate.source === 'preload') {
    score += 22;
    reasons.push('image_src');
  } else {
    score += 4;
    reasons.push('in-article');
  }

  const resolutionScore =
    (Math.min(candidate.width, 2400) / 1600) * 18 +
    (Math.min(candidate.height, 1600) / 1000) * 10;
  score += Math.min(28, resolutionScore);
  reasons.push('resolution');

  if (ratio >= 1.3 && ratio <= 1.9) {
    score += 18;
    reasons.push('landscape');
  } else if (ratio >= 1.1 && ratio <= 2.2) {
    score += 10;
  } else {
    score += 2;
  }

  const pos = typeof candidate.position === 'number' ? candidate.position : 99;
  score += Math.max(0, 12 - Math.min(12, pos));

  const haystack = `${candidate.alt || ''} ${candidate.url || ''}`.toLowerCase();
  let matches = 0;
  (context.tokens || []).forEach((token) => {
    if (token && haystack.includes(token)) matches += 1;
  });
  if (matches) {
    score += Math.min(16, matches * 4);
    reasons.push('relevance');
  }

  if (candidate.size >= 100000) score += 4;
  else if (candidate.size >= 30000) score += 2;

  return { score: Math.round(score * 10) / 10, reasons };
}

async function inspectLocalImages(manifest) {
  if (!manifest.length) return [];
  ensureMediaDir();
  const manifestPath = path.join(
    MEDIA_DIR,
    `.candidate-manifest-${Date.now()}-${crypto.randomBytes(3).toString('hex')}.json`
  );
  fs.writeFileSync(manifestPath, JSON.stringify(manifest), { mode: 0o600 });
  try {
    const python = process.env.PYTHON_BIN || 'python3';
    const scriptPath = path.join(process.cwd(), 'scripts', 'inspect-images.py');
    const { stdout } = await execFileAsync(python, [scriptPath, '--manifest', manifestPath], {
      timeout: 20000,
      maxBuffer: 1024 * 1024,
    });
    const parsed = JSON.parse(stdout || '{}');
    return Array.isArray(parsed.results) ? parsed.results : [];
  } catch (err) {
    return [];
  } finally {
    try {
      fs.unlinkSync(manifestPath);
    } catch (err) {
      // ignore cleanup errors
    }
  }
}

function imageCandidateKey(url) {
  try {
    const parsed = new URL(url);
    const transformParams = new Set([
      'w',
      'width',
      'h',
      'height',
      'q',
      'quality',
      'strip',
      'crop',
      'fit',
      'auto',
      'format',
      'fm',
      'resize',
      'resize_w',
      'resize_h',
      'dpr',
      's',
    ]);
    const params = [];
    parsed.searchParams.forEach((value, key) => {
      if (!transformParams.has(key.toLowerCase())) params.push([key, value]);
    });
    params.sort((a, b) => a[0].localeCompare(b[0]));
    const query = params.map(([key, value]) => `${key}=${value}`).join('&');
    return `${parsed.origin}${parsed.pathname}${query ? `?${query}` : ''}`;
  } catch (err) {
    return String(url || '');
  }
}

function hammingDistanceHex(a, b) {
  if (!a || !b || a.length !== b.length) return 999;
  let distance = 0;
  for (let i = 0; i < a.length; i += 1) {
    const x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    if (x & 1) distance += 1;
    if (x & 2) distance += 1;
    if (x & 4) distance += 1;
    if (x & 8) distance += 1;
  }
  return distance;
}

function pickOwnFallbackImage(source) {
  const text = `${(source && source.title) || ''} ${(source && source.summary) || ''} ${
    (source && source.category) || ''
  }`.toLowerCase();
  let chosen = OWN_FALLBACK_IMAGES.find((entry) =>
    entry.keywords.some((keyword) => text.includes(keyword))
  );
  if (!chosen) {
    const seed = hashId(`${(source && source.title) || ''} ${(source && source.url) || ''}`);
    const index = parseInt(seed.slice(0, 4), 16) % OWN_FALLBACK_IMAGES.length;
    chosen = OWN_FALLBACK_IMAGES[index];
  }
  return {
    url: `${siteUrl()}${chosen.path}`,
    width: 1200,
    height: 630,
    size: null,
    alt: chosen.alt,
    source: 'we2tech-fallback',
    position: 0,
    score: 0,
    reasons: ['we2tech-fallback'],
    fallback: true,
  };
}

async function selectImageCandidates(rawCandidates, source) {
  const context = {
    tokens: extractRelevanceTokens(
      `${(source && source.title) || ''} ${(source && source.summary) || ''} ${
        (source && source.category) || ''
      }`
    ),
  };
  const prepared = [];
  const seen = new Set();
  for (const raw of rawCandidates || []) {
    if (!raw || !raw.url) continue;
    if (prepared.length >= IMAGE_CANDIDATE_RULES.maxProbe) break;
    const url = validHttpUrl(raw.url) ? String(raw.url).trim() : '';
    if (!url || isLikelyBadImageUrl(url)) continue;
    const key = imageCandidateKey(url);
    if (seen.has(key)) continue;
    seen.add(key);
    prepared.push({
      url,
      source: raw.source || 'img',
      position: typeof raw.position === 'number' ? raw.position : prepared.length,
      alt: cleanString(raw.alt || '', 240),
    });
  }

  const limited = prepared.slice(0, IMAGE_CANDIDATE_RULES.maxProbe);
  if (limited.length) {
    const tempDir = path.join(MEDIA_DIR, 'candidate-tmp');
    fs.mkdirSync(tempDir, { recursive: true });
    const downloads = await Promise.all(
      limited.map(async (candidate, index) => {
        const buffer = await downloadCandidateBuffer(candidate.url);
        if (!buffer) return { candidate, index, buffer: null, path: null };
        const filePath = path.join(
          tempDir,
          `${Date.now()}-${index}-${crypto.randomBytes(3).toString('hex')}.img`
        );
        fs.writeFileSync(filePath, buffer, { mode: 0o600 });
        return { candidate, index, buffer, path: filePath };
      })
    );
    try {
      const manifest = downloads
        .filter((entry) => entry.path)
        .map((entry) => ({ id: String(entry.index), path: entry.path }));
      const inspected = await inspectLocalImages(manifest);
      const infoById = {};
      inspected.forEach((entry) => {
        infoById[String(entry.id)] = entry;
      });
      const passing = [];
      downloads.forEach((entry) => {
        if (!entry.buffer || !entry.path) return;
        const info = infoById[String(entry.index)];
        if (!info || info.error) return;
        const format = String(info.format || '').toLowerCase();
        if (!format || format === 'gif' || format === 'svg') return;
        const width = Number(info.width) || 0;
        const height = Number(info.height) || 0;
        const ratio = height ? width / height : 0;
        if (width < IMAGE_CANDIDATE_RULES.minWidth) return;
        if (height < IMAGE_CANDIDATE_RULES.minHeight) return;
        if (ratio < IMAGE_CANDIDATE_RULES.minRatio || ratio > IMAGE_CANDIDATE_RULES.maxRatio) return;
        if (entry.buffer.length < IMAGE_CANDIDATE_RULES.minBytes) return;
        const candidate = {
          ...entry.candidate,
          width,
          height,
          size: entry.buffer.length,
          format,
          dhash: info.dhash || '',
          fallback: false,
        };
        const scored = scoreImageCandidate(candidate, context);
        candidate.score = scored.score;
        candidate.reasons = scored.reasons;
        passing.push(candidate);
      });
      passing.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.width * b.height - a.width * a.height;
      });
      if (passing.length) {
        const unique = [];
        const seenHashes = [];
        for (const candidate of passing) {
          if (
            candidate.dhash &&
            seenHashes.some((hash) => hammingDistanceHex(hash, candidate.dhash) <= 8)
          ) {
            continue;
          }
          if (candidate.dhash) seenHashes.push(candidate.dhash);
          unique.push(candidate);
        }
        if (unique.length) {
          return {
            candidates: unique.slice(0, IMAGE_CANDIDATE_RULES.maxStored),
            bestUrl: unique[0].url,
            isFallback: false,
          };
        }
      }
    } finally {
      downloads.forEach((entry) => {
        if (entry.path) {
          try {
            fs.unlinkSync(entry.path);
          } catch (err) {
            // ignore cleanup error
          }
        }
      });
    }
  }

  const fallback = pickOwnFallbackImage(source);
  return {
    candidates: fallback ? [fallback] : [],
    bestUrl: fallback ? fallback.url : null,
    isFallback: Boolean(fallback),
  };
}

function detectTopicIcon(text) {
  const value = String(text || '').toLowerCase();
  const checks = [
    ['ai', ['ai', '人工智能', 'machine learning', 'llm', 'deepseek', 'model', '算法', '模型', '自動化']],
    ['security', ['security', 'cyber', 'privacy', '安全', '私隱', '防火牆', '漏洞']],
    ['ecommerce', ['ecommerce', 'e-commerce', 'shop', 'store', 'retail', 'payment', '電商', '網店', '支付', '購物', '品牌']],
    ['iot', ['iot', '物聯網', 'sensor', 'hardware', 'device', 'edge', '裝置', '硬件']],
    ['cloud', ['cloud', 'aws', 'azure', 'server', 'devops', '雲端', '伺服器', '部署']],
    ['data', ['data', 'analytics', 'database', 'dashboard', '數據', '分析', '儀表板']],
    ['community', ['community', 'campus', 'student', 'social', 'forum', '社群', '校園', '學生', '討論']],
    ['mobile', ['mobile', 'ios', 'android', 'react native', 'expo', 'app', '流動', '手機', '應用程式']],
    ['web', ['web', 'website', 'next.js', 'react', 'frontend', '網站', '網頁', '前端']],
  ];
  for (const [icon, keywords] of checks) {
    if (keywords.some((keyword) => value.includes(keyword))) return icon;
  }
  return 'general';
}

function cloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret };
}

function deepseekConfig() {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) return null;
  return {
    apiKey,
    baseUrl: (process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com').replace(/\/$/, ''),
    model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
  };
}

function publicDraft(draft) {
  return draft;
}

function findDraft(store, id) {
  return (store.drafts || []).find((draft) => draft.id === id);
}

function requireDraft(store, id) {
  const draft = findDraft(store, id);
  if (!draft) throw new Error('Draft not found');
  return draft;
}

export function getContentState() {
  const store = readContent();
  const deepseek = deepseekConfig();
  const cloudinary = cloudinaryConfig();
  const drafts = (store.drafts || [])
    .slice()
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  return {
    sources: publicSources(),
    items: store.items || [],
    drafts: drafts.map(publicDraft),
    meta: store.meta || {},
    integrations: {
      aiConfigured: Boolean(deepseek),
      aiModel: deepseek ? deepseek.model : null,
      aiProvider: deepseek ? 'deepseek' : null,
      imageHostConfigured: Boolean(cloudinary),
      imageHost: cloudinary ? 'cloudinary' : null,
    },
    history: getHistory(),
  };
}

export async function fetchSourcesIntoStore({ sourceIds } = {}) {
  const requested = Array.isArray(sourceIds)
    ? sourceIds.map((id) => String(id))
    : [];
  const selected = requested.length
    ? SOURCES.filter((source) => requested.includes(source.id))
    : SOURCES.filter((source) => source.enabled !== false);
  if (!selected.length) throw new Error('Choose at least one source');

  const settled = await Promise.all(
    selected.map(async (source) => {
      try {
        const items = await fetchSourceItems(source);
        return { source, ok: true, items: Array.isArray(items) ? items : [] };
      } catch (err) {
        return {
          source,
          ok: false,
          items: [],
          error: (err && err.message) || 'Source fetch failed',
        };
      }
    })
  );

  const current = readContent();
  const existing = current.items || [];
  const seenUrls = new Set();
  const seenTitles = new Set();
  existing.forEach((item) => {
    const url = canonicalUrl(item.url);
    if (url) seenUrls.add(url);
    const title = titleKey(item.title);
    if (title) seenTitles.add(title);
  });

  const fetchedAt = nowIso();
  const fresh = [];
  const results = [];

  settled.forEach((result) => {
    const { source } = result;
    let added = 0;
    if (result.ok) {
      result.items.forEach((raw) => {
        const url = canonicalUrl(raw && raw.url);
        const title = cleanString(raw && raw.title, 300).trim();
        if (!url || !title) return;
        const titleHash = titleKey(title);
        if (seenUrls.has(url) || (titleHash && seenTitles.has(titleHash))) return;
        seenUrls.add(url);
        if (titleHash) seenTitles.add(titleHash);
        fresh.push({
          id: hashId(url),
          sourceId: source.id,
          sourceName: source.name,
          category: source.category || '',
          title,
          url,
          summary: cleanString(raw.summary, 800).trim(),
          imageUrl: validHttpUrl(raw.imageUrl) ? raw.imageUrl : null,
          publishedAt: raw.publishedAt || null,
          fetchedAt,
        });
        added += 1;
      });
    }
    results.push({
      sourceId: source.id,
      name: source.name,
      ok: result.ok,
      count: result.items.length,
      added,
      error: result.error || null,
    });
  });

  const next = {
    ...current,
    items: [...fresh, ...existing].slice(0, MAX_CONTENT_ITEMS),
    meta: { ...(current.meta || {}), lastFetchedAt: fetchedAt },
  };
  writeContent(next);

  return {
    results,
    added: fresh.length,
    state: getContentState(),
  };
}

export async function createDraft({ itemId, manual, theme } = {}) {
  const store = readContent();
  let sourceData = null;

  if (itemId) {
    const item = (store.items || []).find((entry) => entry.id === String(itemId));
    if (!item) throw new Error('Source item not found — fetch sources again');
    sourceData = {
      itemId: item.id ? String(item.id) : null,
      title: item.title,
      url: item.url,
      summary: item.summary || '',
      publisher: item.sourceName || '',
      category: item.category || '',
      publishedAt: item.publishedAt || null,
      imageUrl: item.imageUrl || null,
    };
  } else if (manual && typeof manual === 'object') {
    const title = cleanString(manual.title, 300).trim();
    if (!title) throw new Error('Title is required for a manual draft');
    const rawUrl = cleanString(manual.url, 1000).trim();
    const url = rawUrl ? canonicalUrl(rawUrl) : '';
    if (rawUrl && !url) throw new Error('Source URL must be a valid http(s) URL');
    sourceData = {
      itemId: null,
      title,
      url,
      summary: cleanString(manual.summary, 1000).trim(),
      publisher: cleanString(manual.publisher, 120).trim() || (url ? 'Manual source' : 'we2Tech'),
      category: cleanString(manual.category, 80).trim() || 'Manual draft',
      publishedAt: null,
      imageUrl: validHttpUrl(manual.imageUrl) ? String(manual.imageUrl).trim() : null,
    };
  } else {
    throw new Error('Choose a source item or provide manual draft details');
  }

  if (sourceData.url) {
    const existing = (store.drafts || []).find(
      (draft) =>
        draft.source &&
        canonicalUrl(draft.source.url) === canonicalUrl(sourceData.url) &&
        draft.status !== 'published'
    );
    if (existing) {
      return { draft: existing, existing: true, state: getContentState() };
    }
  }

  // Always fetch the article page so we can gather candidate images, plus
  // fall back to Open Graph metadata for missing summaries / publishers.
  const originalImageUrl = sourceData.imageUrl || null;
  let preview = null;
  if (sourceData.url) preview = await fetchArticlePreview(sourceData.url);
  if (preview) {
    if (!sourceData.imageUrl && preview.imageUrl) {
      sourceData.imageUrl = preview.imageUrl;
    }
    if (!sourceData.summary && preview.description) {
      sourceData.summary = cleanString(preview.description, 800);
    }
    if ((!sourceData.publisher || sourceData.publisher === 'Manual source') && preview.siteName) {
      sourceData.publisher = cleanString(preview.siteName, 120);
    }
  }

  const rawCandidates = [];
  const seenCandidateUrls = new Set();
  const pushRawCandidate = (raw) => {
    if (!raw || !raw.url) return;
    const url = validHttpUrl(raw.url) ? String(raw.url).trim() : '';
    if (!url || seenCandidateUrls.has(url)) return;
    seenCandidateUrls.add(url);
    rawCandidates.push(raw);
  };
  if (originalImageUrl) {
    pushRawCandidate({
      url: originalImageUrl,
      source: sourceData.itemId ? 'rss' : 'manual',
      position: -1,
      alt: sourceData.title,
    });
  }
  if (preview) {
    if (Array.isArray(preview.imageCandidates)) {
      preview.imageCandidates.forEach((candidate) => pushRawCandidate(candidate));
    }
    if (preview.imageUrl) {
      pushRawCandidate({
        url: preview.imageUrl,
        source: 'og',
        position: rawCandidates.length,
        alt: sourceData.title,
      });
    }
  }
  const selection = await selectImageCandidates(rawCandidates, sourceData);
  const articleImageUrl = selection.bestUrl || null;
  if (articleImageUrl) sourceData.imageUrl = articleImageUrl;
  const candidateUrls = (selection.candidates || [])
    .map((candidate) => candidate.url)
    .filter(Boolean);
  const platformSourceImages = {
    instagram: candidateUrls[0] || articleImageUrl || '',
    threads: candidateUrls[1] || candidateUrls[0] || articleImageUrl || '',
    linkedin: candidateUrls[2] || candidateUrls[1] || candidateUrls[0] || articleImageUrl || '',
  };
  const resolvedTheme = IMAGE_THEMES.includes(theme)
    ? theme
    : detectThemeFromSource(sourceData);

  const createdAt = nowIso();
  const draft = {
    id: makeId('dr'),
    createdAt,
    updatedAt: createdAt,
    status: 'draft',
    source: sourceData,
    articleImageUrl,
    imageCandidates: selection.candidates,
    imageFallback: Boolean(selection.isFallback),
    platformSourceImages,
    imageUrl: '',
    localImageFile: null,
    composedImageUrl: null,
    composedAt: null,
    imageSourceUrl: null,
    platformImages: {},
    imageCopy: {
      kicker: THEME_KICKERS[resolvedTheme] || DEFAULT_IMAGE_COPY.kicker,
      headline: '',
      serviceLine: DEFAULT_IMAGE_COPY.serviceLine,
      threadsPrompt: '',
      topicIcon: detectTopicIcon(
        `${sourceData.title || ''} ${sourceData.summary || ''} ${sourceData.category || ''}`
      ),
      theme: resolvedTheme,
      focalPoint: '',
      mockup: '',
      badges: [],
      question: '',
    },
    imageCopyEn: {
      kicker: THEME_KICKERS_EN[resolvedTheme] || THEME_KICKERS_EN.insight,
      headline: '',
      badges: [],
    },
    imageCopyOverrides: {},
    captions: { instagram: '', threads: '', linkedin: '' },
    languages: { instagram: 'en', threads: 'zh-Hant', linkedin: 'en' },
    platforms: { instagram: true, threads: true, linkedin: true },
    approved: false,
    approvedAt: null,
    scheduledAt: null,
    publishedAt: null,
    results: {},
    ai: { used: false, model: null, generatedAt: null },
  };

  store.drafts = [draft, ...(store.drafts || [])];
  writeContent(store);
  return { draft, existing: false, state: getContentState() };
}

export function updateDraft(id, patch = {}) {
  const store = readContent();
  const draft = requireDraft(store, id);
  if (draft.status === 'published') {
    throw new Error('Published drafts are locked — create a new draft to post again');
  }

  const next = { ...draft };
  next.captions = { ...(draft.captions || {}) };
  next.languages = { ...(draft.languages || { instagram: 'en', threads: 'zh-Hant', linkedin: 'en' }) };
  next.platforms = { ...(draft.platforms || { instagram: true, threads: true, linkedin: true }) };
  next.imageCopy = { ...DEFAULT_IMAGE_COPY, ...(draft.imageCopy || {}) };
  next.imageCopyEn = { ...(draft.imageCopyEn || {}) };
  next.imageCopyOverrides = { ...(draft.imageCopyOverrides || {}) };
  next.platformSourceImages = { ...(draft.platformSourceImages || {}) };

  const contentSnapshot = (value) =>
    JSON.stringify({
      captions: value.captions || {},
      languages: value.languages || {},
      platforms: value.platforms || {},
      imageCopy: value.imageCopy || {},
      imageCopyEn: value.imageCopyEn || {},
      imageCopyOverrides: value.imageCopyOverrides || {},
      articleImageUrl: value.articleImageUrl || '',
      platformSourceImages: value.platformSourceImages || {},
      imageUrl: value.imageUrl || '',
    });
  const imageInputSnapshot = (value) =>
    JSON.stringify({
      imageCopy: value.imageCopy || {},
      imageCopyEn: value.imageCopyEn || {},
      imageCopyOverrides: value.imageCopyOverrides || {},
      articleImageUrl: value.articleImageUrl || '',
      platformSourceImages: value.platformSourceImages || {},
      imageUrl: value.imageUrl || '',
    });
  const clearGeneratedImages = (target) => {
    target.composedImageUrl = null;
    target.localImageFile = null;
    target.composedAt = null;
    target.imageSourceUrl = null;
    target.platformImages = {};
  };
  const beforeContent = contentSnapshot(next);
  const beforeImageInputs = imageInputSnapshot(next);

  if (patch.captions && typeof patch.captions === 'object') {
    PLATFORM_KEYS.forEach((platform) => {
      if (patch.captions[platform] !== undefined) {
        next.captions[platform] = cleanString(patch.captions[platform], 5000);
      }
    });
  }

  if (patch.languages && typeof patch.languages === 'object') {
    ['instagram', 'linkedin'].forEach((platform) => {
      const value = patch.languages[platform];
      if (VALID_LANGUAGES.includes(value)) next.languages[platform] = value;
    });
  }
  // Threads output is always Traditional Chinese (Hong Kong).
  next.languages.threads = 'zh-Hant';

  if (patch.platforms && typeof patch.platforms === 'object') {
    PLATFORM_KEYS.forEach((platform) => {
      if (patch.platforms[platform] !== undefined) {
        next.platforms[platform] = Boolean(patch.platforms[platform]);
      }
    });
  }

  if (patch.articleImageUrl !== undefined) {
    const value = cleanString(patch.articleImageUrl, 1000).trim();
    if (value && !validHttpUrl(value)) throw new Error('Article image URL must be http(s)');
    next.articleImageUrl = value || null;
  }

  if (patch.platformSourceImages && typeof patch.platformSourceImages === 'object') {
    PLATFORM_KEYS.forEach((platform) => {
      if (patch.platformSourceImages[platform] === undefined) return;
      const value = cleanString(patch.platformSourceImages[platform], 1000).trim();
      if (value && !validHttpUrl(value)) {
        throw new Error(`${PLATFORM_LABELS[platform]} image URL must be http(s)`);
      }
      next.platformSourceImages[platform] = value;
    });
  }

  if (patch.imageCopy && typeof patch.imageCopy === 'object') {
    if (patch.imageCopy.kicker !== undefined) {
      next.imageCopy.kicker = cleanOneLine(patch.imageCopy.kicker, 60);
    }
    if (patch.imageCopy.headline !== undefined) {
      next.imageCopy.headline = cleanOneLine(patch.imageCopy.headline, 80);
    }
    if (patch.imageCopy.serviceLine !== undefined) {
      next.imageCopy.serviceLine = cleanOneLine(patch.imageCopy.serviceLine, 36);
    }
    if (patch.imageCopy.threadsPrompt !== undefined) {
      next.imageCopy.threadsPrompt = cleanOneLine(patch.imageCopy.threadsPrompt, 60);
    }
    if (patch.imageCopy.topicIcon !== undefined) {
      const icon = cleanOneLine(patch.imageCopy.topicIcon, 20).toLowerCase();
      if (TOPIC_ICONS.includes(icon)) next.imageCopy.topicIcon = icon;
    }
    if (patch.imageCopy.theme !== undefined) {
      const theme = cleanOneLine(patch.imageCopy.theme, 20).toLowerCase();
      if (IMAGE_THEMES.includes(theme)) next.imageCopy.theme = theme;
    }
    if (patch.imageCopy.focalPoint !== undefined) {
      next.imageCopy.focalPoint = sanitizeFocalPoint(patch.imageCopy.focalPoint);
    }
    if (patch.imageCopy.mockup !== undefined) {
      next.imageCopy.mockup = effectiveMockup(patch.imageCopy.mockup);
    }
    if (patch.imageCopy.badges !== undefined) {
      next.imageCopy.badges = sanitizeBadges(patch.imageCopy.badges);
    }
    if (patch.imageCopy.question !== undefined) {
      next.imageCopy.question = cleanOneLine(patch.imageCopy.question, 60);
    }
  }

  if (patch.imageCopyEn && typeof patch.imageCopyEn === 'object') {
    if (patch.imageCopyEn.kicker !== undefined) {
      next.imageCopyEn.kicker = cleanOneLine(patch.imageCopyEn.kicker, 60);
    }
    if (patch.imageCopyEn.headline !== undefined) {
      next.imageCopyEn.headline = cleanOneLine(patch.imageCopyEn.headline, 140);
    }
    if (patch.imageCopyEn.badges !== undefined) {
      next.imageCopyEn.badges = sanitizeBadges(patch.imageCopyEn.badges);
    }
  }

  if (patch.imageCopyOverrides && typeof patch.imageCopyOverrides === 'object') {
    PLATFORM_KEYS.forEach((platform) => {
      if (patch.imageCopyOverrides[platform] === undefined) return;
      if (patch.imageCopyOverrides[platform] === null) {
        delete next.imageCopyOverrides[platform];
        return;
      }
      const cleaned = sanitizeImageCopyOverride(patch.imageCopyOverrides[platform]);
      if (!Object.keys(cleaned).length) {
        delete next.imageCopyOverrides[platform];
        return;
      }
      next.imageCopyOverrides[platform] = {
        ...(next.imageCopyOverrides[platform] || {}),
        ...cleaned,
      };
    });
  }

  if (patch.imageUrl !== undefined) {
    const value = cleanString(patch.imageUrl, 1000).trim();
    if (value && !validHttpUrl(value)) {
      throw new Error('Image override must be a public http(s) URL');
    }
    next.imageUrl = value;
  }

  const afterContent = contentSnapshot(next);
  const contentChanged = beforeContent !== afterContent;
  const imageInputsChanged = beforeImageInputs !== imageInputSnapshot(next);
  if (imageInputsChanged) clearGeneratedImages(next);

  if (contentChanged) {
    next.approved = false;
    next.approvedAt = null;
    next.scheduledAt = null;
    next.status = 'draft';
  }

  const hasApprovedFlag = Object.prototype.hasOwnProperty.call(patch, 'approved');
  const hasSchedule = Object.prototype.hasOwnProperty.call(patch, 'scheduledAt');

  if (hasApprovedFlag) {
    if (patch.approved) {
      next.approved = true;
      next.approvedAt = nowIso();
      next.status = next.scheduledAt ? 'scheduled' : 'approved';
    } else {
      next.approved = false;
      next.approvedAt = null;
      next.scheduledAt = null;
      next.status = 'draft';
    }
  }

  if (hasSchedule) {
    if (patch.scheduledAt) {
      const date = new Date(patch.scheduledAt);
      if (Number.isNaN(date.getTime())) throw new Error('Invalid schedule date/time');
      if (!next.approved) {
        throw new Error('Approve the draft before scheduling it');
      }
      next.scheduledAt = date.toISOString();
      next.status = 'scheduled';
    } else {
      next.scheduledAt = null;
      next.status = next.approved ? 'approved' : 'draft';
    }
  }

  next.updatedAt = nowIso();
  store.drafts = (store.drafts || []).map((item) => (item.id === id ? next : item));
  writeContent(store);
  return { draft: next, state: getContentState() };
}

export function deleteDraft(id) {
  const store = readContent();
  const draft = requireDraft(store, id);
  const files = new Set();
  if (draft.localImageFile) files.add(path.basename(draft.localImageFile));
  Object.keys(draft.platformImages || {}).forEach((platform) => {
    const image = draft.platformImages[platform];
    if (image && image.file) files.add(path.basename(image.file));
  });
  files.forEach((file) => {
    try {
      fs.unlinkSync(path.join(MEDIA_DIR, file));
    } catch (err) {
      // ignore missing media
    }
  });
  store.drafts = (store.drafts || []).filter((item) => item.id !== id);
  writeContent(store);
  return { deletedId: id, state: getContentState() };
}

const POST_CTA_EN = 'DM "PROJECT"';
const POST_CTA_ZH = 'DM「PROJECT」';

function ensureSingleCta(caption, language) {
  const text = String(caption || '').trim();
  if (!text) return text;
  if (/DM\s*[「"'“]?\s*PROJECT/i.test(text)) return text;
  const cta = language === 'zh-Hant' ? POST_CTA_ZH : POST_CTA_EN;
  const lines = text.split('\n');
  const tailPattern =
    /^((https?:\/\/\S+)|#[\w\u4e00-\u9fff-]+)(\s+((https?:\/\/\S+)|#[\w\u4e00-\u9fff-]+))*$/;
  let insertAt = lines.length;
  while (insertAt > 0) {
    const line = lines[insertAt - 1].trim();
    if (!line || tailPattern.test(line)) {
      insertAt -= 1;
      continue;
    }
    break;
  }
  const head = lines.slice(0, insertAt).join('\n').trimEnd();
  const tail = lines.slice(insertAt).join('\n').trim();
  const withCta = head ? `${head}\n\n${cta}` : cta;
  return tail ? `${withCta}\n\n${tail}` : withCta;
}

function languageName(code) {
  if (code === 'zh-Hant') return 'Traditional Chinese (Hong Kong style, 繁體中文)';
  if (code === 'zh-CN') return 'Simplified Chinese (简体中文)';
  return 'English';
}

function extractJsonObject(text) {
  const raw = String(text || '').trim();
  if (!raw) throw new Error('DeepSeek returned an empty response');
  try {
    return JSON.parse(raw);
  } catch (err) {
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(raw.slice(start, end + 1));
    }
    throw new Error('DeepSeek response was not valid JSON');
  }
}

async function callDeepSeek({ system, user, temperature = 0.7, maxTokens = 1600 }) {
  const config = deepseekConfig();
  if (!config) {
    throw new Error(
      'DEEPSEEK_API_KEY is not set. Add it to .env.local to enable AI rewrite.'
    );
  }
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let lastError = null;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    try {
      const res = await fetch(`${config.baseUrl}/chat/completions`, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          temperature,
          max_tokens: maxTokens,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: user },
          ],
        }),
      });
      const text = await res.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch (err) {
        data = null;
      }
      if (!res.ok) {
        const detail =
          (data && data.error && (data.error.message || data.error.code)) ||
          text.slice(0, 300);
        const httpError = new Error(`DeepSeek HTTP ${res.status}: ${detail}`);
        httpError.status = res.status;
        throw httpError;
      }
      const choice = data && data.choices && data.choices[0];
      const content = choice && choice.message && choice.message.content;
      if (!content) throw new Error('DeepSeek returned no message content');
      return {
        data: extractJsonObject(content),
        usage: (data && data.usage) || {},
        model: (data && data.model) || config.model,
      };
    } catch (err) {
      if (err && err.name === 'AbortError') {
        lastError = new Error('DeepSeek request timed out after 60 seconds');
      } else {
        lastError = err;
      }
      const status = err && err.status;
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw lastError;
      }
      if (attempt < 3) await wait(attempt * 1500);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error('DeepSeek request failed');
}

export async function rewriteDraft(id) {
  const store = readContent();
  const draft = requireDraft(store, id);
  if (draft.status === 'published') {
    throw new Error('Published drafts are locked — create a new draft to post again');
  }
  const source = draft.source || {};
  const languages = draft.languages || {};
  const preferredTheme = IMAGE_THEMES.includes(draft.imageCopy && draft.imageCopy.theme)
    ? draft.imageCopy.theme
    : '';
  const config = deepseekConfig();
  if (!config) {
    throw new Error(
      'DEEPSEEK_API_KEY is not set. Add it to .env.local to enable AI rewrite.'
    );
  }

  const system = `You are the social media editor for we2Tech, a Hong Kong software development and IT consulting company.
Write original social posts from a supplied source item. You must:
- Never copy sentences or phrases from the source. Summarise and add we2Tech's own practical perspective.
- Never invent facts, figures, dates, quotes, reviews, clients, project results or technical claims.
- Never claim we2Tech built the source product or worked with the source company.
- Keep a grounded, practical tone for Hong Kong business owners and product teams.
- End every caption with exactly one call to action: DM「PROJECT」 (for English captions write DM "PROJECT"). Put it at the end of the main copy, before any source URL or hashtags.
- Use that single CTA only. Do not add any other call to action, email address, phone number or website CTA.
- Follow the requested output language and platform limits exactly.
Return a single JSON object and nothing else.`;

  const user = `SOURCE ITEM
Title: ${source.title || ''}
URL: ${source.url || '(no link)'}
Publisher: ${source.publisher || 'Unknown'}
Category: ${source.category || 'Technology'}
Summary: ${source.summary || '(no summary supplied — rely only on the title, do not invent details)'}

PLATFORM REQUIREMENTS
1. instagram — language: ${languageName(languages.instagram || 'en')}
   - 2-4 short sentences or short points of original insight for an image caption.
   - End the main copy with the single CTA (${languages.instagram === 'zh-Hant' ? 'DM「PROJECT」' : 'DM "PROJECT"'}).
   - Include 3-5 relevant hashtags at the end.
   - Do not put a raw URL in the caption.
   - Do not add any other CTA, email or website CTA.
   - Maximum 600 characters.
2. threads — language: Traditional Chinese (Hong Kong style, 繁體中文)
   - 1-2 short sentences: a concise opinion or practical takeaway, plus an interactive question for readers.
   - Conversational and specific, not an article summary.
   - End the main copy with the single CTA: DM「PROJECT」.
   - Put the source URL on its own line at the end, then up to 2 short hashtags.
   - Do not add any other CTA, email or website CTA.
   - Maximum 480 characters.
3. linkedin — language: ${languageName(languages.linkedin || 'en')}
   - 3 short paragraphs: a professional insight, what it means for Hong Kong businesses, and a practical takeaway.
   - End the main copy with the single CTA (${languages.linkedin === 'zh-Hant' ? 'DM「PROJECT」' : 'DM "PROJECT"'}).
   - Include the source URL and 3-5 relevant hashtags at the end.
   - Do not add any other CTA, email or website CTA.
   - Maximum 1200 characters.

IMAGE COPY (printed on our branded post images)
Preferred imageTheme: ${preferredTheme || '(choose the best one below)'}
- imageTheme: choose exactly one from: project, insight, tip
  - project = Monday project/case insight
  - insight = Wednesday tech news / AI / cloud insight
  - tip = Friday practical tip / service / FAQ
- imageTopicIcon: choose exactly one from: ai, mobile, web, cloud, ecommerce, security, data, iot, community, general.
- Chinese image copy (used on Threads):
  - imageKicker: use the EXACT matching label:
    - project -> PROJECT INSIGHT • 項目洞察
    - insight -> TECH INSIGHT • 科技洞察
    - tip -> PRACTICAL TIP • 實用貼士
  - imageHeadline: ONE concise Traditional Chinese headline, 18-28 Chinese characters excluding punctuation and spaces. It must state the core idea of the post in concrete terms (the main takeaway the reader should remember), matching the captions — not a vague topic label. One clear message, original wording, no clickbait, no quotes, no emoji, not copied from the source title.
- English image copy (used on Instagram and LinkedIn):
  - imageKickerEn: use the EXACT matching label:
    - project -> PROJECT INSIGHT
    - insight -> TECH INSIGHT
    - tip -> PRACTICAL TIP
  - imageHeadlineEn: ONE concise English headline, 30-60 characters including spaces, same core message as the Chinese headline. It must state the core idea of the post in concrete terms (the main takeaway the reader should remember), matching the captions — not a vague topic label. Original wording, no clickbait, no quotes, no emoji, not copied from the source title.

Return JSON with exactly these string keys: instagram, threads, linkedin, imageTheme, imageKicker, imageHeadline, imageKickerEn, imageHeadlineEn, imageTopicIcon.`;

  const { data, usage, model } = await callDeepSeek({
    system,
    user,
    temperature: 0.7,
    maxTokens: 1800,
  });
  const captions = {
    instagram: ensureSingleCta(
      cleanString(data.instagram, 2200).trim(),
      languages.instagram || 'en'
    ),
    threads: ensureSingleCta(cleanString(data.threads, 500).trim(), 'zh-Hant'),
    linkedin: ensureSingleCta(
      cleanString(data.linkedin, 3000).trim(),
      languages.linkedin || 'en'
    ),
  };
  if (!captions.instagram || !captions.threads || !captions.linkedin) {
    throw new Error('DeepSeek returned incomplete captions — try again');
  }
  const { imageCopy, imageCopyEn } = normalizeImageCopyFromAi(data, source, preferredTheme || null);

  const freshStore = readContent();
  const freshDraft = requireDraft(freshStore, id);
  if (freshDraft.status === 'published') {
    throw new Error('Published drafts are locked');
  }
  freshDraft.captions = captions;
  freshDraft.imageCopy = imageCopy;
  freshDraft.imageCopyEn = imageCopyEn;
  freshDraft.imageCopyOverrides = {};
  freshDraft.approved = false;
  freshDraft.approvedAt = null;
  freshDraft.scheduledAt = null;
  freshDraft.status = 'draft';
  freshDraft.ai = {
    used: true,
    model,
    generatedAt: nowIso(),
    usage: usage || {},
  };
  freshDraft.updatedAt = nowIso();
  freshStore.drafts = (freshStore.drafts || []).map((item) =>
    item.id === id ? freshDraft : item
  );
  writeContent(freshStore);
  return { draft: freshDraft, model, usage: usage || {}, state: getContentState() };
}

async function downloadImage(url) {
  if (!validHttpUrl(url)) throw new Error('Image URL must be http(s)');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': UA,
        accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
      },
    });
    if (!res.ok) throw new Error(`Image download failed (HTTP ${res.status})`);
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (contentType && !contentType.includes('image/') && !contentType.includes('octet-stream')) {
      throw new Error('Article image URL did not return an image');
    }
    const length = Number(res.headers.get('content-length') || 0);
    if (length && length > 20 * 1024 * 1024) {
      throw new Error('Article image is larger than 20 MB');
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    if (!buffer.length) throw new Error('Article image is empty');
    if (buffer.length > 20 * 1024 * 1024) {
      throw new Error('Article image is larger than 20 MB');
    }
    return buffer;
  } catch (err) {
    if (err && err.name === 'AbortError') throw new Error('Image download timed out');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function uploadToCloudinary(filePath, publicId) {
  const config = cloudinaryConfig();
  if (!config) {
    throw new Error(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to publish branded images.'
    );
  }
  const folder = (process.env.CLOUDINARY_FOLDER || 'we2tech/social').replace(/\/$/, '');
  const timestamp = Math.floor(Date.now() / 1000);
  const params = {
    folder,
    invalidate: 'true',
    overwrite: 'true',
    public_id: publicId.replace(/[^a-zA-Z0-9_-]/g, '_'),
    timestamp: String(timestamp),
  };
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  const signature = crypto
    .createHash('sha1')
    .update(`${toSign}${config.apiSecret}`)
    .digest('hex');

  const bytes = fs.readFileSync(filePath);
  const form = new FormData();
  form.append('file', new Blob([bytes], { type: 'image/jpeg' }), path.basename(filePath));
  Object.keys(params).forEach((key) => form.append(key, params[key]));
  form.append('api_key', config.apiKey);
  form.append('signature', signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
    { method: 'POST', body: form }
  );
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || !data.secure_url) {
    const detail =
      (data && data.error && data.error.message) || `Cloudinary HTTP ${res.status}`;
    throw new Error(`Image upload failed: ${detail}`);
  }
  return data.secure_url;
}

const IMAGE_SPECS = {
  instagram: { width: 1080, height: 1350, label: 'Instagram 4:5' },
  threads: { width: 1080, height: 1080, label: 'Threads square' },
  linkedin: { width: 1200, height: 627, label: 'LinkedIn landscape' },
};

async function runComposeScript(sourceUrl, outputPath, platform, copy) {
  const scriptPath = path.join(process.cwd(), 'scripts', 'render-post-image.js');
  const logoPath = path.join(
    process.cwd(),
    'src',
    'assets',
    'we2Tech',
    'we2Tech_logo.png'
  );
  const imageCopy = copy || DEFAULT_IMAGE_COPY;
  const mockup = effectiveMockup(imageCopy.mockup);
  const badges = sanitizeBadges(imageCopy.badges);
  const position =
    imageCopy.focalPoint ||
    DEFAULT_FOCAL_POINTS[platform] ||
    DEFAULT_FOCAL_POINTS.instagram;
  const args = [
    scriptPath,
    '--platform',
    platform,
    '--theme',
    imageCopy.theme || 'insight',
    '--title',
    imageCopy.headline || '',
    '--kicker',
    imageCopy.kicker || '',
    '--position',
    position,
    '--output',
    outputPath,
    '--logo',
    logoPath,
  ];
  if (mockup === 'phone') args.push('--mockup', 'phone');
  if (badges.length) args.push('--badges', badges.join('|'));
  if (platform === 'threads' && imageCopy.question) {
    args.push('--question', imageCopy.question);
  }
  if (sourceUrl && mockup !== 'phone') args.push('--image', sourceUrl);
  try {
    const { stdout } = await execFileAsync(process.execPath, args, {
      timeout: 60000,
      maxBuffer: 1024 * 1024,
    });
    const lines = String(stdout || '')
      .trim()
      .split('\\n');
    const last = lines[lines.length - 1] || '';
    try {
      const parsed = JSON.parse(last);
      if (parsed && parsed.ok) return parsed;
    } catch (parseErr) {
      // fall through
    }
    return {
      ok: true,
      image: mockup === 'phone' ? 'mockup' : sourceUrl ? 'loaded' : 'fallback',
    };
  } catch (err) {
    const stderr = err && err.stderr ? String(err.stderr).slice(-400) : '';
    throw new Error(
      `Branded ${platform} image render failed${stderr ? `: ${stderr.trim()}` : ''}`
    );
  }
}

export async function composeDraftImage(id, { upload = false, platforms } = {}) {
  let store = readContent();
  let draft = requireDraft(store, id);
  if (draft.status === 'published') {
    throw new Error('Published drafts are locked');
  }
  const requestedPlatforms = Array.isArray(platforms) && platforms.length
    ? PLATFORM_KEYS.filter((platform) => platforms.includes(platform))
    : PLATFORM_KEYS.slice();
  if (!requestedPlatforms.length) {
    throw new Error('Choose at least one platform image to compose');
  }

  // Legacy fallback for older drafts without a stored article image.
  if (!draft.articleImageUrl && draft.source && draft.source.url) {
    const preview = await fetchArticlePreview(draft.source.url);
    if (preview && preview.imageUrl) {
      draft.articleImageUrl = preview.imageUrl;
      draft.updatedAt = nowIso();
      store.drafts = (store.drafts || []).map((item) => (item.id === id ? draft : item));
      writeContent(store);
    }
  }

  ensureMediaDir();
  const zhCopy = effectiveImageCopy(draft);
  const enCopy = effectiveEnglishImageCopy(draft);
  const safeId = draft.id.replace(/[^a-zA-Z0-9_-]/g, '_');
  const outputs = {};
  const warnings = [];

  for (const platform of requestedPlatforms) {
    const spec = IMAGE_SPECS[platform];
    const copy = platformImageCopy(draft, platform);
    const isMockup = effectiveMockup(copy.mockup) === 'phone';
    const sourceUrl = isMockup ? '' : getPlatformSourceImageUrl(draft, platform) || '';
    const inputKey = imageInputKey(platform, sourceUrl, copy);
    const outputFile = `${safeId}-${platform}.jpg`;
    const outputPath = path.join(MEDIA_DIR, outputFile);
    const rendered = await runComposeScript(sourceUrl, outputPath, platform, copy);
    const imageLoaded = rendered.image === 'loaded';
    const noImage = !isMockup && (!sourceUrl || !imageLoaded);
    if (!isMockup && sourceUrl && !imageLoaded) {
      warnings.push(`${platform}: source image failed to load, branded fallback used`);
    }

    let publicUrl = null;
    let uploadError = null;
    if (upload) {
      try {
        publicUrl = await uploadToCloudinary(outputPath, `${draft.id}-${platform}`);
      } catch (err) {
        uploadError = (err && err.message) || 'Cloudinary upload failed';
        warnings.push(`${platform}: ${uploadError}`);
      }
    }
    outputs[platform] = {
      file: outputFile,
      url: publicUrl,
      composedAt: nowIso(),
      width: spec.width,
      height: spec.height,
      sourceUrl: sourceUrl || null,
      mockup: isMockup ? 'phone' : null,
      imageLoaded,
      noImage,
      inputKey,
      uploadedAt: publicUrl ? nowIso() : null,
      uploadError,
    };
  }

  // Re-read so edits made while the images were rendering are not lost.
  store = readContent();
  draft = requireDraft(store, id);
  const currentCopy = draft.imageCopy || {};
  const currentEnCopy = draft.imageCopyEn || {};
  draft.imageCopy = {
    kicker: cleanOneLine(currentCopy.kicker, 60) || zhCopy.kicker,
    headline: cleanOneLine(currentCopy.headline, 80) || zhCopy.headline,
    serviceLine: cleanOneLine(currentCopy.serviceLine, 36) || zhCopy.serviceLine,
    threadsPrompt: cleanOneLine(currentCopy.threadsPrompt, 60) || zhCopy.threadsPrompt,
    question:
      currentCopy.question !== undefined
        ? cleanOneLine(currentCopy.question, 60)
        : zhCopy.question,
    topicIcon: TOPIC_ICONS.includes(currentCopy.topicIcon)
      ? currentCopy.topicIcon
      : zhCopy.topicIcon || 'general',
    theme: IMAGE_THEMES.includes(currentCopy.theme)
      ? currentCopy.theme
      : zhCopy.theme || 'insight',
    focalPoint: sanitizeFocalPoint(currentCopy.focalPoint || zhCopy.focalPoint || ''),
    mockup:
      currentCopy.mockup !== undefined
        ? effectiveMockup(currentCopy.mockup)
        : effectiveMockup(zhCopy.mockup),
    badges:
      currentCopy.badges !== undefined
        ? sanitizeBadges(currentCopy.badges)
        : sanitizeBadges(zhCopy.badges),
  };
  draft.imageCopyEn = {
    kicker: cleanOneLine(currentEnCopy.kicker, 60) || enCopy.kicker,
    headline: cleanOneLine(currentEnCopy.headline, 140) || enCopy.headline,
    badges:
      currentEnCopy.badges !== undefined
        ? sanitizeBadges(currentEnCopy.badges)
        : sanitizeBadges(enCopy.badges),
  };
  draft.platformImages = { ...(draft.platformImages || {}), ...outputs };
  const igImage = draft.platformImages.instagram;
  const firstImage =
    igImage && igImage.file
      ? igImage
      : draft.platformImages[requestedPlatforms[0]];
  if (firstImage && firstImage.file) {
    draft.localImageFile = firstImage.file;
    draft.composedAt = firstImage.composedAt;
    draft.imageSourceUrl = firstImage.sourceUrl || null;
    draft.composedImageUrl = firstImage.url || null;
  }
  draft.updatedAt = nowIso();
  store.drafts = (store.drafts || []).map((item) => (item.id === id ? draft : item));
  writeContent(store);

  const previewUrls = {};
  const publicUrls = {};
  requestedPlatforms.forEach((platform) => {
    const image = draft.platformImages[platform] || {};
    if (image.file) {
      previewUrls[platform] = `/api/console/media?file=${encodeURIComponent(
        image.file
      )}&v=${encodeURIComponent(image.composedAt || '')}`;
    }
    publicUrls[platform] = image.url || null;
  });
  const firstPlatform = requestedPlatforms.find((platform) => previewUrls[platform]);
  const warning = warnings.length ? warnings.join('; ') : null;

  return {
    draft,
    previewUrl: (firstPlatform && previewUrls[firstPlatform]) || null,
    previewUrls,
    publicUrl: draft.composedImageUrl || null,
    publicUrls,
    warning,
    imageSpecs: IMAGE_SPECS,
    uploaded: Boolean(upload),
    state: getContentState(),
  };
}

export async function swapDraftImage(id, { platform, imageUrl } = {}) {
  const key = String(platform || '').toLowerCase();
  if (!PLATFORM_KEYS.includes(key)) {
    throw new Error('Choose a platform image to change');
  }
  const store = readContent();
  const draft = requireDraft(store, id);
  if (draft.status === 'published') {
    throw new Error('Published drafts are locked');
  }
  if (draft.results && draft.results[key] && draft.results[key].ok) {
    throw new Error(`${PLATFORM_LABELS[key]} has already been published and cannot be changed`);
  }
  const value = cleanString(imageUrl, 1000).trim();
  if (value && !validHttpUrl(value)) {
    throw new Error('Image URL must be public http(s)');
  }
  draft.platformSourceImages = {
    ...(draft.platformSourceImages || {}),
    [key]: value,
  };
  // Image swap is the manual preview check step: keep approval state so a
  // prepared/scheduled post can still publish after the image is corrected.
  draft.updatedAt = nowIso();
  const nextStore = {
    ...store,
    drafts: (store.drafts || []).map((item) => (item.id === id ? draft : item)),
  };
  writeContent(nextStore);
  const composed = await composeDraftImage(id, { upload: false, platforms: [key] });
  return {
    ...composed,
    swappedPlatform: key,
    message: `${PLATFORM_LABELS[key]} image updated (local preview only).`,
  };
}

async function ensurePublishImages(id, selected) {
  let draft = requireDraft(readContent(), id);
  const override = draft.imageUrl && validHttpUrl(draft.imageUrl) ? draft.imageUrl : null;
  if (override) {
    const images = {};
    selected.forEach((platform) => {
      images[platform] = override;
    });
    return { draft, images, imageError: null, missingImageOnly: false };
  }

  const images = {};
  const missing = [];
  const warnings = [];

  for (const platform of selected) {
    const sourceUrl = getPlatformSourceImageUrl(draft, platform) || '';
    const copy = platformImageCopy(draft, platform);
    const key = imageInputKey(platform, sourceUrl, copy);
    const existing = draft.platformImages && draft.platformImages[platform];

    if (existing && existing.url && existing.inputKey === key) {
      images[platform] = existing.url;
      continue;
    }

    if (existing && existing.file && existing.inputKey === key) {
      const filePath = path.join(MEDIA_DIR, path.basename(existing.file));
      if (fs.existsSync(filePath)) {
        try {
          const url = await uploadToCloudinary(filePath, `${draft.id}-${platform}`);
          const freshStore = readContent();
          const freshDraft = requireDraft(freshStore, id);
          freshDraft.platformImages = {
            ...(freshDraft.platformImages || {}),
            [platform]: {
              ...existing,
              url,
              uploadedAt: nowIso(),
              uploadError: null,
            },
          };
          if (platform === 'instagram') freshDraft.composedImageUrl = url;
          freshDraft.updatedAt = nowIso();
          freshStore.drafts = (freshStore.drafts || []).map((item) =>
            item.id === id ? freshDraft : item
          );
          writeContent(freshStore);
          draft = freshDraft;
          images[platform] = url;
          continue;
        } catch (err) {
          const message = (err && err.message) || 'Cloudinary upload failed';
          warnings.push(`${platform}: ${message}`);
          images[platform] = null;
          continue;
        }
      }
    }

    missing.push(platform);
  }

  if (missing.length) {
    try {
      const composed = await composeDraftImage(id, { upload: true, platforms: missing });
      draft = composed.draft;
      if (composed.warning) warnings.push(composed.warning);
      missing.forEach((platform) => {
        const image = draft.platformImages && draft.platformImages[platform];
        images[platform] = (image && image.url) || null;
      });
    } catch (err) {
      warnings.push((err && err.message) || 'Branded image creation failed');
      missing.forEach((platform) => {
        if (!images[platform]) images[platform] = null;
      });
    }
  }

  return {
    draft,
    images,
    imageError: warnings.length ? warnings.join('; ') : null,
    missingImageOnly: false,
  };
}

export async function publishDraft(id, { platforms, force = false, triggeredBy = 'manual' } = {}) {
  let store = readContent();
  let draft = requireDraft(store, id);
  if (draft.status === 'published') {
    throw new Error('This draft is already published');
  }
  if (!draft.approved) {
    throw new Error('Approve the draft before publishing');
  }

  const requested = Array.isArray(platforms)
    ? platforms.map((value) => String(value).toLowerCase()).filter((value) => PLATFORM_KEYS.includes(value))
    : [];
  const enabled = PLATFORM_KEYS.filter((platform) => draft.platforms && draft.platforms[platform]);
  const selected = requested.length ? requested : enabled;
  if (!selected.length) throw new Error('Select at least one platform');

  const imagePlan = await ensurePublishImages(id, selected);
  draft = imagePlan.draft;

  const captions = draft.captions || {};
  const results = [];
  const nextResults = { ...(draft.results || {}) };

  for (const platform of selected) {
    const label = PLATFORM_LABELS[platform];
    const existing = nextResults[platform];
    if (!force && existing && existing.ok) {
      results.push({ ...existing, skipped: true });
      continue;
    }

    const text = cleanString(captions[platform], 5000).trim();
    const platformImage = imagePlan.images[platform] || null;
    const imageBlocked = !platformImage && (platform === 'instagram' || !imagePlan.missingImageOnly);
    let result;
    if (!text) {
      result = {
        platform,
        label,
        ok: false,
        error: `${label} caption is empty`,
        imageUrl: platformImage,
        at: nowIso(),
      };
    } else if (imageBlocked) {
      result = {
        platform,
        label,
        ok: false,
        error:
          platform === 'instagram' && !imagePlan.imageError
            ? 'Instagram requires a public image URL'
            : `Branded image failed: ${imagePlan.imageError || 'No public image URL'}`,
        imageUrl: null,
        at: nowIso(),
      };
    } else {
      const conn = getConnection(platform);
      if (!conn || !conn.accountId || !conn.accessToken) {
        result = {
          platform,
          label,
          ok: false,
          error: `${label} is not connected`,
          imageUrl: platformImage,
          at: nowIso(),
        };
      } else {
        try {
          let published;
          if (platform === 'instagram') {
            published = await publishInstagram({
              accountId: conn.accountId,
              token: conn.accessToken,
              imageUrl: platformImage,
              caption: text,
            });
          } else if (platform === 'threads') {
            published = await publishThreads({
              accountId: conn.accountId,
              token: conn.accessToken,
              imageUrl: platformImage || undefined,
              text,
            });
          } else {
            published = await publishLinkedIn({
              accountId: conn.accountId,
              token: conn.accessToken,
              imageUrl: platformImage || undefined,
              text,
            });
          }
          result = {
            platform,
            label,
            ok: true,
            live: published && published.live === true ? true : null,
            verifiedAt: (published && published.verifiedAt) || null,
            id: (published && published.id) || null,
            permalink: (published && published.permalink) || null,
            imageUrl: platformImage || null,
            at: nowIso(),
          };
        } catch (err) {
          result = {
            platform,
            label,
            ok: false,
            imageUrl: platformImage || null,
            error: (err && err.message) || 'Publish failed',
            at: nowIso(),
          };
        }
      }
    }
    nextResults[platform] = result;
    results.push(result);

    // Persist after each platform so a crash never loses a successful post id.
    store = readContent();
    draft = requireDraft(store, id);
    draft.results = { ...nextResults };
    draft.updatedAt = nowIso();
    store.drafts = store.drafts.map((item) => (item.id === id ? draft : item));
    writeContent(store);
  }

  store = readContent();
  draft = requireDraft(store, id);
  draft.results = nextResults;

  const enabledResults = enabled.map((platform) => nextResults[platform]).filter(Boolean);
  const allEnabledOk =
    enabled.length > 0 && enabledResults.length === enabled.length && enabledResults.every((item) => item.ok);
  const anyOk = selected.some((platform) => nextResults[platform] && nextResults[platform].ok);

  if (allEnabledOk) {
    draft.status = 'published';
    draft.publishedAt = draft.publishedAt || nowIso();
    draft.scheduledAt = null;
  } else if (anyOk) {
    draft.status = 'partial';
    draft.scheduledAt = null;
  } else {
    draft.status = 'failed';
    draft.scheduledAt = null;
  }
  draft.updatedAt = nowIso();
  store.drafts = store.drafts.map((item) => (item.id === id ? draft : item));
  writeContent(store);

  const entryImageUrl =
    selected.map((platform) => imagePlan.images[platform]).find(Boolean) ||
    draft.imageUrl ||
    '';
  const historyEntry = addHistory({
    draftId: draft.id,
    draftTitle: draft.source && draft.source.title ? draft.source.title : 'Draft',
    caption:
      captions.linkedin || captions.threads || captions.instagram || '',
    imageUrl: entryImageUrl,
    images: imagePlan.images,
    platforms: selected,
    results,
    triggeredBy,
  });

  return {
    draft,
    results,
    entry: historyEntry,
    history: getHistory(),
    state: getContentState(),
  };
}

function applyLiveVerification(result, verification, checkedAt) {
  if (verification.live) {
    return {
      ...result,
      ok: true,
      live: true,
      verifiedAt: checkedAt,
      verifyError: null,
      permalink: verification.permalink || result.permalink || null,
      timestamp: verification.timestamp || result.timestamp || null,
    };
  }
  return {
    ...result,
    ok: false,
    live: false,
    verifiedAt: checkedAt,
    verifyError: verification.error || 'Not found on live platform',
    error: verification.error || 'Not live on platform',
    previousPermalink: result.permalink || null,
    permalink: null,
  };
}

export async function verifyPublishedDrafts({ draftId } = {}) {
  const checkedAt = nowIso();
  const cache = new Map();

  const verifyResult = async (result) => {
    if (!result || !result.ok) return null;
    const platform = result.platform;
    if (platform !== 'instagram' && platform !== 'threads') return null;
    if (!result.id) {
      const missingKey = `${platform}:no-id`;
      if (!cache.has(missingKey)) {
        cache.set(missingKey, {
          live: false,
          error: `${PLATFORM_LABELS[platform]} result has no media ID to verify`,
        });
      }
      return cache.get(missingKey);
    }
    const key = `${platform}:${result.id}`;
    if (!cache.has(key)) {
      const conn = getConnection(platform);
      if (!conn || !conn.accountId || !conn.accessToken) {
        cache.set(key, { live: false, error: `${PLATFORM_LABELS[platform]} is not connected` });
      } else {
        try {
          const verified = await verifyPublishedMedia(platform, conn, result.id, { attempts: 1 });
          cache.set(key, { ...verified, live: true });
        } catch (err) {
          cache.set(key, {
            live: false,
            error: (err && err.message) || `${PLATFORM_LABELS[platform]} post is not live`,
          });
        }
      }
    }
    return cache.get(key);
  };

  const content = readContent();
  let draftsUpdated = 0;
  for (const draft of content.drafts || []) {
    if (draftId && draft.id !== draftId) continue;
    const currentResults = draft.results || {};
    const nextResults = { ...currentResults };
    let changed = false;
    for (const platform of Object.keys(currentResults)) {
      const result = currentResults[platform];
      const verification = await verifyResult({ ...result, platform });
      if (!verification) continue;
      const updated = applyLiveVerification({ ...result, platform }, verification, checkedAt);
      if (JSON.stringify(updated) !== JSON.stringify({ ...result, platform })) {
        nextResults[platform] = updated;
        changed = true;
      }
    }
    if (!changed) continue;
    const enabled = PLATFORM_KEYS.filter((platform) => draft.platforms && draft.platforms[platform]);
    const enabledResults = enabled.map((platform) => nextResults[platform]).filter(Boolean);
    const allEnabledOk =
      enabled.length > 0 &&
      enabledResults.length === enabled.length &&
      enabledResults.every((item) => item.ok);
    const anyOk = Object.values(nextResults).some((item) => item && item.ok);
    draft.results = nextResults;
    draft.status = allEnabledOk ? 'published' : anyOk ? 'partial' : 'failed';
    draft.verifiedAt = checkedAt;
    draft.updatedAt = checkedAt;
    if (!allEnabledOk) {
      draft.publishedAt = null;
      draft.scheduledAt = null;
      if (draft.status === 'failed') {
        draft.approved = false;
        draft.approvedAt = null;
      }
    }
    draftsUpdated += 1;
  }
  if (draftsUpdated) writeContent(content);

  let historyUpdated = 0;
  const historyUpdates = new Map();
  for (const entry of getHistory()) {
    const currentResults = Array.isArray(entry.results) ? entry.results : [];
    const nextResults = [];
    let changed = false;
    for (const result of currentResults) {
      const verification = await verifyResult(result);
      if (!verification) {
        nextResults.push(result);
        continue;
      }
      const updated = applyLiveVerification(result, verification, checkedAt);
      if (JSON.stringify(updated) !== JSON.stringify(result)) {
        nextResults.push(updated);
        changed = true;
      } else {
        nextResults.push(result);
      }
    }
    if (changed) {
      historyUpdates.set(entry.id, { ...entry, results: nextResults, verifiedAt: checkedAt });
    }
  }
  if (historyUpdates.size) {
    updateHistory((entry) => historyUpdates.get(entry.id) || entry);
    historyUpdated = historyUpdates.size;
  }

  const verifications = Array.from(cache.values());
  const liveCount = verifications.filter((item) => item.live).length;
  const notLiveCount = verifications.length - liveCount;
  const marked = draftsUpdated || historyUpdated;
  const summary =
    verifications.length === 0
      ? 'No successful published results left to verify.'
      : `Checked ${verifications.length} published media ID${verifications.length === 1 ? '' : 's'} ` +
        `against Instagram/Threads: ${liveCount} live, ${notLiveCount} not live.` +
        (notLiveCount && marked ? ' Marked false results as not published.' : '');

  return {
    ok: true,
    checked: verifications.length,
    live: liveCount,
    notLive: notLiveCount,
    draftsUpdated,
    historyUpdated,
    summary,
    state: getContentState(),
    history: getHistory(),
  };
}

export async function runDueDrafts({ now } = {}) {
  const checkAt = now ? new Date(now) : new Date();
  if (Number.isNaN(checkAt.getTime())) throw new Error('Invalid worker time');
  const store = readContent();
  const due = (store.drafts || [])
    .filter(
      (draft) =>
        draft.status === 'scheduled' &&
        draft.approved &&
        draft.scheduledAt &&
        new Date(draft.scheduledAt).getTime() <= checkAt.getTime()
    )
    .sort((a, b) => String(a.scheduledAt).localeCompare(String(b.scheduledAt)))
    .slice(0, 10);

  const processed = [];
  for (const draft of due) {
    try {
      const result = await publishDraft(draft.id, { triggeredBy: 'worker' });
      processed.push({
        id: draft.id,
        ok: result.draft.status === 'published',
        status: result.draft.status,
        results: result.results.map((item) => ({
          platform: item.platform,
          ok: item.ok,
          error: item.error || null,
        })),
      });
    } catch (err) {
      processed.push({
        id: draft.id,
        ok: false,
        status: 'error',
        error: (err && err.message) || 'Worker publish failed',
      });
    }
  }

  const finishedAt = nowIso();
  const current = readContent();
  current.meta = {
    ...(current.meta || {}),
    lastWorkerCheckAt: finishedAt,
    lastWorkerResult: {
      at: finishedAt,
      due: due.length,
      processed,
    },
  };
  writeContent(current);

  return {
    ok: true,
    checkedAt: finishedAt,
    due: due.length,
    processed,
    state: getContentState(),
  };
}

export { PLATFORM_KEYS, PLATFORM_LABELS };
