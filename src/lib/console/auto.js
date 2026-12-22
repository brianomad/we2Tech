import { getConnection } from './store';
import { readContent, updateContent } from './content-store';
import {
  PLATFORM_KEYS,
  composeDraftImage,
  createDraft,
  deleteDraft,
  fetchSourcesIntoStore,
  getContentState,
  publishDraft,
  rewriteDraft,
  updateDraft,
} from './content';

const SOURCE_PRIORITY = {
  we2tech: 7,
  'meta-developers': 5,
  techcrunch: 4,
  'the-verge': 4,
  'google-news-ai-apps': 4,
  'google-news-hk-tech': 4,
  'google-news-mobile-apps': 3,
  'google-news-iot': 3,
  'linkedin-engineering': 3,
  'github-trending': 3,
  'product-hunt': 2,
  'hacker-news': 2,
};

const POSITIVE_KEYWORDS = [
  'ai',
  'artificial intelligence',
  'machine learning',
  'software',
  'app',
  'apps',
  'application',
  'web',
  'website',
  'mobile',
  'developer',
  'engineering',
  'cloud',
  'api',
  'data',
  'database',
  'security',
  'privacy',
  'startup',
  'business',
  'platform',
  'product',
  'design',
  'ux',
  'ui',
  'hong kong',
  'technology',
  'tech',
  'digital',
  'automation',
  'ecommerce',
  'e-commerce',
  'payment',
  'payments',
  'marketplace',
  'booking',
  'saas',
  'code',
  'open source',
  'react',
  'next.js',
  'nextjs',
  'iot',
  'hardware',
  'chip',
  'chips',
  'robot',
  'robotics',
  'programming',
  'it ',
  'consulting',
  'outsourcing',
  'system',
  'system',
  '程式',
  '開發',
  '科技',
  '軟件',
  '軟體',
  '應用',
  '數碼',
  '平台',
  '系統',
  '人工智能',
  '物聯網',
  '流動',
  '網站',
  '電商',
  '支付',
  '創業',
  '企業',
];

const NEGATIVE_KEYWORDS = [
  'movie',
  'film',
  'tv series',
  'snl',
  'celebrity',
  'gift guide',
  'holiday gift',
  'headphones',
  'album',
  'music festival',
  'dating app',
  'astrology',
  'horoscope',
  'sports',
  'recipe',
  'travel guide',
  'fashion',
  'box office',
];

function nowIso() {
  return new Date().toISOString();
}

