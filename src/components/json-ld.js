import React from 'react';
import Head from 'next/head';
import { faqDataByLocale } from '../sections/faq';
import { getLocaleInfo, localizedPath } from '../locales';

const SITE_URL = 'https://we2tech.pro';
const PHONE = '+85253968435';
const EMAIL = 'enquiry@we2tech.pro';

const SAME_AS = [
  'https://www.instagram.com/we2tech/',
  'https://www.linkedin.com/company/we2tech/',
  'https://wa.me/85253968435',
  'https://maps.app.goo.gl/wXp7nY4eehW1LuKb9',
];

const organization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'we2Tech',
  legalName: 'we2Tech Ltd',
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.png`,
  image: `${SITE_URL}/og-image.png`,
  telephone: PHONE,
  email: EMAIL,
  areaServed: [
    { '@type': 'Place', name: 'Hong Kong' },
    { '@type': 'Place', name: 'Worldwide' },
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: PHONE,
    contactType: 'sales',
    areaServed: 'HK',
    availableLanguage: ['en', 'zh-Hant', 'zh-Hans'],
  },
  sameAs: SAME_AS,
};

const NAV_LINKS = [
  { key: 'home', path: '/' },
  { key: 'services', path: '/services' },
  { key: 'cases', path: '/cases' },
  { key: 'blog', path: '/blog' },
  { key: 'events', path: '/events' },
  { key: 'faq', path: '/faq' },
  { key: 'contact', path: '/contact' },
];

const NAV_LABELS = {
  en: {
    home: 'Home',
    services: 'Services',
    cases: 'Case Studies',
    blog: 'Insights & Blog',
    events: 'Events',
    faq: 'FAQ',
    contact: 'Contact',
  },
  zh: {
    home: '首頁',
    services: '服務',
    cases: '成功案例',
    blog: '見解',
    events: '活動',
    faq: '常見問題',
    contact: '聯絡我們',
  },
  'zh-cn': {
    home: '首页',
    services: '服务',
    cases: '成功案例',
    blog: '洞察',
    events: '活动',
    faq: '常见问题',
    contact: '联系我们',
  },
};

function siteNavigation(locale) {
  const labels = NAV_LABELS[locale] || NAV_LABELS.en;
  return {
    '@context': 'https://schema.org',
    '@type': 'SiteNavigationElement',
    inLanguage: getLocaleInfo(locale).htmlLang,
    itemListElement: NAV_LINKS.map((link, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: labels[link.key],
      url: `${SITE_URL}${localizedPath(locale, link.path)}`,
    })),
  };
}

const localBusiness = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'we2Tech Ltd',
  description:
    'Hong Kong-based software development and IT consulting team building mobile apps, websites, UI/UX design, cloud systems, event technology and hardware/IoT — offering IT assessment, security reviews, cloud migration and IT outsourcing.',
  url: SITE_URL,
  image: `${SITE_URL}/og-image.png`,
  telephone: PHONE,
  email: EMAIL,
  priceRange: 'Contact for a quote',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'West Wing 2/F, 822 Lai Chi Kok Road, Cheung Sha Wan',
    addressLocality: 'Hong Kong',
    addressRegion: 'Kowloon',
    addressCountry: 'HK',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 22.3358058,
    longitude: 114.1479763,
  },
  areaServed: [
    { '@type': 'Place', name: 'Hong Kong' },
    { '@type': 'Place', name: 'Worldwide' },
  ],
  openingHours: 'Mo-Fr 09:00-17:00',
  sameAs: SAME_AS,
};

const webSite = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'we2Tech',
  url: SITE_URL,
};

export default function JsonLd({ type, items, service, post, event, project, locale = 'en' }) {
  const info = getLocaleInfo(locale);
  let data = null;

  if (type === 'organization') {
    data = [organization, localBusiness, webSite, siteNavigation(locale)];
  } else if (type === 'faq') {
    const faqList = faqDataByLocale[locale] || faqDataByLocale.en;
    data = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: info.htmlLang,
      mainEntity: faqList.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    };
  } else if (type === 'faqItems' && items) {
    data = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: info.htmlLang,
      mainEntity: items.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    };
  } else if (type === 'reviewItems' && items && items.length) {
    data = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      inLanguage: info.htmlLang,
      itemListElement: items.map((review, i) => ({
        '@type': 'Review',
        position: i + 1,
        name: review.name,
        datePublished: review.date,
        reviewRating: {
          '@type': 'Rating',
          ratingValue: review.rating,
          bestRating: 5,
        },
        reviewBody: review.text,
        author: { '@type': 'Person', name: review.name },
        itemReviewed: {
          '@type': 'Organization',
          name: 'we2Tech Ltd',
          url: SITE_URL,
        },
      })),
    };
  } else if (type === 'service' && service) {
    data = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: service.title.split('|')[0].trim(),
      description: service.description,
      serviceType: service.title.split('|')[0].trim(),
      provider: { '@type': 'Organization', name: 'we2Tech Ltd', url: SITE_URL },
      areaServed: { '@type': 'Place', name: 'Hong Kong' },
      inLanguage: info.htmlLang,
      url: `${SITE_URL}${localizedPath(locale, service.path)}`,
    };
  } else if (type === 'article' && post) {
    const isNews = post.type === 'news';
    data = {
      '@context': 'https://schema.org',
      '@type': isNews ? 'NewsArticle' : 'Article',
      headline: post.title,
      description: post.description,
      datePublished: post.date,
      dateModified: post.updated || post.date,
      url: post.url,
      author: post.authorMember
        ? {
            '@type': 'Person',
            name: post.authorMember.name && (post.authorMember.name[locale] || post.authorMember.name.en),
            url: `${SITE_URL}${localizedPath(locale, '/team')}`,
          }
        : { '@type': 'Organization', name: 'we2Tech', url: SITE_URL },
      publisher: { '@type': 'Organization', name: 'we2Tech Ltd', url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/favicon.png` } },
      mainEntityOfPage: { '@type': 'WebPage', '@id': post.url },
      inLanguage: info.htmlLang,
      image: `${SITE_URL}/og-image.png`,
      articleSection: post.category,
      keywords: Array.isArray(post.tags) ? post.tags.join(', ') : undefined,
    };
    if (isNews && post.source) {
      data.isBasedOn = post.source.url;
      data.citation = {
        '@type': 'CreativeWork',
        name: post.source.name,
        url: post.source.url,
      };
    }
  } else if (type === 'event' && event) {
    const localized = (value) =>
      (value && (value[locale] || value.en || value.zh || value['zh-cn'])) || '';
    const free = /^free$/i.test(String(event.price || '').trim());
    data = {
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: localized(event.title),
      description: localized(event.summary),
      startDate: event.start,
      endDate: event.end || event.start,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      inLanguage: info.htmlLang,
      url: `${SITE_URL}${localizedPath(locale, '/events')}#${event.slug}`,
      image: `${SITE_URL}/og-image.png`,
      location: {
        '@type': 'Place',
        name: (event.venue && event.venue.name) || 'Hong Kong',
        address: (event.venue && event.venue.address) || 'Hong Kong',
      },
      organizer: {
        '@type': 'Organization',
        name: 'we2Tech Ltd',
        url: SITE_URL,
      },
      offers: {
        '@type': 'Offer',
        url: event.url,
        priceCurrency: 'HKD',
        ...(free ? { price: '0' } : {}),
        availability: 'https://schema.org/InStock',
      },
    };
  } else if (type === 'caseStudy' && project) {
    data = {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.title,
      description: project.summary,
      url: project.url,
      genre: 'Case study',
      inLanguage: info.htmlLang,
      creator: { '@type': 'Organization', name: 'we2Tech Ltd', url: SITE_URL },
      keywords: (project.tech || []).join(', '),
    };
  } else if (type === 'breadcrumb' && items) {
    data = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        item: item.path ? `${SITE_URL}${localizedPath(locale, item.path)}` : item.url,
      })),
    };
  }

  if (!data) return null;

  return (
    <Head>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data).replace(/</g, '\\u003c'),
        }}
      />
    </Head>
  );
}
