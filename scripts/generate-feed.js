#!/usr/bin/env node
/* eslint-disable no-console */
'use strict';

const fs = require('fs');
const path = require('path');

const SITE = 'https://we2tech.pro';
const posts = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'blog-data.json'), 'utf8')
);

const esc = (value) =>
  String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const items = posts
  .map((post) => {
    const link = `${SITE}/blog/${post.slug}`;
    const date = new Date(`${post.date}T00:00:00Z`).toUTCString();
    return [
      '    <item>',
      `      <title>${esc(post.title)}</title>`,
      `      <link>${link}</link>`,
      `      <guid isPermaLink="true">${link}</guid>`,
      `      <description>${esc(post.description)}</description>`,
      `      <category>${esc(post.category)}</category>`,
      `      <pubDate>${date}</pubDate>`,
      '    </item>',
    ].join('\n');
  })
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>we2Tech Insights</title>
    <link>${SITE}/blog</link>
    <description>Practical guides on app development, web development and technology strategy.</description>
    <language>en-HK</language>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

fs.writeFileSync(path.join(__dirname, '..', 'public', 'feed.xml'), xml);
console.log(`feed.xml written (${posts.length} items)`);
