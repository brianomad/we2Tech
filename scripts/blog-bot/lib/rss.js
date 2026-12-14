'use strict';

/**
 * Dependency-free RSS 2.0 / Atom parser.
 *
 * News and event feeds only ever expose a tiny, well-defined subset of XML, so a
 * full parser is unnecessary. This handles CDATA, Atom <link href>, and the
 * handful of date fields feeds actually use.
 */

function decodeEntities(value = '') {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function stripTags(value = '') {
  return decodeEntities(value)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tag(xml, name) {
  const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i');
  const match = xml.match(re);
  return match ? match[1].trim() : '';
}

function atomLink(block) {
  const links = [...block.matchAll(/<link\b([^>]*)\/?>/gi)].map((m) => m[1]);
  if (!links.length) return '';
  const alternate = links.find((attrs) => /rel=["']alternate["']/i.test(attrs));
  const chosen = alternate || links[0];
  const href = chosen.match(/href=["']([^"']+)["']/i);
  return href ? decodeEntities(href[1]) : '';
}

function parseDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

/**
 * @returns {Array<{title:string, url:string, summary:string, publishedAt:string|null, raw:string}>}
 */
function parseFeed(xml) {
  const isAtom = /<feed[\s>]/i.test(xml);
  const itemRe = isAtom
    ? /<entry[\s>][\s\S]*?<\/entry>/gi
    : /<item[\s>][\s\S]*?<\/item>/gi;

  const blocks = xml.match(itemRe) || [];
  const items = [];

  for (const block of blocks) {
    const title = stripTags(tag(block, 'title'));
    const url = isAtom
      ? atomLink(block)
      : stripTags(tag(block, 'link')) || atomLink(block);

    const summary = stripTags(
      tag(block, 'description') ||
        tag(block, 'summary') ||
        tag(block, 'content:encoded') ||
        tag(block, 'content')
    );

    const publishedAt = parseDate(
      stripTags(
        tag(block, 'pubDate') ||
          tag(block, 'published') ||
          tag(block, 'updated') ||
          tag(block, 'dc:date')
      )
    );

    if (title && url) {
      items.push({ title, url, summary, publishedAt, raw: block });
    }
  }

  return items;
}

module.exports = { parseFeed, decodeEntities, stripTags, parseDate };
