/** @jsx jsx */
import { jsx, Container, Box, Heading, Text } from 'theme-ui';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { FaCheck, FaArrowRight } from 'react-icons/fa';
import { useLocale, localizedPath } from '../locales';
import { extraServices } from '../data/extra-services';
import { localizedField } from '../data/real-projects';
import { tagNames as zhTagNames } from '../data/case-data-zh';
import { tagNames as zhCnTagNames } from '../data/case-data-zh-cn';
import { DemoGlobalStyles } from './demo/anim';
import PetCarePreview from './pet-care-preview';
import CandleStorefrontPreview from './previews/candle-storefront-preview';
import DrivingSchoolPreview from './previews/driving-school-preview';
import StudentCommunityPreview from './previews/student-community-preview';
import QimenPreview from './previews/qimen-preview';
import CouplesPreview from './previews/couples-preview';

const CUSTOM_PREVIEWS = {
  'pet-care-marketplace': PetCarePreview,
  'candle-brand-storefront': CandleStorefrontPreview,
  'driving-school-marketplace': DrivingSchoolPreview,
  'student-community-app': StudentCommunityPreview,
  'qimen-dun-jia-app': QimenPreview,
  'couples-private-space-app': CouplesPreview,
};

const CaseApp = dynamic(() => import('./demo/case-app'), {
  ssr: false,
  loading: () => (
    <Box sx={styles.previewLoading}>
      <Text sx={styles.previewLoadingText}>Loading interactive preview…</Text>
    </Box>
  ),
});

const TAG_NAMES = { en: {}, zh: zhTagNames, 'zh-cn': zhCnTagNames };

const PREVIEW_CONFIG = {
  'pet-care-marketplace': {
    demoId: 4,
    tags: ['Booking', 'Membership', 'Mobile App'],
  },
  'candle-brand-storefront': {
    demoId: 8,
    tags: ['eCommerce', 'Web/Website', 'Inventory'],
  },
  'driving-school-marketplace': {
    demoId: 3,
    tags: ['Mobile App', 'Cloud System', 'Order Placement'],
  },
  'student-community-app': {
    demoId: 64,
    tags: ['Loyalty', 'Mobile App', 'Cloud System'],
  },
  'qimen-dun-jia-app': {
    demoId: 9,
    tags: ['Booking', 'Cloud System', 'Mobile App'],
  },
  'couples-private-space-app': {
    demoId: 5,
    tags: ['Attendance', 'Booking', 'Membership', 'Mobile App', 'Visitor Management'],
  },
};

const PREVIEW_DEMOS = {
  3: require('../data/case-demos/3.json'),
  4: require('../data/case-demos/4.json'),
  5: require('../data/case-demos/5.json'),
  8: require('../data/case-demos/8.json'),
  9: require('../data/case-demos/9.json'),
  64: require('../data/case-demos/64.json'),
};

const CORE_SLUGS = [
  'mobile-app-development',
  'web-app-development',
  'ui-ux-design',
  'server-deployment',
  'maintenance-support',
];

