/** @jsx jsx */
import { jsx, Container, Box, Text, Heading, Button } from 'theme-ui';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { FaArrowLeft, FaArrowRight, FaWhatsapp, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import Reveal from '../components/reveal';
import { localizedPath } from '../locales';
import { DemoGlobalStyles } from '../components/demo/anim';
import { S } from '../components/demo/shared';
import cases from './case-data';
import { caseSlug } from '../data/case-url';
import {
  caseBlueprintGroups,
  caseFaqs,
  caseRelatedServices,
  formatCaseTemplate,
} from '../data/case-content';

// The interactive demo bundle (all demo modules + per-case copy) is ~1.5 MB.
// Load it after hydration instead of blocking the case page's first paint.
const CaseApp = dynamic(() => import('../components/demo/case-app'), {
  ssr: false,
  loading: () => (
    <Box sx={{ minHeight: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Text sx={{ color: 'text_secondary', fontFamily: 'Ubuntu', fontSize: 1 }}>
        Loading interactive demo…
      </Text>
    </Box>
  ),
});

const TOTAL = 200;

export default function CaseDemo({ item, locale, t, tagNames = {}, demoCopy }) {
  const tags = item.tags || [];
  const prevId = item.id - 1 <= 0 ? TOTAL : item.id - 1;
  const nextId = item.id + 1 > TOTAL ? 1 : item.id + 1;
  const prevItem = cases.find((c) => c.id === prevId);
  const nextItem = cases.find((c) => c.id === nextId);
  const label = (tag) => tagNames[tag] || tag;
  const groups = caseBlueprintGroups(tags);
  const faqs = caseFaqs(item, locale, t, tagNames);
  const related = caseRelatedServices(item, locale, t);
  const scopeIncludes = t('caseDemo.scopeIncludes') || [];
  const scopeCustom = t('caseDemo.scopeCustom') || [];

  return (
    <section sx={styles.section}>
      <DemoGlobalStyles />
      <Container>
        <Box sx={styles.backRow}>
          <Link href={localizedPath(locale, '/cases')} passHref>
            <a sx={styles.backLink}>
              <FaArrowLeft /> {t('caseDemo.backToCases')}
            </a>
          </Link>
        </Box>

        <Box sx={styles.hero}>
          <Box sx={styles.heroBg}>
            <picture sx={styles.picture}>
              <source
                srcSet={`/images/cases/case-${item.id}-400.webp 400w, /images/cases/case-${item.id}.webp 800w`}
                sizes="100vw"
                type="image/webp" />
              <img
                src={`/images/cases/case-${item.id}.jpg`}
                srcSet={`/images/cases/case-${item.id}-400.jpg 400w, /images/cases/case-${item.id}.jpg 800w`}
                sizes="100vw"
                alt={`${item.title} project`}
                width="800"
                height="500"
                sx={styles.heroImg}
              />
            </picture>
            <Box sx={styles.heroOverlay} />
          </Box>
          <Box sx={styles.heroContent}>
            <Text sx={styles.eyebrow}>
              {t('caseDemo.eyebrow')} {String(item.id).padStart(2, '0')}
            </Text>
            <Text as="h1" sx={styles.title}>{item.title}</Text>
            <Text as="p" sx={styles.summary}>{item.summary}</Text>
            <Box sx={styles.tags}>
              {tags.map((tag) => (
                <Box key={tag} sx={styles.heroTag}>{label(tag)}</Box>
              ))}
            </Box>
          </Box>
        </Box>

        <Box sx={styles.demoPanel}>
          <Box sx={styles.demoHeader}>
            <Box>
              <Text as="h2" sx={styles.demoTitle}>
                <Box as="span" sx={styles.liveDot} /> {t('caseDemo.liveDemo')}
              </Text>
              <Text as="p" sx={styles.tryNote}>{t('caseDemo.tryNote')}</Text>
            </Box>
          </Box>
          <Box sx={styles.demoBody}>
            <CaseApp item={item} locale={locale} t={t} tagNames={tagNames} demoCopy={demoCopy} />
          </Box>
        </Box>

        <Box sx={styles.detailsGrid}>
          <Box>
            <Text as="h2" sx={styles.detailHeading}>{t('caseDemo.whatWeBuilt')}</Text>
            {tags.map((tag, i) => (
              <Box key={tag} sx={styles.module}>
                <Heading as="h3" sx={styles.moduleTitle}>{label(tag)}</Heading>
                <Text as="p" sx={styles.detailText}>{item.detail[i]}</Text>
              </Box>
            ))}
            {item.detail.length > tags.length ? (
              <Text as="p" sx={styles.detailText}>{item.detail[tags.length]}</Text>
            ) : null}
          </Box>
          <Box>
            <Text as="h2" sx={styles.detailHeading}>{t('caseDemo.techStack')}</Text>
            <Box sx={styles.techList}>
              {item.tech.map((tech) => (
                <Box key={tech} sx={styles.tech}>{tech}</Box>
              ))}
            </Box>
            <Box sx={styles.ctaCardSmall}>
              <Text as="h3" sx={styles.ctaCardTitle}>{t('caseDemo.startProject')}</Text>
              <a href={localizedPath(locale, '/contact')}>
                <Button variant="primary" sx={styles.ctaBtn}>
                  <FaArrowRight /> {t('cta.getQuote')}
                </Button>
              </a>
            </Box>
          </Box>
        </Box>

        <Box sx={styles.blueprintSection}>
          <Heading as="h2" sx={styles.sectionHeading}>
            {t('caseDemo.blueprintTitle')}
          </Heading>
          <Box sx={styles.blueprintGrid}>
            {groups.map((group) => (
              <Box key={group.key} sx={styles.blueprintCard}>
                <Heading as="h3" sx={styles.blueprintTitle}>
                  {t(`caseDemo.blueprint.${group.key}Title`)}
                </Heading>
                <Text as="p" sx={styles.blueprintText}>
                  {t(`caseDemo.blueprint.${group.key}Text`)}
                </Text>
                <Box sx={styles.groupTags}>
                  {group.tags.map((tag) => (
                    <Box key={tag} sx={styles.groupTag}>{label(tag)}</Box>
                  ))}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={styles.scopeSection}>
          <Heading as="h2" sx={styles.sectionHeading}>
            {t('caseDemo.scopeTitle')}
          </Heading>
          <Text as="p" sx={styles.scopeIntro}>
            {formatCaseTemplate(t('caseDemo.scopeIntro'), { title: item.title })}
          </Text>
          <Box sx={styles.scopeGrid}>
            <Box sx={styles.scopeCard}>
              <Heading as="h3" sx={styles.scopeCardTitle}>
                {t('caseDemo.scopeIncludesTitle')}
              </Heading>
              <Box as="ul" sx={styles.scopeList}>
                {scopeIncludes.map((point) => (
                  <Box as="li" key={point} sx={styles.scopeItem}>{point}</Box>
                ))}
              </Box>
            </Box>
            <Box sx={styles.scopeCard}>
              <Heading as="h3" sx={styles.scopeCardTitle}>
                {t('caseDemo.scopeCustomTitle')}
              </Heading>
              <Box as="ul" sx={styles.scopeList}>
                {scopeCustom.map((point) => (
                  <Box as="li" key={point} sx={styles.scopeItem}>{point}</Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>

        <Box sx={styles.relatedSection}>
          <Heading as="h2" sx={styles.sectionHeading}>
            {t('caseDemo.relatedTitle')}
          </Heading>
          <Box sx={styles.relatedLinks}>
            {related.map((service) => (
              <Link
                key={service.slug}
                href={localizedPath(locale, `/services/${service.slug}`)}
                passHref>
                <a sx={styles.relatedLink}>{service.name} ↗</a>
              </Link>
            ))}
          </Box>
        </Box>

        <Box sx={styles.faqSection}>
          <Heading as="h2" sx={styles.sectionHeading}>
            {t('caseDemo.faq.title')}
          </Heading>
          <Box sx={styles.faqGrid}>
            {faqs.map((faq) => (
              <Box key={faq.q} sx={styles.faqCard}>
                <Heading as="h3" sx={styles.faqQ}>{faq.q}</Heading>
                <Text as="p" sx={styles.faqA}>{faq.a}</Text>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={styles.prevNext}>
          <Link href={localizedPath(locale, `/cases/${caseSlug(prevItem)}`)} passHref>
            <a sx={styles.pnLink}>
              <FaChevronLeft /> {t('caseDemo.prevCase')}
            </a>
          </Link>
          <Link href={localizedPath(locale, `/cases/${caseSlug(nextItem)}`)} passHref>
            <a sx={styles.pnLink}>
              {t('caseDemo.nextCase')} <FaChevronRight />
            </a>
          </Link>
        </Box>

        <Reveal delay={0.1}>
          <Box sx={styles.ctaCard}>
            <Text as="h2" sx={styles.ctaTitle}>{t('cases.ctaTitle')}</Text>
            <Text as="p" sx={styles.ctaText}>{t('cases.ctaText')}</Text>
            <Box sx={styles.ctaButtons}>
              <a href="https://wa.me/85253968435" target="_blank" rel="noopener noreferrer">
                <Button variant="whiteButton" sx={styles.ctaBtnPrimary}>
                  <FaWhatsapp /> {t('cta.chatWhatsapp')}
                </Button>
              </a>
              <a href={localizedPath(locale, '/contact')}>
                <Button variant="textButton" sx={styles.ctaBtnOutline}>
                  {t('cta.bookFreeConsultation')}
                </Button>
              </a>
            </Box>
          </Box>
        </Reveal>
      </Container>
    </section>
  );
}

const styles = {
  section: {
    pt: [4, null, 6],
    pb: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  backRow: {
    mb: [3, null, 4],
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    color: 'teal',
    fontSize: 1,
    fontWeight: 700,
    textDecoration: 'none',
    fontFamily: 'Ubuntu',
    '&:hover': { color: 'secondary' },
  },
  hero: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 16,
    minHeight: ['280px', null, '340px'],
    display: 'flex',
    alignItems: 'flex-end',
    mb: [5, null, 6],
  },
  heroBg: {
    position: 'absolute',
    inset: 0,
    overflow: 'hidden',
  },
  picture: {
    display: 'block',
    width: '100%',
  },
  heroImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(180deg, rgba(2,51,51,0.55) 0%, rgba(2,51,51,0.85) 100%)',
  },
  heroContent: {
    position: 'relative',
    p: [4, null, 6],
    width: '100%',
  },
  eyebrow: {
    display: 'inline-block',
    color: 'cyan',
    fontSize: 0,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '1.5px',
    mb: 2,
    fontFamily: 'Ubuntu',
  },
  title: {
    color: 'white',
    fontSize: ['28px', null, '40px'],
    fontWeight: 700,
    lineHeight: 1.25,
    mb: 2,
    fontFamily: 'Ubuntu',
  },
  summary: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: [1, null, 2],
    lineHeight: 1.9,
    maxWidth: 680,
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  tags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  heroTag: {
    padding: '5px 14px',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    border: '1px solid rgba(255,255,255,0.35)',
    color: 'white',
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
  },
  demoPanel: {
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 16,
    overflow: 'hidden',
    mb: [6, null, 8],
  },
  demoHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 3,
    p: [4, null, 5],
    borderBottom: '1px solid',
    borderColor: 'border_color',
  },
  demoTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
  },
  liveDot: {
    width: 9,
    height: 9,
    borderRadius: '50%',
    backgroundColor: S.green,
    display: 'inline-block',
    boxShadow: '0 0 0 4px rgba(31,169,113,0.18)',
    animation: 'dPulse 1.6s ease-in-out infinite',
  },
  tryNote: {
    fontSize: 1,
    color: 'text_secondary',
    mt: 1,
    fontFamily: 'Ubuntu',
  },
  demoBody: {
    p: [3, null, 5],
    backgroundColor: S.bg,
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '1.4fr 1fr'],
    gap: [5, null, 6],
    mb: [6, null, 8],
  },
  detailHeading: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: 'heading',
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  detailText: {
    fontSize: 1,
    lineHeight: 1.9,
    color: 'text',
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  module: {
    pb: 3,
    mb: 3,
    borderBottom: '1px solid',
    borderColor: 'border_color',
    '&:last-of-type': {
      borderBottom: 'none',
    },
  },
  moduleTitle: {
    fontSize: 2,
    fontWeight: 700,
    color: 'heading',
    mb: 2,
    fontFamily: 'Ubuntu',
  },
  sectionHeading: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: 'heading',
    mb: 4,
    fontFamily: 'Ubuntu',
  },
  blueprintSection: {
    mb: [6, null, 8],
  },
  blueprintGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)'],
    gap: 4,
  },
  blueprintCard: {
    p: [4, null, 5],
    borderRadius: 16,
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderTop: '3px solid',
    borderTopColor: 'teal',
  },
  blueprintTitle: {
    fontSize: 2,
    fontWeight: 700,
    color: 'heading',
    mb: 2,
    fontFamily: 'Ubuntu',
  },
  blueprintText: {
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  groupTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  groupTag: {
    px: 3,
    py: '4px',
    borderRadius: 16,
    backgroundColor: 'rgba(0,109,109,0.08)',
    color: 'teal',
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
  },
  scopeSection: {
    mb: [6, null, 8],
  },
  scopeIntro: {
    fontSize: 1,
    lineHeight: 1.9,
    color: 'text',
    maxWidth: '820px',
    mb: 4,
    fontFamily: 'Ubuntu',
  },
  scopeGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)'],
    gap: 4,
  },
  scopeCard: {
    p: [4, null, 5],
    borderRadius: 16,
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
  },
  scopeCardTitle: {
    fontSize: 2,
    fontWeight: 700,
    color: 'heading',
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  scopeList: {
    m: 0,
    pl: 4,
  },
  scopeItem: {
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    mb: 2,
    fontFamily: 'Ubuntu',
    '::marker': {
      color: 'teal',
    },
  },
  relatedSection: {
    mb: [6, null, 8],
  },
  relatedLinks: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 3,
  },
  relatedLink: {
    display: 'inline-block',
    px: 4,
    py: 3,
    borderRadius: 30,
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    color: 'teal',
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    '&:hover': {
      backgroundColor: 'teal',
      color: 'white',
      borderColor: 'teal',
    },
  },
  faqSection: {
    mb: [6, null, 8],
  },
  faqGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)'],
    gap: 4,
  },
  faqCard: {
    p: [4, null, 5],
    borderRadius: 16,
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
  },
  faqQ: {
    fontSize: 2,
    fontWeight: 700,
    color: 'heading',
    mb: 2,
    fontFamily: 'Ubuntu',
  },
  faqA: {
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    m: 0,
    fontFamily: 'Ubuntu',
  },
  techList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    mb: 5,
  },
  tech: {
    padding: '6px 16px',
    borderRadius: 16,
    backgroundColor: 'secondary',
    color: 'white',
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
  },
  ctaCardSmall: {
    p: [4, null, 5],
    borderRadius: 16,
    background: `linear-gradient(135deg, ${S.teal}, #0E7490)`,
  },
  ctaCardTitle: {
    color: 'white',
    fontSize: [2, null, 3],
    fontWeight: 700,
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  ctaBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    fontFamily: 'Ubuntu',
  },
  prevNext: {
    display: 'flex',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 3,
    mb: [6, null, 8],
  },
  pnLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    color: 'teal',
    fontSize: 1,
    fontWeight: 700,
    textDecoration: 'none',
    fontFamily: 'Ubuntu',
    '&:hover': { color: 'secondary' },
  },
  ctaCard: {
    textAlign: 'center',
    backgroundColor: 'teal',
    borderRadius: 16,
    p: [6, null, 8],
    backgroundImage:
      'radial-gradient(circle at 20% 20%, rgba(0,255,255,0.15), transparent 50%), radial-gradient(circle at 80% 80%, rgba(0,255,255,0.15), transparent 50%)',
  },
  ctaTitle: {
    color: 'white',
    fontSize: ['26px', null, '34px', '40px'],
    lineHeight: 1.3,
    fontWeight: 700,
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  ctaText: {
    color: 'white',
    fontSize: 2,
    lineHeight: 1.9,
    mb: 5,
    maxWidth: '640px',
    mx: 'auto',
    fontFamily: 'Ubuntu',
  },
  ctaButtons: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 3,
    a: { cursor: 'pointer' },
  },
  ctaBtnPrimary: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    fontFamily: 'Ubuntu',
  },
  ctaBtnOutline: {
    border: '2px solid',
    borderColor: 'white',
    color: 'white',
    backgroundColor: 'transparent',
    '&:hover': { backgroundColor: 'white', color: 'teal' },
  },
};
