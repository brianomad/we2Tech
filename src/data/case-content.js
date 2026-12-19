import { extraServices } from './extra-services';

const GROUPS = [
  {
    key: 'capture',
    tags: ['Booking', 'Membership', 'Attendance', 'Visitor Management', 'Ticketing'],
  },
  {
    key: 'transact',
    tags: ['Order Placement', 'eCommerce', 'Payment', 'Loyalty'],
  },
  {
    key: 'channel',
    tags: ['Web/Website', 'Mobile App'],
  },
  {
    key: 'operate',
    tags: ['Cloud System', 'Inventory', 'Logistics', 'Data & Analytics', 'Blockchain'],
  },
];

const TAG_SERVICES = {
  'Mobile App': ['mobile-app-development'],
  Attendance: ['mobile-app-development'],
  'Visitor Management': ['mobile-app-development'],
  Loyalty: ['mobile-app-development', 'web-app-development'],
  'Web/Website': ['web-app-development'],
  eCommerce: ['web-app-development'],
  'Order Placement': ['web-app-development', 'mobile-app-development'],
  Booking: ['web-app-development', 'mobile-app-development'],
  Membership: ['web-app-development'],
  Payment: ['web-app-development', 'server-deployment'],
  Inventory: ['web-app-development', 'server-deployment'],
  Logistics: ['web-app-development', 'mobile-app-development'],
  Blockchain: ['web-app-development'],
  Ticketing: ['event-technology', 'mobile-app-development'],
  'Data & Analytics': ['server-deployment', 'it-consulting-security'],
  'Cloud System': ['server-deployment', 'it-consulting-security'],
};

const CORE_SERVICE_KEYS = {
  'mobile-app-development': 'serviceNames.0',
  'web-app-development': 'serviceNames.1',
  'ui-ux-design': 'serviceNames.2',
  'server-deployment': 'serviceNames.3',
  'maintenance-support': 'serviceNames.4',
};

export function formatCaseTemplate(template, vars) {
  if (typeof template !== 'string') return '';
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    vars[key] !== undefined ? String(vars[key]) : match
  );
}

export function caseTagLabel(tag, tagNames = {}) {
  return (tagNames && tagNames[tag]) || tag;
}

export function caseBlueprintGroups(tags = []) {
  return GROUPS.map((group) => ({
    key: group.key,
    tags: tags.filter((tag) => group.tags.includes(tag)),
  })).filter((group) => group.tags.length > 0);
}

function serviceName(slug, locale, t) {
  const coreKey = CORE_SERVICE_KEYS[slug];
  if (coreKey) return t(coreKey);
  const entry =
    extraServices[slug] &&
    (extraServices[slug][locale] || extraServices[slug].en);
  return entry ? entry.name : slug;
}

export function caseRelatedServices(item, locale, t) {
  const tags = (item && item.tags) || [];
  const slugs = [];
  const add = (slug) => {
    if (slug && !slugs.includes(slug)) slugs.push(slug);
  };
  tags.forEach((tag) => {
    (TAG_SERVICES[tag] || []).forEach(add);
  });
  if (slugs.length < 3) {
    ['ui-ux-design', 'server-deployment', 'maintenance-support'].forEach(add);
  }
  return slugs.slice(0, 4).map((slug) => ({
    slug,
    name: serviceName(slug, locale, t),
  }));
}

export function caseFaqs(item, locale, t, tagNames = {}) {
  const tags = (item.tags || [])
    .map((tag) => caseTagLabel(tag, tagNames))
    .join(locale === 'en' ? ', ' : '、');
  const tech = (item.tech || []).join(', ');
  const vars = {
    title: item.title,
    summary: item.summary,
    tags,
    tech,
  };
  const value = (key) => formatCaseTemplate(t(`caseDemo.faq.${key}`) || '', vars);
  return [
    { q: value('includesQ'), a: value('includesA') },
    { q: value('techQ'), a: value('techA') },
    { q: value('customQ'), a: value('customA') },
    { q: value('startQ'), a: value('startA') },
  ];
}
