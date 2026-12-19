#!/usr/bin/env node
/* eslint-disable no-console */
'use strict';

/**
 * Automated technical/content SEO audit for the live site.
 * Run: npm run seo:audit
 * Override site URL: SEO_AUDIT_URL=http://localhost:3000 npm run seo:audit
 */

const SITE_URL = (process.env.SEO_AUDIT_URL || 'https://we2tech.pro').replace(/\/$/, '');
const CONCURRENCY = Number(process.env.SEO_AUDIT_CONCURRENCY || 10);
const MIN_EN_WORDS = Number(process.env.SEO_AUDIT_MIN_WORDS || 450);

function decode(value = '') {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function normalizeUrl(url = '') {
  return url.replace(/\/$/, '');
}

function isEnglish(url) {
  return !/\/zh(?:-cn)?(?:\/|$)/.test(new URL(url).pathname);
}

async function fetchPage(url) {
  try {
    const response = await fetch(url, { redirect: 'manual' });
    const html = await response.text();
    const rawTitle = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
    const rawDesc =
      (html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) || [])[1] ||
      '';
    const canonical =
      (html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i) || [])[1] || '';
    const robots =
      (html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i) || [])[1] || '';
    const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
    const hasJsonLd = /application\/ld\+json/i.test(html);
    const hasXDefault = /hreflang=["']x-default["']/i.test(html);
    const text = html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return {
      url,
      status: response.status,
      title: decode(rawTitle),
      desc: decode(rawDesc),
      canonical,
      robots,
      h1Count,
      hasJsonLd,
      hasXDefault,
      words: text ? text.split(' ').length : 0,
    };
  } catch (error) {
    return { url, status: 0, error: String(error) };
  }
}

function duplicates(pages, key) {
  const groups = new Map();
  pages.forEach((page) => {
    const value = page[key];
    if (!value) return;
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(page.url);
  });
  return Array.from(groups.entries())
    .filter(([, urls]) => urls.length > 1)
    .map(([value, urls]) => ({ value, urls }));
}

async function main() {
  const sitemapUrl = `${SITE_URL}/sitemap.xml`;
  const sitemapRes = await fetch(sitemapUrl);
  if (!sitemapRes.ok) {
    console.error(`Could not fetch sitemap: ${sitemapUrl} (${sitemapRes.status})`);
    process.exit(1);
  }
  const sitemap = await sitemapRes.text();
  const urls = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) => m[1].trim());

  if (!urls.length) {
    console.error('Sitemap contains no URLs');
    process.exit(1);
  }

  const pages = new Array(urls.length);
  let cursor = 0;
  async function worker() {
    while (cursor < urls.length) {
      const index = cursor++;
      pages[index] = await fetchPage(urls[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, urls.length) }, worker));

  const critical = [];
  const warnings = [];

  pages.forEach((page) => {
    if (page.status !== 200) {
      critical.push(`${page.url} — status ${page.status}${page.error ? ` (${page.error})` : ''}`);
      return;
    }
    if (/noindex/i.test(page.robots)) critical.push(`${page.url} — noindex page in sitemap`);
    if (!page.title) critical.push(`${page.url} — missing title`);
    if (!page.desc) critical.push(`${page.url} — missing meta description`);
    if (!page.canonical) critical.push(`${page.url} — missing canonical`);
    if (page.canonical && normalizeUrl(page.canonical) !== normalizeUrl(page.url)) {
      critical.push(`${page.url} — canonical points to ${page.canonical}`);
    }
    if (page.h1Count !== 1) critical.push(`${page.url} — ${page.h1Count} H1 tags`);
    if (!page.hasJsonLd) critical.push(`${page.url} — missing JSON-LD`);
    if (!page.hasXDefault) warnings.push(`${page.url} — missing x-default hreflang`);
    if (page.title.length > 65) warnings.push(`${page.url} — title ${page.title.length} chars`);
    if (page.desc.length > 165) warnings.push(`${page.url} — description ${page.desc.length} chars`);
    if (isEnglish(page.url) && page.words < MIN_EN_WORDS) {
      warnings.push(`${page.url} — ${page.words} words (thin)`);
    }
  });

  const duplicateTitles = duplicates(pages, 'title');
  duplicateTitles.forEach((group) =>
    critical.push(`Duplicate title: "${group.value}" — ${group.urls.join(', ')}`)
  );
  const duplicateDescs = duplicates(pages, 'desc');
  duplicateDescs.forEach((group) =>
    critical.push(`Duplicate description: "${group.value}" — ${group.urls.join(', ')}`)
  );

  const counts = {
    total: pages.length,
    ok: pages.filter((page) => page.status === 200).length,
    noindex: pages.filter((page) => /noindex/i.test(page.robots || '')).length,
    missingTitle: pages.filter((page) => !page.title).length,
    missingDesc: pages.filter((page) => !page.desc).length,
    missingCanonical: pages.filter((page) => !page.canonical).length,
    badH1: pages.filter((page) => page.status === 200 && page.h1Count !== 1).length,
    missingJsonLd: pages.filter((page) => page.status === 200 && !page.hasJsonLd).length,
    duplicateTitles: duplicateTitles.length,
    duplicateDescs: duplicateDescs.length,
    thinEnglish: pages.filter(
      (page) => page.status === 200 && isEnglish(page.url) && page.words < MIN_EN_WORDS
    ).length,
  };

  console.log(`\nSEO Audit — ${SITE_URL}`);
  console.log('='.repeat(50));
  console.log(`Sitemap URLs:        ${counts.total}`);
  console.log(`200 OK:              ${counts.ok}`);
  console.log(`Noindex in sitemap:  ${counts.noindex}`);
  console.log(`Missing titles:      ${counts.missingTitle}`);
  console.log(`Missing desc:        ${counts.missingDesc}`);
  console.log(`Missing canonical:   ${counts.missingCanonical}`);
  console.log(`Bad H1 count:        ${counts.badH1}`);
  console.log(`Missing JSON-LD:     ${counts.missingJsonLd}`);
  console.log(`Duplicate titles:    ${counts.duplicateTitles}`);
  console.log(`Duplicate desc:      ${counts.duplicateDescs}`);
  console.log(`Thin EN (<${MIN_EN_WORDS}w):   ${counts.thinEnglish}`);

  if (critical.length) {
    console.log(`\nCRITICAL (${critical.length})`);
    critical.forEach((line) => console.log(`  - ${line}`));
  }
  if (warnings.length) {
    console.log(`\nWARNINGS (${warnings.length})`);
    warnings.slice(0, 40).forEach((line) => console.log(`  - ${line}`));
    if (warnings.length > 40) console.log(`  ...and ${warnings.length - 40} more`);
  }
  if (!critical.length && !warnings.length) {
    console.log('\nAll checks passed.');
  }

  process.exit(critical.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
