// Dependency-free RSS / Atom / HTML preview helpers for the local console.

function decodeEntities(value = '') {
  return String(value)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16));
      } catch (err) {
        return '';
      }
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      try {
        return String.fromCodePoint(parseInt(dec, 10));
      } catch (err) {
        return '';
      }
    })
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function stripTags(value = '') {
  return decodeEntities(String(value).replace(/<script[\s\S]*?<\/script>/gi, ' '))
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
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
  const links = [];
  const re = /<link\b([^>]*)\/?>/gi;
  let match = re.exec(block);
  while (match) {
    links.push(match[1]);
    match = re.exec(block);
  }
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

function firstMatchImage(block) {
  const patterns = [
    /<media:content\b[^>]*\burl=["']([^"']+)["'][^>]*>/i,
    /<media:thumbnail\b[^>]*\burl=["']([^"']+)["'][^>]*>/i,
    /<enclosure\b[^>]*\burl=["']([^"']+)["'][^>]*>/i,
    /<link\b[^>]*\brel=["']enclosure["'][^>]*\bhref=["']([^"']+)["'][^>]*>/i,
    /<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\brel=["']enclosure["'][^>]*>/i,
    /<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/i,
  ];
  for (const pattern of patterns) {
    const match = block.match(pattern);
    if (match && match[1]) {
      const url = decodeEntities(match[1]).trim();
      if (/^https?:\/\//i.test(url)) return url;
      if (url.startsWith('//')) return `https:${url}`;
    }
  }
  return '';
}

function parseFeed(xml) {
  const text = String(xml || '');
  const isAtom = /<feed[\s>]/i.test(text);
  const isRdf = /<rdf:RDF[\s>]/i.test(text);
  const itemRe = isAtom
    ? /<entry[\s>][\s\S]*?<\/entry>/gi
    : /<item[\s>][\s\S]*?<\/item>/gi;
  const blocks = text.match(itemRe) || [];
  const items = [];

  for (const block of blocks) {
    const title = stripTags(tag(block, 'title'));
    const url = isAtom
      ? atomLink(block)
      : stripTags(tag(block, 'link')) || atomLink(block) || decodeEntities((block.match(/<guid[^>]*>([^<]+)<\/guid>/i) || [])[1] || '').trim();
    if (!title || !url) continue;
    if (!/^https?:\/\//i.test(url)) continue;

    const rawSummary =
      tag(block, 'description') ||
      tag(block, 'summary') ||
      tag(block, 'content:encoded') ||
      tag(block, 'content');
    const summary = stripTags(rawSummary).slice(0, 900);
    const publishedAt = parseDate(
      stripTags(
        tag(block, 'pubDate') ||
          tag(block, 'published') ||
          tag(block, 'updated') ||
          tag(block, 'dc:date')
      )
    );
    const imageUrl = firstMatchImage(block);

    items.push({
      title: stripTags(title),
      url,
      summary,
      imageUrl: imageUrl || null,
      publishedAt,
    });
  }

  if (!items.length && isRdf !== undefined) {
    // RDF feeds occasionally wrap items differently; the main regex still covers <item>.
  }
  return items;
}

function parseAttrs(tagText) {
  const attrs = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match = re.exec(tagText);
  while (match) {
    attrs[match[1].toLowerCase()] = decodeEntities(match[2] !== undefined ? match[2] : match[3]);
    match = re.exec(tagText);
  }
  return attrs;
}

function absoluteUrl(value, baseUrl) {
  if (!value) return null;
  try {
    const url = new URL(decodeEntities(value).trim(), baseUrl);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString();
  } catch (err) {
    return null;
  }
}

function parseIntAttr(value) {
  const match = String(value || '').match(/\d+/);
  return match ? Number(match[0]) : null;
}

function pickFromSrcset(srcset) {
  const raw = String(srcset || '').trim();
  if (!raw) return '';
  let bestUrl = '';
  let bestWeight = -1;
  raw.split(',').forEach((part, index) => {
    const pieces = part.trim().split(/\s+/);
    const url = pieces[0];
    if (!url) return;
    const descriptor = pieces[1] || '';
    const widthMatch = descriptor.match(/(\d+)w/i);
    const densityMatch = descriptor.match(/(\d+(?:\.\d+)?)x/i);
    let weight = index;
    if (widthMatch) weight = Number(widthMatch[1]) * 1000;
    else if (densityMatch) weight = Number(densityMatch[1]) * 100;
    if (widthMatch || densityMatch || bestWeight < 0) {
      if (weight >= bestWeight) {
        bestWeight = weight;
        bestUrl = url;
      }
    }
  });
  return bestUrl;
}

function collectJsonLdImages(value, out, inImage) {
  if (!value) return;
  if (typeof value === 'string') {
    if (inImage && (/^https?:\/\//i.test(value) || value.startsWith('//'))) out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((entry) => collectJsonLdImages(entry, out, inImage));
    return;
  }
  if (typeof value === 'object') {
    ['image', 'thumbnailUrl', 'primaryImageOfPage', 'contentUrl'].forEach((key) => {
      if (value[key] !== undefined) collectJsonLdImages(value[key], out, true);
    });
    if (value.logo !== undefined) collectJsonLdImages(value.logo, out, true);
    if (inImage && value.url !== undefined) collectJsonLdImages(value.url, out, true);
    if (value['@graph']) collectJsonLdImages(value['@graph'], out, false);
  }
}

function extractArticlePreview(html, pageUrl) {
  const source = String(html || '');
  const base = pageUrl || undefined;
  const metas = [];
  const metaRe = /<meta\b[^>]*>/gi;
  let match = metaRe.exec(source);
  while (match) {
    metas.push(parseAttrs(match[0]));
    match = metaRe.exec(source);
  }

  const metaValues = (names) => {
    const values = [];
    metas.forEach((attrs) => {
      const key = (attrs.property || attrs.name || attrs.itemprop || '').toLowerCase();
      if (names.includes(key) && attrs.content) values.push(attrs.content);
    });
    return values;
  };

  const pickMeta = (names) => {
    for (const name of names) {
      const found = metas.find((attrs) => {
        const key = (attrs.property || attrs.name || attrs.itemprop || '').toLowerCase();
        return key === name && attrs.content;
      });
      if (found) return found.content;
    }
    return null;
  };

  const candidates = [];
  const seen = new Set();
  const addCandidate = (rawUrl, meta) => {
    const url = absoluteUrl(rawUrl, base);
    if (!url || seen.has(url)) return;
    if (!/^https?:\/\//i.test(url)) return;
    seen.add(url);
    candidates.push({
      url,
      source: meta.source || 'img',
      position: candidates.length,
      alt: stripTags(meta.alt || '').slice(0, 220),
      widthAttr: meta.widthAttr || null,
      heightAttr: meta.heightAttr || null,
    });
  };

  [
    ['og:image', 'og'],
    ['og:image:secure_url', 'og'],
    ['og:image:url', 'og'],
    ['twitter:image', 'twitter'],
    ['twitter:image:src', 'twitter'],
  ].forEach(([name, kind]) => {
    metaValues([name]).forEach((value) => addCandidate(value, { source: kind, alt: '' }));
  });

  // JSON-LD image fields
  const jsonLdRe = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let jsonMatch = jsonLdRe.exec(source);
  while (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[1].trim());
      const urls = [];
      collectJsonLdImages(parsed, urls, false);
      urls.slice(0, 5).forEach((value) => addCandidate(value, { source: 'jsonld', alt: '' }));
    } catch (err) {
      // ignore malformed JSON-LD
    }
    jsonMatch = jsonLdRe.exec(source);
  }

  const linkTags = source.match(/<link\b[^>]*>/gi) || [];
  linkTags.forEach((linkTag) => {
    const attrs = parseAttrs(linkTag);
    const rel = (attrs.rel || '').toLowerCase();
    if ((rel === 'image_src' || rel === 'preload') && attrs.href) {
      if (rel === 'preload' && (attrs.as || '').toLowerCase() !== 'image') return;
      addCandidate(attrs.href, { source: rel === 'image_src' ? 'image_src' : 'preload', alt: '' });
    }
  });

  const imgTags = source.match(/<img\b[^>]*>/gi) || [];
  imgTags.forEach((imgTag) => {
    const attrs = parseAttrs(imgTag);
    const srcset = attrs.srcset || attrs['data-srcset'] || '';
    const raw =
      attrs.src ||
      attrs['data-src'] ||
      attrs['data-lazy-src'] ||
      attrs['data-original'] ||
      pickFromSrcset(srcset) ||
      '';
    if (!raw || /^data:/i.test(raw) || /\.svg(\?|$)/i.test(raw) || /\.gif(\?|$)/i.test(raw)) {
      return;
    }
    const widthAttr = parseIntAttr(attrs.width);
    const heightAttr = parseIntAttr(attrs.height);
    if (widthAttr && widthAttr < 200) return;
    if (heightAttr && heightAttr < 150) return;
    addCandidate(raw, {
      source: 'img',
      alt: attrs.alt || attrs.title || '',
      widthAttr,
      heightAttr,
    });
  });

  const preferred = candidates.find(
    (entry) => entry.source === 'og' || entry.source === 'twitter'
  );
  const imageUrl = (preferred && preferred.url) || (candidates[0] && candidates[0].url) || null;

  return {
    imageUrl,
    imageCandidates: candidates,
    title: stripTags(pickMeta(['og:title', 'twitter:title']) || tag(source, 'title')),
    description: stripTags(pickMeta(['og:description', 'twitter:description', 'description'])),
    siteName: stripTags(pickMeta(['og:site_name'])),
  };
}

export { parseFeed, extractArticlePreview, stripTags, decodeEntities };
