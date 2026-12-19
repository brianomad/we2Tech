'use strict';

const BLOCK_TYPES = ['p', 'h2', 'ul', 'links'];

// Topics a B2B agency should not auto-publish without a human deciding to.
const BANNED_TOPICS = [
  'war',
  'election',
  'protest',
  'layoff',
  'lawsuit',
  'arrest',
  'scandal',
  'bankruptcy',
  'indict',
  'smuggl',
  'traffick',
  'sanction',
];

function isString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isCjkLocale(locale) {
  return String(locale || '').startsWith('zh');
}

function validateContent(content, { locale } = {}) {
  const cjk = isCjkLocale(locale);
  const minParagraph = cjk ? 10 : 20;
  const minHeading = cjk ? 2 : 4;

  const errs = [];
  if (!Array.isArray(content) || content.length < 3) {
    return ['content must have 3+ blocks'];
  }
  content.forEach((block, i) => {
    if (!BLOCK_TYPES.includes(block.type)) {
      errs.push(`block ${i} has invalid type ${block.type}`);
      return;
    }
    if (block.type === 'ul') {
      if (!Array.isArray(block.items) || block.items.length < 2) {
        errs.push(`block ${i} ul needs 2+ items`);
      }
    } else if (block.type === 'links') {
      if (!Array.isArray(block.items) || block.items.length < 1) {
        errs.push(`block ${i} links needs 1+ items`);
      } else if (
        block.items.some(
          (item) => !item || !isString(item.label) || !/^\/(?!\/)/.test(item.path || '')
        )
      ) {
        errs.push(`block ${i} links items need label and internal path`);
      }
    } else if (!isString(block.text)) {
      errs.push(`block ${i} ${block.type} needs text`);
    } else if (block.type === 'p' && block.text.length < minParagraph) {
      errs.push(`block ${i} paragraph too short`);
    } else if (block.type === 'h2' && block.text.length < minHeading) {
      errs.push(`block ${i} heading too short`);
    }
  });
  if (!content.some((block) => block.type === 'h2')) {
    errs.push('content needs at least one h2');
  }
  return errs;
}

function validatePost(post, { requireSource = false, locale = 'en' } = {}) {
  const cjk = isCjkLocale(locale);
  const minTitle = cjk ? 6 : 15;
  const minDescription = cjk ? 30 : 60;

  const errs = [];
  if (!post || typeof post !== 'object') return ['post is not an object'];

  if (!/^[a-z0-9-]+$/.test(post.slug || '')) errs.push(`bad slug: ${post.slug}`);
  if (!isString(post.title) || post.title.length < minTitle) {
    errs.push('missing/too-short title');
  }
  if (!isString(post.description) || post.description.length < minDescription) {
    errs.push(`description must be ${minDescription}+ chars`);
  }
  if (!isString(post.category)) errs.push('missing category');
  if (!Array.isArray(post.tags) || post.tags.length < 2) {
    errs.push('need 2+ tags');
  }
  if (!isString(post.date) || Number.isNaN(Date.parse(post.date))) {
    errs.push('missing/invalid date');
  }
  if (
    post.updated !== undefined &&
    (!isString(post.updated) || Number.isNaN(Date.parse(post.updated)))
  ) {
    errs.push('invalid updated date');
  }
  if (requireSource) {
    if (!post.source || !isString(post.source.name) || !isString(post.source.url)) {
      errs.push('sourced posts must include source.name and source.url');
    }
  }
  if (post.faq !== undefined) {
    if (!Array.isArray(post.faq) || post.faq.length < 2) {
      errs.push('faq must be an array with 2+ items');
    } else if (post.faq.some((item) => !item || !isString(item.q) || !isString(item.a))) {
      errs.push('faq items need q and a text');
    }
  }
  errs.push(...validateContent(post.content, { locale }));
  return errs;
}

function validateEvent(event) {
  const errs = [];
  if (!event || typeof event !== 'object') return ['event is not an object'];
  if (!isString(event.slug)) errs.push('missing slug');
  if (!isString(event.url)) errs.push('missing url');
  if (!isString(event.start) || Number.isNaN(Date.parse(event.start))) {
    errs.push('missing/invalid start date');
  }
  if (!event.title || !isString(event.title.en)) {
    errs.push('missing title.en');
  }
  if (!event.summary || !isString(event.summary.en)) {
    errs.push('missing summary.en');
  }
  return errs;
}

function isBanned(topicText) {
  const lower = String(topicText || '').toLowerCase();
  return BANNED_TOPICS.some((word) => new RegExp(`\\b${word}`, 'i').test(lower));
}

function assertValid(items, validator, label) {
  const failures = [];
  items.forEach((item) => {
    const errs = validator(item);
    if (errs.length) failures.push({ item, errs });
  });
  if (failures.length) {
    const message = failures
      .map(
        ({ item, errs }) =>
          `- ${label} "${item.slug || item.title || item.url}":\n    ${errs.join(
            '\n    '
          )}`
      )
      .join('\n');
    const error = new Error(`Validation failed:\n${message}`);
    error.validation = failures;
    throw error;
  }
}

module.exports = {
  BLOCK_TYPES,
  BANNED_TOPICS,
  validateContent,
  validatePost,
  validateEvent,
  isBanned,
  assertValid,
};
