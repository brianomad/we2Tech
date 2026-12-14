'use strict';

const { chatJSON } = require('./lib/openai');
const { toBlocks, clean } = require('./lib/blocks');

const TARGETS = {
  zh: 'Traditional Chinese as written in Hong Kong (繁體中文)',
  'zh-cn': 'Simplified Chinese (简体中文)',
};

const GLOSSARY = `
Keep these terms in English: we2Tech, Next.js, React, React Native, Flutter, AWS,
Google Cloud, Azure, API, SaaS, MVP, UI/UX, CRM, ERP, SEO, SDK.
Translate Hong Kong place names and organisations into their usual local form.
`;

const SYSTEM = `You are a professional technical translator for we2Tech, a Hong Kong software company.
You translate English technology articles into Chinese for a business audience.
You preserve meaning, structure and tone. You never add or remove information.
Return a single JSON object and nothing else.`;

function buildPrompt(post, target) {
  return `Translate this article into ${TARGETS[target]}.

${GLOSSARY}

Return JSON with exactly these keys:
{
  "title": "string",
  "description": "string",
  "blocks": [ { "type": "p" | "h2", "text": "string" }, { "type": "ul", "items": ["string"] } ]
}

Requirements:
- Keep the same number of blocks, in the same order, with the same types.
- Keep the same number of bullet items in every "ul".
- Do not translate URLs, product names or code identifiers.
- Do not add commentary or headings.

ARTICLE
${JSON.stringify(
  {
    title: post.title,
    description: post.description,
    blocks: post.content,
  },
  null,
  2
)}`;
}

function applyTranslation(post, target, data) {
  const blocks = toBlocks(data.blocks);
  // Only accept a translation that preserved the structure; otherwise keep the
  // English body for this locale rather than publishing a mangled article.
  const sameShape =
    blocks.length === post.content.length &&
    blocks.every((block, i) => block.type === post.content[i].type);

  if (!sameShape) {
    return null;
  }

  return {
    ...post,
    title: clean(data.title) || post.title,
    description: clean(data.description) || post.description,
    content: blocks,
  };
}

async function translatePost(post, target) {
  if (!TARGETS[target]) throw new Error(`unsupported locale: ${target}`);
  const { data, usage } = await chatJSON({
    system: SYSTEM,
    user: buildPrompt(post, target),
    temperature: 0.2,
    maxTokens: 2200,
  });
  return { post: applyTranslation(post, target, data), usage };
}

module.exports = { translatePost, TARGETS };