function normalizeUrl(raw) {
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

function updateMeta(patch) {
  updateContent((store) => {
    store.meta = { ...(store.meta || {}), ...patch };
    return store;
  });
}

function setAutoMeta(patch) {
  updateContent((store) => {
    const current = store.meta || {};
    const auto = current.auto && typeof current.auto === 'object' ? current.auto : {};
    store.meta = { ...current, auto: { ...auto, ...patch } };
    return store;
  });
}

function recordSkipped(url, reason) {
  const normalized = normalizeUrl(url);
  if (!normalized) return;
  updateContent((store) => {
    const current = store.meta || {};
    const list = Array.isArray(current.autoSkipped) ? current.autoSkipped.slice() : [];
    const next = [
      { url: normalized, reason: String(reason || 'Skipped').slice(0, 300), at: nowIso() },
      ...list.filter((entry) => entry && entry.url !== normalized),
    ].slice(0, 80);
    store.meta = { ...current, autoSkipped: next };
    return store;
  });
}

function getLastSuccessAt(store) {
  let latest = 0;
  (store.drafts || []).forEach((draft) => {
    if (draft.publishedAt) {
      const time = Date.parse(draft.publishedAt);
      if (!Number.isNaN(time)) latest = Math.max(latest, time);
    }
    Object.keys(draft.results || {}).forEach((platform) => {
      const result = draft.results[platform];
      if (result && result.ok && result.at) {
        const time = Date.parse(result.at);
        if (!Number.isNaN(time)) latest = Math.max(latest, time);
      }
    });
  });
  return latest || null;
}

const AUTO_THEMES = ['project', 'insight', 'tip'];

function hktParts(date) {
  const shifted = new Date(date.getTime() + 8 * 3600000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    date: shifted.getUTCDate(),
    day: shifted.getUTCDay(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
  };
}

function themeForDay(day) {
  if (day === 1) return 'project';
  if (day === 5) return 'tip';
  return 'insight';
}

function parseAutoSlots(raw) {
  const slots = [];
  String(raw || '')
    .split(';')
    .forEach((part) => {
      const trimmed = part.trim();
      if (!trimmed) return;
      const at = trimmed.lastIndexOf('@');
      if (at <= 0) return;
      const daysPart = trimmed.slice(0, at).trim();
      const timePart = trimmed.slice(at + 1).trim();
      const timePieces = timePart.split(':').map((value) => Number(value));
      const hour = timePieces[0];
      const minute = timePieces.length > 1 ? timePieces[1] : 0;
      if (
        !Number.isInteger(hour) ||
        hour < 0 ||
        hour > 23 ||
        !Number.isInteger(minute) ||
        minute < 0 ||
        minute > 59
      ) {
        return;
      }
      daysPart.split(',').forEach((dayToken) => {
        let day = Number(dayToken.trim());
        if (!Number.isFinite(day)) return;
        if (day === 7) day = 0;
        if (day < 0 || day > 6) return;
        slots.push({ day, hour, minute });
      });
    });
  return slots;
}

function slotOccurrenceUtc(slot, year, month, date) {
  return new Date(Date.UTC(year, month, date, slot.hour - 8, slot.minute, 0, 0));
}

function evaluateAutoSlots(checkAt, slots, graceMinutes) {
  const hkt = hktParts(checkAt);
  const due = [];
  let next = null;
  for (let offset = 0; offset < 15; offset += 1) {
    const dayDate = new Date(Date.UTC(hkt.year, hkt.month, hkt.date + offset));
    const year = dayDate.getUTCFullYear();
    const month = dayDate.getUTCMonth();
    const date = dayDate.getUTCDate();
    const day = dayDate.getUTCDay();
    slots
      .filter((slot) => slot.day === day)
      .forEach((slot) => {
        const at = slotOccurrenceUtc(slot, year, month, date);
        const ms = at.getTime();
        if (ms > checkAt.getTime()) {
          if (!next || ms < next.at.getTime()) next = { at, slot };
        } else if (checkAt.getTime() - ms <= graceMinutes * 60000) {
          due.push({ at, slot });
        }
      });
  }
  due.sort((a, b) => a.at.getTime() - b.at.getTime());
  return { due, next };
}

function countAutoPublishesSince(store, sinceMs) {
  const ids = new Set();
  (store.drafts || []).forEach((draft) => {
    if (!draft.auto) return;
    let ok = false;
    Object.keys(draft.results || {}).forEach((platform) => {
      const result = draft.results[platform];
      if (result && result.ok && result.at && Date.parse(result.at) >= sinceMs) ok = true;
    });
    if (ok) ids.add(draft.id);
  });
  return ids.size;
}

function scoreCandidate(item, checkAt, theme) {
  const text = `${item.title || ''} ${item.summary || ''}`.toLowerCase();
  if (!text.trim()) return -1;
  if (NEGATIVE_KEYWORDS.some((word) => text.includes(word)) && item.sourceId !== 'we2tech') {
    return -1;
  }
  const isOwnSite = item.sourceId === 'we2tech';
  if (theme === 'project' && !isOwnSite) return -1;
  if (theme === 'insight' && isOwnSite) return -1;
  if (!isOwnSite && !POSITIVE_KEYWORDS.some((word) => text.includes(word))) {
    return -1;
  }

  const maxAgeHours = Math.max(1, Number(process.env.CONSOLE_AUTO_MAX_AGE_HOURS || 168));
  if (item.publishedAt) {
    const time = Date.parse(item.publishedAt);
    if (!Number.isNaN(time)) {
      const ageHours = (checkAt.getTime() - time) / 3600000;
      if (ageHours > maxAgeHours) return -1;
    }
  }

  let score = SOURCE_PRIORITY[item.sourceId] || 1;
  if (item.imageUrl) score += 4;
  if ((item.summary || '').length > 80) score += 1;
  if (item.publishedAt) {
    const time = Date.parse(item.publishedAt);
    if (!Number.isNaN(time)) {
      const ageHours = Math.max(0, (checkAt.getTime() - time) / 3600000);
      if (ageHours <= 24) score += 3;
      else if (ageHours <= 72) score += 2;
      else if (ageHours <= 168) score += 1;
    }
  } else if (isOwnSite) {
    score += 1;
  }

  if (theme === 'project') {
    const url = String(item.url || '');
    if (isOwnSite && /\/cases\/projects\//.test(url)) score += 35;
    else if (isOwnSite && /\/(about|team)/.test(url)) score += 18;
    else if (isOwnSite) score += 8;
  } else if (theme === 'tip') {
    const url = String(item.url || '');
    if (isOwnSite && /\/faq/.test(url)) score += 30;
    else if (isOwnSite && /\/services\/|\/it-consulting|\/it-outsourcing/.test(url)) score += 35;
    else if (isOwnSite && /\/blog\//.test(url)) score += 22;
    else if (isOwnSite) score += 8;
    else if (/how to|guide|tips|checklist|faq|教學|指南|貼士|步驟|攻略/.test(text)) score += 10;
    else score -= 12;
  } else {
    if (!isOwnSite) score += 12;
  }
  return score;
}

function rankCandidates(store, checkAt, theme) {
  const usedUrls = new Set();
  (store.drafts || []).forEach((draft) => {
    const url = draft && draft.source ? normalizeUrl(draft.source.url) : '';
    if (url) usedUrls.add(url);
  });
  const skipped = Array.isArray((store.meta || {}).autoSkipped)
    ? store.meta.autoSkipped
    : [];
  skipped.forEach((entry) => {
    const url = entry && entry.url ? normalizeUrl(entry.url) : '';
    if (url) usedUrls.add(url);
  });

  return (store.items || [])
    .filter((item) => {
      const url = normalizeUrl(item.url);
      if (!url || usedUrls.has(url)) return false;
      return scoreCandidate(item, checkAt, theme) > 0;
    })
    .map((item) => ({ item, score: scoreCandidate(item, checkAt, theme) }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const aTime = a.item.publishedAt ? Date.parse(a.item.publishedAt) : 0;
      const bTime = b.item.publishedAt ? Date.parse(b.item.publishedAt) : 0;
      if (bTime !== aTime) return bTime - aTime;
      return String(a.item.id).localeCompare(String(b.item.id));
    })
    .map((entry) => entry.item);
}

function connectedPlatforms() {
  const platforms = {};
  PLATFORM_KEYS.forEach((platform) => {
    const conn = getConnection(platform);
    platforms[platform] = Boolean(conn && conn.accountId && conn.accessToken);
  });
  return platforms;
}

function isMissingImageError(message) {
  return /no article image/i.test(String(message || ''));
}

const AUTO_MAX_ATTEMPTS = 3;
const TEAM_PROCESS_ANGLES = [
  {
    title: 'How we work: small senior teams and short feedback loops',
    url: 'https://we2tech.pro/about',
    summary:
      'we2Tech works in small senior teams with short feedback loops and clear written decisions. You talk directly to the people building the product, not an account manager.',
  },
  {
    title: 'What we build: apps, web platforms and connected systems',
    url: 'https://we2tech.pro/about',
    summary:
      'From a first prototype to systems that support daily operations, we2Tech designs, builds and runs mobile apps, web platforms, connected hardware and IT systems.',
  },
  {
    title: 'Working with a Hong Kong software team you can talk to',
    url: 'https://we2tech.pro/about',
    summary:
      'we2Tech is a Hong Kong-based development team in Cheung Sha Wan, working with founders and operations teams across Asia, Europe and North America.',
  },
];

function padTwo(value) {
  return String(value).padStart(2, '0');
}

function hktDateKey(date) {
  const hkt = hktParts(date);
  return `${hkt.year}-${padTwo(hkt.month + 1)}-${padTwo(hkt.date)}`;
}

function slotKeyFor(entry) {
  return `${hktDateKey(entry.at)}T${padTwo(entry.slot.hour)}:${padTwo(entry.slot.minute)}`;
}

function parsePlatformTimes(raw) {
  const times = {};
  String(raw || '')
    .split(/[;,]/)
    .forEach((part) => {
      const trimmed = part.trim();
      if (!trimmed) return;
      const at = trimmed.lastIndexOf('@');
      if (at <= 0) return;
      const platform = trimmed.slice(0, at).trim().toLowerCase();
      if (!PLATFORM_KEYS.includes(platform)) return;
      const pieces = trimmed
        .slice(at + 1)
        .trim()
        .split(':')
        .map((value) => Number(value));
      const hour = pieces[0];
      const minute = pieces.length > 1 ? pieces[1] : 0;
      if (
        !Number.isInteger(hour) ||
        hour < 0 ||
        hour > 23 ||
        !Number.isInteger(minute) ||
        minute < 0 ||
        minute > 59
      ) {
        return;
      }
      times[platform] = { hour, minute };
    });
  return times;
}

function buildPlatformPublishTimes(slotEntry, enabledPlatforms, platformTimes) {
  const hkt = hktParts(slotEntry.at);
  const times = {};
  enabledPlatforms.forEach((platform) => {
    const time = platformTimes[platform] || {
      hour: slotEntry.slot.hour,
      minute: slotEntry.slot.minute,
    };
    const due = new Date(
      Date.UTC(hkt.year, hkt.month, hkt.date, time.hour - 8, time.minute, 0, 0)
    );
    times[platform] = due.toISOString();
  });
  return times;
}

function evaluatePendingAutoDraft(draft, checkAt, graceMs) {
  const times = (draft.autoPublish && draft.autoPublish.times) || {};
  const results = draft.results || {};
  const attempts = draft.autoAttempts || {};
  const nowMs = checkAt.getTime();
  const dueNow = [];
  const future = [];
  const done = [];
  const exhausted = [];
  const expired = [];
  Object.keys(times).forEach((platform) => {
    const dueMs = Date.parse(times[platform]);
    if (Number.isNaN(dueMs)) return;
    if (results[platform] && results[platform].ok) {
      done.push(platform);
      return;
    }
    if ((Number(attempts[platform]) || 0) >= AUTO_MAX_ATTEMPTS) {
      exhausted.push(platform);
      return;
    }
    if (nowMs < dueMs) {
      future.push({ platform, at: times[platform], ms: dueMs });
      return;
    }
    if (nowMs - dueMs > graceMs) {
      expired.push(platform);
      return;
    }
    dueNow.push({ platform, at: times[platform], ms: dueMs });
  });
  dueNow.sort((a, b) => a.ms - b.ms);
  future.sort((a, b) => a.ms - b.ms);
  return { dueNow, future, done, exhausted, expired };
}

function findPendingAutoDraft(store) {
  return (
    (store.drafts || [])
      .filter(
        (draft) =>
          draft &&
          draft.auto &&
          draft.autoPublish &&
          draft.autoPublish.times &&
          !draft.autoPublish.done &&
          draft.status !== 'published'
      )
      .sort(
        (a, b) =>
          Date.parse(a.autoRunAt || a.createdAt || 0) -
          Date.parse(b.autoRunAt || b.createdAt || 0)
      )[0] || null
  );
}

function markAutoPublishDone(id) {
  updateContent((store) => {
    const target = (store.drafts || []).find((draft) => draft.id === id);
    if (target && target.autoPublish) {
      target.autoPublish = { ...target.autoPublish, done: true };
      target.updatedAt = nowIso();
    }
    return store;
  });
}

function teamProcessFallbackItem(checkAt) {
  const hkt = hktParts(checkAt);
  const monday = new Date(
    Date.UTC(hkt.year, hkt.month, hkt.date - ((hkt.day + 6) % 7))
  );
  const week = Math.floor(monday.getTime() / (7 * 86400000));
  const angle = TEAM_PROCESS_ANGLES[Math.abs(week) % TEAM_PROCESS_ANGLES.length];
  return {
    id: `team-process-${hktDateKey(checkAt)}`,
    title: angle.title,
    url: angle.url,
    summary: angle.summary,
    sourceName: 'we2Tech',
    category: 'Team & process',
    imageUrl: null,
    publishedAt: null,
    autoFallback: true,
    manual: {
      title: angle.title,
      url: angle.url,
      summary: angle.summary,
      publisher: 'we2Tech',
      category: 'Team & process',
      imageUrl: '',
    },
  };
}

async function publishAutoPlatforms(
  draft,
  platforms,
  { checkAt, theme, graceMs, fallbackNextEligibleAt, fetchResults }
) {
  const published = await publishDraft(draft.id, {
    platforms,
    triggeredBy: 'auto',
  });
  const resultByPlatform = {};
  (published.results || []).forEach((entry) => {
    resultByPlatform[entry.platform] = entry;
  });
  updateContent((store) => {
    const target = (store.drafts || []).find((item) => item.id === draft.id);
    if (target) {
      target.autoAttempts = { ...(target.autoAttempts || {}) };
      platforms.forEach((platform) => {
        const entry = resultByPlatform[platform];
        if (entry && !entry.ok) {
          target.autoAttempts[platform] = (Number(target.autoAttempts[platform]) || 0) + 1;
        }
      });
      target.updatedAt = nowIso();
    }
    return store;
  });
  const freshStore = readContent();
  const freshDraft = (freshStore.drafts || []).find((item) => item.id === draft.id) || published.draft;
  const pendingAfter = evaluatePendingAutoDraft(freshDraft, checkAt, graceMs);
  const nextEligibleAt = pendingAfter.dueNow.length
    ? checkAt.toISOString()
    : pendingAfter.future.length
    ? pendingAfter.future[0].at
    : fallbackNextEligibleAt || null;
  const resultSummary = (published.results || []).map((entry) => ({
    platform: entry.platform,
    ok: entry.ok,
    id: entry.id || null,
    permalink: entry.permalink || null,
    error: entry.error || null,
  }));
  const failed = resultSummary.filter((entry) => !entry.ok);
  setAutoMeta({
    lastCheckAt: checkAt.toISOString(),
    lastRunAt: nowIso(),
    lastSkipReason: null,
    lastError: failed.length
      ? {
          stage: 'publish-platform',
          message: failed
            .map((entry) => `${entry.platform}: ${entry.error || 'failed'}`)
            .join('; '),
          draftId: draft.id,
          at: nowIso(),
        }
      : null,
    lastResult: {
      status: freshDraft.status,
      at: nowIso(),
      draftId: freshDraft.id,
      title: (freshDraft.source && freshDraft.source.title) || '',
      sourceUrl: (freshDraft.source && freshDraft.source.url) || '',
      theme,
      platforms: resultSummary,
    },
    nextEligibleAt,
    fetchResults: Array.isArray(fetchResults) ? fetchResults : null,
  });
  return {
    ok: true,
    draft: freshDraft,
    results: published.results,
    state: getContentState(),
    nextEligibleAt,
  };
}

export async function runAutoPipeline({
  now,
  dryRun = false,
  force = false,
  theme: requestedTheme,
} = {}) {
  const checkAt = now ? new Date(now) : new Date();
  if (Number.isNaN(checkAt.getTime())) throw new Error('Invalid auto pipeline time');
  const checkIso = checkAt.toISOString();

  if (process.env.CONSOLE_AUTO_ENABLED !== 'true' && !dryRun) {
    return {
      ok: true,
      skipped: 'disabled',
      message: 'CONSOLE_AUTO_ENABLED is not true',
    };
  }

  const minIntervalHours = Math.max(
    0,
    Number(process.env.CONSOLE_AUTO_MIN_INTERVAL_HOURS || 12)
  );
  const forcedTheme = AUTO_THEMES.includes(String(requestedTheme || '').toLowerCase())
    ? String(requestedTheme).toLowerCase()
    : '';
  const hkt = hktParts(checkAt);
  let theme = forcedTheme || themeForDay(hkt.day);

  let store = readContent();
  const lastSuccessAt = getLastSuccessAt(store);
  const slots = parseAutoSlots(process.env.CONSOLE_AUTO_SLOTS || '');
  const graceMinutes = Math.max(
    5,
    Number(process.env.CONSOLE_AUTO_SLOT_GRACE_MINUTES || 120)
  );
  const graceMs = graceMinutes * 60000;
  const platformTimes = parsePlatformTimes(
    process.env.CONSOLE_AUTO_PLATFORM_TIMES || ''
  );
  const slotState = slots.length
    ? evaluateAutoSlots(checkAt, slots, graceMinutes)
    : { due: [], next: null };
  const nextPrepSlotAt = slotState.next ? slotState.next.at.toISOString() : null;

  // 1. Publish platforms whose staged time is due for an already-prepared post.
  if (!dryRun && !force) {
    let pendingDraft = findPendingAutoDraft(store);
    while (pendingDraft) {
      const pendingState = evaluatePendingAutoDraft(pendingDraft, checkAt, graceMs);
      if (pendingState.dueNow.length) {
        return publishAutoPlatforms(
          pendingDraft,
          pendingState.dueNow.map((entry) => entry.platform),
          {
            checkAt,
            theme: (pendingDraft.autoPublish && pendingDraft.autoPublish.theme) || theme,
            graceMs,
            fallbackNextEligibleAt: nextPrepSlotAt,
          }
        );
      }
      if (pendingState.future.length) {
        const nextEligibleAt = pendingState.future[0].at;
        setAutoMeta({
          lastCheckAt: checkIso,
          lastSkipReason: 'awaiting-platforms',
          nextEligibleAt,
          lastError: null,
        });
        return {
          ok: true,
          skipped: 'awaiting-platforms',
          draftId: pendingDraft.id,
          nextEligibleAt,
          message: `Waiting for scheduled platform time (${nextEligibleAt})`,
        };
      }
      markAutoPublishDone(pendingDraft.id);
      store = readContent();
      pendingDraft = findPendingAutoDraft(store);
    }
  }

  let dueSlot = null;
  if (slots.length && !dryRun && !force) {
    store = readContent();
    dueSlot = slotState.due.find((entry) => {
      const key = slotKeyFor(entry);
      return !(store.drafts || []).some(
        (draft) =>
          draft &&
          (draft.autoSlotKey === key ||
            (draft.autoPublish && draft.autoPublish.slotKey === key))
      );
    });
    if (!dueSlot) {
      const nextEligibleAt = nextPrepSlotAt;
      const reason = slotState.due.length ? 'slot-done' : 'off-slot';
      setAutoMeta({
        lastCheckAt: checkIso,
        lastSkipReason: reason,
        nextEligibleAt,
        minIntervalHours,
        lastResult: null,
        lastError: null,
        slotsConfigured: true,
      });
      return {
        ok: true,
        skipped: reason,
        nextEligibleAt,
        message: `Waiting for configured weekly slot${nextEligibleAt ? ` (${nextEligibleAt})` : ''}`,
      };
    }
    theme = forcedTheme || themeForDay(dueSlot.slot.day);
  }

  const maxPerWeek = Math.max(0, Number(process.env.CONSOLE_AUTO_MAX_PER_WEEK || 0));
  if (maxPerWeek > 0 && !dryRun && !force) {
    const recentCount = countAutoPublishesSince(store, checkAt.getTime() - 7 * 86400000);
    if (recentCount >= maxPerWeek) {
      setAutoMeta({
        lastCheckAt: checkIso,
        lastSkipReason: 'weekly-limit',
        maxPerWeek,
        recentAutoPublishes: recentCount,
        lastResult: null,
        lastError: null,
      });
      return {
        ok: true,
        skipped: 'weekly-limit',
        message: `Weekly auto publish limit reached (${recentCount}/${maxPerWeek})`,
      };
    }
  }

  if (!force && !dryRun && lastSuccessAt && minIntervalHours > 0) {
    const elapsedMs = checkAt.getTime() - lastSuccessAt;
    if (elapsedMs < minIntervalHours * 3600000) {
      const nextEligibleAt = new Date(
        lastSuccessAt + minIntervalHours * 3600000
      ).toISOString();
      setAutoMeta({
        lastCheckAt: checkIso,
        lastSkipReason: 'interval',
        nextEligibleAt,
        minIntervalHours,
        lastResult: null,
        lastError: null,
        theme,
      });
      return {
        ok: true,
        skipped: 'interval',
        nextEligibleAt,
        lastPublishedAt: new Date(lastSuccessAt).toISOString(),
        minIntervalHours,
      };
    }
  }

  const fetchMinutes = Math.max(0, Number(process.env.CONSOLE_AUTO_FETCH_MINUTES || 60));
  const lastFetchedAt = store.meta && store.meta.lastFetchedAt
    ? Date.parse(store.meta.lastFetchedAt)
    : 0;
  let fetchResults = null;
  if (
    !lastFetchedAt ||
    checkAt.getTime() - lastFetchedAt >= fetchMinutes * 60000 ||
    !(store.items || []).length
  ) {
    const configuredSources = String(process.env.CONSOLE_AUTO_SOURCE_IDS || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    const fetched = await fetchSourcesIntoStore({
      sourceIds: configuredSources.length ? configuredSources : undefined,
    });
    fetchResults = fetched.results;
    store = readContent();
  }

  let ranked = rankCandidates(store, checkAt, theme);
  let usedFallback = false;
  if (!ranked.length && theme === 'project') {
    ranked = [teamProcessFallbackItem(checkAt)];
    usedFallback = true;
  }
  if (!ranked.length) {
    setAutoMeta({
      lastCheckAt: checkIso,
      lastSkipReason: 'no-candidate',
      nextEligibleAt: null,
      minIntervalHours,
      theme,
      fetchResults: fetchResults
        ? fetchResults.map((result) => ({
            sourceId: result.sourceId,
            ok: result.ok,
            added: result.added,
            error: result.error || null,
          }))
        : null,
    });
    return {
      ok: true,
      skipped: 'no-candidate',
      message: 'No relevant unused source item is available',
      fetchResults,
    };
  }

  // Try at most 3 candidates, and only skip an item for missing images.
  // Transient failures (DeepSeek / Cloudinary / network) abort so the next
  // timer run can retry the same item instead of burning through the queue.
  const candidates = ranked.slice(0, 3);
  const platformConnections = connectedPlatforms();
  const connected = PLATFORM_KEYS.filter((platform) => platformConnections[platform]);
  if (!connected.length) {
    const message = 'No social platform is connected';
    setAutoMeta({ lastCheckAt: checkIso, lastSkipReason: 'not-connected', error: message });
    return { ok: true, skipped: 'not-connected', message };
  }

  let lastMissingImage = null;
  for (const item of candidates) {
    let draft = null;
    let stage = 'create-draft';
    try {
      const created =
        usedFallback && item.autoFallback
          ? await createDraft({ manual: item.manual, theme })
          : await createDraft({ itemId: item.id, theme });
      draft = created.draft;
      updateContent((current) => {
        const target = (current.drafts || []).find((entry) => entry.id === draft.id);
        if (target) {
          target.auto = true;
          target.autoRunAt = checkIso;
          target.updatedAt = nowIso();
        }
        return current;
      });

      stage = 'rewrite';
      const rewritten = await rewriteDraft(draft.id);
      draft = rewritten.draft;

      stage = 'compose-image';
      // Local previews only; Cloudinary upload happens in publishDraft right
      // before the post is actually published.
      const composed = await composeDraftImage(draft.id, { upload: false });
      draft = composed.draft;

      const platforms = {};
      PLATFORM_KEYS.forEach((platform) => {
        const caption = draft.captions && draft.captions[platform]
          ? String(draft.captions[platform]).trim()
          : '';
        platforms[platform] = Boolean(platformConnections[platform] && caption);
      });
      const enabledPlatforms = PLATFORM_KEYS.filter((platform) => platforms[platform]);
      if (!enabledPlatforms.length) {
        throw new Error('No connected platform has a caption');
      }
      const missingImages = enabledPlatforms.filter((platform) => {
        const image = draft.platformImages && draft.platformImages[platform];
        return !(
          (image && (image.file || image.url)) ||
          (draft.imageUrl && /^https?:\/\//i.test(draft.imageUrl))
        );
      });
      if (missingImages.length) {
        throw new Error(`Missing branded image preview for: ${missingImages.join(', ')}`);
      }

      if (dryRun) {
        const prepared = updateDraft(draft.id, { platforms });
        const result = {
          ok: true,
          dryRun: true,
          draft: prepared.draft,
          state: prepared.state,
          selectedPlatforms: enabledPlatforms,
        };
        setAutoMeta({
          lastCheckAt: checkIso,
          lastSkipReason: 'dry-run',
          lastError: null,
          theme,
          fetchResults: fetchResults
            ? fetchResults.map((entry) => ({
                sourceId: entry.sourceId,
                ok: entry.ok,
                added: entry.added,
                error: entry.error || null,
              }))
            : null,
        });
        return result;
      }

      stage = 'approve';
      const approved = updateDraft(draft.id, { platforms, approved: true });
      draft = approved.draft;

      const staged = Boolean(slots.length && dueSlot && !force);
      const slotKey = staged ? slotKeyFor(dueSlot) : null;
      const publishTimes = staged
        ? buildPlatformPublishTimes(dueSlot, enabledPlatforms, platformTimes)
        : Object.fromEntries(enabledPlatforms.map((platform) => [platform, checkIso]));
      updateContent((current) => {
        const target = (current.drafts || []).find((entry) => entry.id === draft.id);
        if (target) {
          target.autoSlotKey = slotKey;
          target.autoPublish = {
            slotKey,
            theme,
            times: publishTimes,
            done: !staged,
          };
          target.autoAttempts = {};
          target.updatedAt = nowIso();
        }
        return current;
      });
      if (!staged) {
        // Legacy/no-slot or forced run: publish every enabled platform now.
        const freshDraft =
          (readContent().drafts || []).find((entry) => entry.id === draft.id) || draft;
        const immediate = {...freshDraft, autoPublish: { ...(freshDraft.autoPublish || {}), done: false }};
        stage = 'publish';
        const published = await publishAutoPlatforms(
          immediate,
          enabledPlatforms,
          {
            checkAt,
            theme,
            graceMs,
            fallbackNextEligibleAt: nextPrepSlotAt,
            fetchResults,
          }
        );
        updateContent((current) => {
          const target = (current.drafts || []).find((entry) => entry.id === draft.id);
          if (target && target.autoPublish) {
            target.autoPublish = { ...target.autoPublish, done: true };
          }
          return current;
        });
        return published;
      }

      const freshDraft =
        (readContent().drafts || []).find((entry) => entry.id === draft.id) || draft;
      const pendingNow = evaluatePendingAutoDraft(freshDraft, checkAt, graceMs);
      if (!pendingNow.dueNow.length) {
        const nextEligibleAt = pendingNow.future.length ? pendingNow.future[0].at : null;
        setAutoMeta({
          lastCheckAt: checkIso,
          lastSkipReason: 'awaiting-platforms',
          lastError: null,
          theme,
          nextEligibleAt,
          lastPrepared: {
            at: nowIso(),
            draftId: draft.id,
            title: draft.source && draft.source.title,
            sourceUrl: draft.source && draft.source.url,
            theme,
            publishTimes,
            fallback: Boolean(item.autoFallback),
          },
          fetchResults: fetchResults
            ? fetchResults.map((entry) => ({
                sourceId: entry.sourceId,
                ok: entry.ok,
                added: entry.added,
                error: entry.error || null,
              }))
            : null,
        });
        return {
          ok: true,
          skipped: 'awaiting-platforms',
          draft: freshDraft,
          draftId: draft.id,
          publishTimes,
          nextEligibleAt,
          message: `Post prepared and approved. Next platform publish at ${nextEligibleAt}`,
        };
      }

      stage = 'publish';
      return await publishAutoPlatforms(
        freshDraft,
        pendingNow.dueNow.map((entry) => entry.platform),
        {
          checkAt,
          theme,
          graceMs,
          fallbackNextEligibleAt: nextPrepSlotAt,
          fetchResults,
        }
      );
    } catch (err) {
      const message = (err && err.message) || 'Auto publish failed';
      if (draft && stage !== 'publish') {
        try {
          deleteDraft(draft.id);
        } catch (cleanupErr) {
          // ignore cleanup failure
        }
      }
      if (isMissingImageError(message)) {
        recordSkipped(item.url, message);
        lastMissingImage = message;
        continue;
      }
      setAutoMeta({
        lastCheckAt: checkIso,
        lastRunAt: nowIso(),
        lastSkipReason: 'error',
        lastError: { stage, message, sourceUrl: item.url, title: item.title, at: nowIso() },
      });
      return {
        ok: true,
        skipped: 'error',
        stage,
        error: message,
        message,
      };
    }
  }

  setAutoMeta({
    lastCheckAt: checkIso,
    lastSkipReason: 'no-candidate',
    lastMissingImage,
  });
  return {
    ok: true,
    skipped: 'no-candidate',
    message: lastMissingImage || 'Candidates had no usable article image',
  };
}
