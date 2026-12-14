import { categoryForCaseId, defaultCategory } from '../../data/case-demo-index';

const KEY_TO_TAG = {
  booking: 'Booking',
  membership: 'Membership',
  cloud: 'Cloud System',
  ecommerce: 'eCommerce',
  website: 'Web/Website',
  mobile: 'Mobile App',
  attendance: 'Attendance',
  visitor: 'Visitor Management',
  inventory: 'Inventory',
  logistics: 'Logistics',
  ticketing: 'Ticketing',
  loyalty: 'Loyalty',
  analytics: 'Data & Analytics',
  order: 'Order Placement',
};

export function categoryFor(item) {
  if (!item || item.id == null) return defaultCategory;
  return categoryForCaseId[item.id] || defaultCategory;
}

/**
 * Per-case demo copy is passed in from getStaticProps (`demoCopy`) so the
 * browser never downloads copy for the other 199 cases.
 */
export function contentFor(t, locale, item, key, demoCopy) {
  const tag = KEY_TO_TAG[key] || key;
  const byTag = demoCopy || {};
  const override = byTag[tag] ? byTag[tag][locale] || {} : {};
  const base = t(`caseDemo.${key}`) || {};
  return { ...base, ...override };
}
