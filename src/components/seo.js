import React from 'react';
import Head from 'next/head';
import { LOCALES, getLocaleInfo, localizedPath } from '../locales';

const SITE_URL = 'https://we2tech.pro';

export default function SEO({
  description,
  author = 'we2Tech Ltd',
  meta,
  title,
  image = `${SITE_URL}/og-image.png`,
  path = '/',
  keywords,
  locale = 'en',
  type = 'website',
  publishedTime,
  modifiedTime,
  noindex = false,
  canonical = true,
  availableLocales,
}) {
  const info = getLocaleInfo(locale);
  const localPath = localizedPath(locale, path);
  const url = `${SITE_URL}${localPath === '/' ? '/' : localPath}`;
  const alternates =
    availableLocales && availableLocales.length
      ? LOCALES.filter((l) => availableLocales.includes(l.code))
      : LOCALES;

  const metaData = [];
  if (description) metaData.push({ name: 'description', content: description });
  if (keywords) metaData.push({ name: 'keywords', content: keywords });
  if (noindex) metaData.push({ name: 'robots', content: 'noindex,follow' });

  metaData.push(
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: type },
    { property: 'og:site_name', content: 'we2Tech' },
    { property: 'og:locale', content: info.ogLocale },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: title || 'we2Tech' },
    { property: 'og:url', content: url },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:creator', content: author },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
    { name: 'geo.region', content: 'HK' },
    { name: 'geo.placename', content: 'Hong Kong' }
  );

  if (publishedTime) {
    metaData.push({ property: 'article:published_time', content: publishedTime });
  }
  if (modifiedTime) {
    metaData.push({ property: 'article:modified_time', content: modifiedTime });
  }

  return (
    <Head>
      <title>{title}</title>
      {canonical ? <link rel="canonical" href={url} /> : null}
      {alternates.map((l) => (
        <link
          key={l.code}
          rel="alternate"
          hrefLang={l.hreflang || l.htmlLang}
          href={`${SITE_URL}${localizedPath(l.code, path) === '/' ? '/' : localizedPath(l.code, path)}`}
        />
      ))}
      <link
        rel="alternate"
        hrefLang="x-default"
        href={`${SITE_URL}${localizedPath('en', path) === '/' ? '/' : localizedPath('en', path)}`}
      />
      {metaData
        .filter(({ content }) => content !== undefined && content !== null && content !== '')
        .map(({ name, content, property }, i) => (
          <meta key={i} {...(property ? { property } : { name })} content={content} />
        ))}
      {(meta || []).map(({ name, content, property }, i) => (
        <meta key={`extra-${i}`} {...(property ? { property } : { name })} content={content} />
      ))}
    </Head>
  );
}

SEO.defaultProps = {
  lang: `en`,
  meta: [],
  title: `we2Tech`,
};
