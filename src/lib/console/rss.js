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

function extractArticlePreview(html, pageUrl) {
  const source = String(html || '');
  const metas = [];
  const metaRe = /<meta\b[^>]*>/gi;
  let match = metaRe.exec(source);
  while (match) {
    metas.push(parseAttrs(match[0]));
    match = metaRe.exec(source);
  }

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

  let imageUrl =
    pickMeta(['og:image', 'og:image:secure_url', 'og:image:url', 'twitter:image', 'twitter:image:src']) ||
    null;
  if (!imageUrl) {
    const linkTags = source.match(/<link\b[^>]*>/gi) || [];
    for (const linkTag of linkTags) {
      const attrs = parseAttrs(linkTag);
      if ((attrs.rel || '').toLowerCase() === 'image_src' && attrs.href) {
        imageUrl = attrs.href;
        break;
      }
    }
  }
  if (!imageUrl) {
    const imgTags = source.match(/<img\b[^>]*>/gi) || [];
    for (const imgTag of imgTags) {
      const attrs = parseAttrs(imgTag);
      const src = attrs.src || attrs['data-src'] || attrs['data-lazy-src'];
      if (!src || /^data:/i.test(src) || /\.svg(\?|$)/i.test(src)) continue;
      imageUrl = src;
      break;
    }
  }

  return {
    imageUrl: absoluteUrl(imageUrl, pageUrl || undefined),
    title: stripTags(pickMeta(['og:title', 'twitter:title']) || tag(source, 'title')),
    description: stripTags(pickMeta(['og:description', 'twitter:description', 'description'])),
    siteName: stripTags(pickMeta(['og:site_name'])),
  };
}

export { parseFeed, extractArticlePreview, stripTags, decodeEntities };