export default function RealProjectPage({ project }) {
  const { locale, t } = useLocale();
  const title = localizedField(project, 'title', locale);
  const type = localizedField(project, 'type', locale);
  const summary = localizedField(project, 'summary', locale);
  const challenge = localizedField(project, 'challenge', locale) || [];
  const solution = localizedField(project, 'solution', locale) || [];
  const features = localizedField(project, 'features', locale) || [];
  const preview = PREVIEW_CONFIG[project.slug];
  const previewItem = preview
    ? { id: preview.demoId, title, summary, tags: preview.tags }
    : null;
  const previewDemo = preview ? PREVIEW_DEMOS[preview.demoId] : null;
  const previewTagNames = TAG_NAMES[locale] || {};
  const CustomPreview = CUSTOM_PREVIEWS[project.slug];

  const serviceName = (slug) => {
    const index = CORE_SLUGS.indexOf(slug);
    if (index >= 0) return t(`serviceNames.${index}`);
    const entry =
      extraServices[slug] && (extraServices[slug][locale] || extraServices[slug].en);
    return entry ? entry.name : slug;
  };

  return (
    <Box as="section" sx={styles.section}>
      <Container sx={styles.container}>
        <Link href={localizedPath(locale, '/cases#real-projects')} passHref>
          <a sx={styles.back}>← {t('cases.title')}</a>
        </Link>

        <Box sx={styles.hero}>
          <Box sx={styles.heroCopy}>
            <Text sx={styles.eyebrow}>{type}</Text>
            <Heading as="h1" sx={styles.title}>{title}</Heading>
            <Text as="p" sx={styles.summary}>{summary}</Text>
            <Text as="p" sx={styles.note}>{t('work.anonymousNote')}</Text>
          </Box>
          <Box sx={styles.heroMedia}>
            <img
              src={project.image}
              alt={title}
              width="1200"
              height="630"
              fetchpriority="high"
              sx={styles.heroImg}
            />
          </Box>
        </Box>

        {previewItem && previewDemo ? (
          <Box sx={styles.previewSection}>
            <DemoGlobalStyles />
            <Box sx={styles.previewHeader}>
              <Heading as="h2" sx={styles.h2}>{t('work.previewTitle')}</Heading>
              <Text as="p" sx={styles.previewNote}>
                {project.slug === 'pet-care-marketplace'
                  ? t('work.previewNotePet')
                  : t('work.previewNoteFlow')}
              </Text>
            </Box>
            <Box sx={styles.previewBody}>
              {CustomPreview ? (
                <CustomPreview locale={locale} />
              ) : (
                <CaseApp
                  item={previewItem}
                  locale={locale}
                  t={t}
                  tagNames={previewTagNames}
                  demoCopy={previewDemo}
                />
              )}
            </Box>
          </Box>
        ) : null}

        <Box sx={styles.twoCol}>
          <Box sx={styles.card}>
            <Heading as="h2" sx={styles.h2}>{t('work.challenge')}</Heading>
            {challenge.map((paragraph) => (
              <Text key={paragraph} as="p" sx={styles.p}>{paragraph}</Text>
            ))}
          </Box>
          <Box sx={styles.stackCard}>
            <Heading as="h2" sx={styles.h2}>{t('work.stack')}</Heading>
            <Box sx={styles.techList}>
              {project.tech.map((tech) => (
                <Box key={tech} sx={styles.tech}>{tech}</Box>
              ))}
            </Box>
          </Box>
        </Box>

        <Box sx={styles.block}>
          <Heading as="h2" sx={styles.h2}>{t('work.solution')}</Heading>
          {solution.map((paragraph) => (
            <Text key={paragraph} as="p" sx={styles.p}>{paragraph}</Text>
          ))}
        </Box>

        <Box sx={styles.block}>
          <Heading as="h2" sx={styles.h2}>{t('work.features')}</Heading>
          <Box sx={styles.featuresGrid}>
            {features.map((feature) => (
              <Box key={feature} sx={styles.feature}>
                <Box sx={styles.check}><FaCheck size={12} /></Box>
                <Text sx={styles.featureText}>{feature}</Text>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={styles.block}>
          <Heading as="h2" sx={styles.h2}>{t('work.services')}</Heading>
          <Box sx={styles.links}>
            {project.services.map((slug) => (
              <Link key={slug} href={localizedPath(locale, `/services/${slug}`)} passHref>
                <a sx={styles.link}>{serviceName(slug)} ↗</a>
              </Link>
            ))}
          </Box>
        </Box>

        <Box sx={styles.cta}>
          <Heading as="h2" sx={styles.ctaTitle}>{t('work.ctaTitle')}</Heading>
          <Text as="p" sx={styles.ctaText}>{t('work.ctaText')}</Text>
          <Link href={localizedPath(locale, '/contact')} passHref>
            <a sx={styles.ctaBtn}>
              {t('cta.getQuote')} <FaArrowRight />
            </a>
          </Link>
        </Box>
      </Container>
    </Box>
  );
}

const styles = {
  section: {
    pt: [7, null, 9],
    pb: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  container: {
    maxWidth: ['100%', null, null, '1040px'],
  },
  back: {
    display: 'inline-block',
    color: 'teal',
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    mb: 4,
    '&:hover': { color: 'secondary' },
  },
  hero: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '1.1fr 0.9fr'],
    gap: [4, null, 6],
    alignItems: 'center',
    p: [5, null, 6],
    mb: [5, null, 7],
    borderRadius: 16,
    background: 'linear-gradient(135deg, #04211f 0%, #0b5d56 100%)',
  },
  heroCopy: {
    minWidth: 0,
  },
  heroMedia: {
    minWidth: 0,
  },
  heroImg: {
    display: 'block',
    width: '100%',
    height: 'auto',
    aspectRatio: '1200 / 630',
    objectFit: 'cover',
    borderRadius: 10,
    border: '1px solid rgba(255,255,255,0.18)',
  },
  eyebrow: {
    display: 'inline-block',
    color: 'cyan',
    fontSize: 0,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '1.2px',
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  title: {
    color: 'white',
    fontSize: ['28px', null, '40px'],
    fontWeight: 700,
    lineHeight: 1.25,
    fontFamily: 'Ubuntu',
    mb: 3,
  },
  summary: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: [1, null, 2],
    lineHeight: 1.8,
    fontFamily: 'Ubuntu',
    maxWidth: '780px',
    mb: 3,
  },
  note: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 0,
    lineHeight: 1.7,
    fontFamily: 'Ubuntu',
    m: 0,
  },
  previewSection: {
    mb: [5, null, 7],
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 16,
    overflow: 'hidden',
  },
  previewHeader: {
    p: [4, null, 5],
    borderBottom: '1px solid',
    borderColor: 'border_color',
  },
  previewNote: {
    fontSize: 1,
    lineHeight: 1.7,
    color: 'text',
    fontFamily: 'Ubuntu',
    m: 0,
  },
  previewBody: {
    p: [3, null, 5],
    backgroundColor: 'background_secondary',
  },
  previewLoading: {
    minHeight: 320,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewLoadingText: {
    color: 'text_secondary',
    fontFamily: 'Ubuntu',
    fontSize: 1,
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '1.3fr 1fr'],
    gap: [4, null, 5],
    mb: [5, null, 6],
  },
  card: {
    p: [4, null, 5],
    backgroundColor: 'white',
    borderRadius: 12,
    border: '1px solid',
    borderColor: 'border_color',
  },
  stackCard: {
    p: [4, null, 5],
    backgroundColor: 'white',
    borderRadius: 12,
    border: '1px solid',
    borderColor: 'border_color',
  },
  h2: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 3,
  },
  p: {
    fontSize: 1,
    lineHeight: 1.85,
    color: 'text',
    fontFamily: 'Ubuntu',
    mb: 3,
    '&:last-of-type': { mb: 0 },
  },
  techList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
  },
  tech: {
    px: 3,
    py: '5px',
    borderRadius: 16,
    backgroundColor: 'secondary',
    color: 'white',
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
  },
  block: {
    p: [4, null, 5],
    mb: [4, null, 5],
    backgroundColor: 'white',
    borderRadius: 12,
    border: '1px solid',
    borderColor: 'border_color',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)'],
    gap: 3,
  },
  feature: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 3,
  },
  check: {
    flexShrink: 0,
    width: 22,
    height: 22,
    borderRadius: '50%',
    backgroundColor: 'rgba(0,109,109,0.12)',
    color: 'teal',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    mt: '2px',
  },
  featureText: {
    fontSize: 1,
    lineHeight: 1.7,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  links: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
  },
  link: {
    display: 'inline-block',
    px: 3,
    py: 2,
    borderRadius: 30,
    backgroundColor: 'rgba(0,109,109,0.08)',
    color: 'teal',
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    '&:hover': {
      backgroundColor: 'teal',
      color: 'white',
    },
  },
  cta: {
    mt: [6, null, 7],
    p: [5, null, 7],
    textAlign: 'center',
    borderRadius: 16,
    background: 'linear-gradient(135deg, #04211f 0%, #0b5d56 100%)',
  },
  ctaTitle: {
    color: 'white',
    fontSize: [3, null, 4],
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  ctaText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 1,
    lineHeight: 1.7,
    fontFamily: 'Ubuntu',
    maxWidth: '620px',
    mx: 'auto',
    mb: 4,
  },
  ctaBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    px: 5,
    py: 3,
    backgroundColor: 'white',
    color: 'teal',
    borderRadius: 30,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    fontSize: 1,
  },
};
