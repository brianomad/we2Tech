'use strict';

const { chatJSON } = require('./lib/openai');
const { toBlocks, slugify, clean } = require('./lib/blocks');

const SYSTEM = `You are the editorial writer for we2Tech, a Hong Kong software development company.
You write for an audience of Hong Kong business owners and product managers.

When given a source news item you produce a short original article that explains
what happened and, more importantly, what it means for businesses building
software in Hong Kong. You never copy sentences from the source, never invent
statistics, quotes or dates, and never claim we2Tech did work it did not do.

Return a single JSON object and nothing else.`;

function buildPrompt(item, source) {
  return `SOURCE ITEM
Title: ${item.title}
URL: ${item.url}
Publisher: ${source.name}
Category: ${source.category}
Summary: ${item.summary || '(no summary supplied)'}

Write the article now. Return JSON with exactly these keys:

{
  "title": "string, 40-70 characters, specific, no clickbait",
  "description": "string, 120-160 characters, plain summary",
  "slug": "kebab-case slug, max 6 words, no stop words",
  "tags": ["2-4 short tags"],
  "blocks": [
    { "type": "p",  "text": "paragraph" },
    { "type": "h2", "text": "section heading" },
    { "type": "ul", "items": ["bullet", "bullet"] }
  ]
}

Rules:
- 450-650 words total.
- 3-5 "h2" sections.
- At least one "ul" with 3+ items.
- Mention the publisher name once in the first two paragraphs so readers know the origin.
- The final section must be practical advice for a Hong Kong business.
- Only "p", "h2" and "ul" block types. No markdown, no HTML, no links inside text.
- Do not fabricate numbers. If the source has no figures, write without figures.`;
}

function normalizeComposed(data, { item, source, date }) {
  const blocks = toBlocks(data.blocks);
  return {
    slug: slugify(data.slug || data.title || item.title),
    title: clean(data.title) || clean(item.title),
    description: clean(data.description),
    category: source.category,
    tags: (Array.isArray(data.tags) ? data.tags : source.tags || [])
      .map(clean)
      .filter(Boolean)
      .slice(0, 4),
    date,
    type: 'news',
    source: { name: source.name, url: item.url },
    readingTime: '',
    content: blocks,
  };
}

async function composePost({ item, source, date }) {
  const { data, usage } = await chatJSON({
    system: SYSTEM,
    user: buildPrompt(item, source),
    temperature: 0.5,
    maxTokens: 1800,
  });
  return { post: normalizeComposed(data, { item, source, date }), usage };
}

module.exports = { composePost, normalizeComposed };
