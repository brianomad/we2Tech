/** @jsx jsx */
import { jsx, Container, Box, Text, Heading, Flex } from 'theme-ui';
import Link from 'next/link';
import { FaCheck, FaArrowRight } from 'react-icons/fa';
import Layout from 'components/layout';
import SEO from 'components/seo';
import JsonLd from './json-ld';
import ServiceRelatedLinks from './service-related-links';
import Reveal from './reveal';
import { useLocale, localizedPath } from '../locales';
import { getServicesCopy } from '../locales/services-copy';
import {
  extraServiceHighlights,
  extraServiceProcess,
  serviceImageFor,
} from '../data/extra-services';

export default function SimpleServicePage({ content }) {
  const { locale, t } = useLocale();
  const path = content.seo.path;
  const slug = path.split('/').pop();
  const copy = getServicesCopy(locale);
  const image = serviceImageFor(slug);

  const highlights =
    (extraServiceHighlights[slug] &&
      (extraServiceHighlights[slug][locale] || extraServiceHighlights[slug].en)) ||
    [];
  const process = extraServiceProcess[locale] || extraServiceProcess.en;

  return (
    <Layout>
      <SEO
        path={path}
        locale={locale}
        title={content.seo.title}
        description={content.seo.description} />
      <JsonLd
        type="service"
        locale={locale}
        service={{
          title: content.seo.title,
          description: content.seo.description,
          path,
        }} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('service.homeLabel'), path: '/' },
          { name: t('service.servicesLabel'), path: '/services' },
          { name: content.hero.eyebrow, path },
        ]} />
      <JsonLd
        type="faqItems"
        locale={locale}
        items={content.faq.map((item) => ({ question: item.q, answer: item.a }))} />

      <Box as="section" sx={styles.hero}>
        <Box sx={styles.heroGlowOne} />
        <Box sx={styles.heroGlowTwo} />
        <Container sx={styles.heroContainer}>
          <Box sx={styles.heroGrid}>
            <Box sx={styles.heroCopy}>
              <Link href={localizedPath(locale, '/services')} passHref>
                <a sx={styles.backLink}>← {copy.allServices}</a>
              </Link>
              <Text sx={styles.eyebrow}>{content.hero.eyebrow}</Text>
              <Heading as="h1" sx={styles.title}>{content.hero.title}</Heading>
              <Text as="p" sx={styles.slogan}>{content.hero.slogan}</Text>
              <Flex sx={styles.actions}>
                <Link href={localizedPath(locale, '/contact')} passHref>
                  <a sx={styles.primaryBtn}>
                    {t('cta.getQuote')} <FaArrowRight />
                  </a>
                </Link>
                <Link href={localizedPath(locale, '/cases')} passHref>
                  <a sx={styles.secondaryBtn}>{copy.viewWork}</a>
                </Link>
              </Flex>
            </Box>
            <Box sx={styles.heroMedia}>
              <Box sx={styles.mediaFrame} className="we2-float">
                <img
                  src={image}
                  alt={content.hero.title}
                  width="800"
                  height="600"
                  fetchpriority="high"
                  sx={styles.mediaImg}
                />
              </Box>
            </Box>
          </Box>

          <Box sx={styles.highlights}>
            {highlights.map((item, index) => (
              <Box key={item} sx={styles.highlight}>
                <Text sx={styles.highlightIndex}>
                  {String(index + 1).padStart(2, '0')}
                </Text>
                <Text sx={styles.highlightText}>{item}</Text>
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      <Box as="section" sx={styles.introSection}>
        <Container sx={styles.container}>
          <Reveal>
            <Text as="p" sx={styles.intro}>{content.intro}</Text>
          </Reveal>

          {content.audience ? (
            <Reveal delay={0.03}>
              <Box sx={styles.audience}>
                <Heading as="h2" sx={styles.audienceTitle}>{content.audience.title}</Heading>
                <Text as="p" sx={styles.audienceText}>{content.audience.text}</Text>
              </Box>
            </Reveal>
          ) : null}

          {content.scenarios ? (
            <Reveal delay={0.04}>
              <Box sx={styles.scenarios}>
                <Heading as="h2" sx={styles.scenariosTitle}>{content.scenarios.title}</Heading>
                <Box sx={styles.scenariosGrid}>
                  {content.scenarios.items.map((item, index) => (
                    <Box key={item.title} sx={styles.scenario}>
                      <Text sx={styles.scenarioIndex}>{String(index + 1).padStart(2, '0')}</Text>
                      <Heading as="h3" sx={styles.scenarioTitle}>{item.title}</Heading>
                      <Text as="p" sx={styles.scenarioText}>{item.text}</Text>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Reveal>
          ) : null}

          <Reveal delay={0.05}>
            <Box sx={styles.twoCol}>
            <Box sx={styles.col}>
              <Heading as="h2" sx={styles.h2}>{content.bullets.title}</Heading>
              <Box as="ul" sx={styles.checkList}>
                {content.bullets.items.map((item) => (
                  <Box as="li" key={item} sx={styles.checkItem}>
                    <Box sx={styles.checkIcon}><FaCheck size={12} /></Box>
                    <Text sx={styles.checkText}>{item}</Text>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box sx={styles.col}>
              <Heading as="h2" sx={styles.h2}>{content.deliverables.title}</Heading>
              <Box sx={styles.deliverables}>
                {content.deliverables.items.map((item, index) => (
                  <Box key={item} sx={styles.deliverable}>
                    <Text sx={styles.deliverableIndex}>
                      {String(index + 1).padStart(2, '0')}
                    </Text>
                    <Text sx={styles.deliverableText}>{item}</Text>
                  </Box>
                ))}
              </Box>
            </Box>
            </Box>
          </Reveal>
        </Container>
      </Box>

      <Box as="section" sx={styles.processSection}>
        <Container sx={styles.container}>
          <Heading as="h2" sx={styles.sectionTitle}>
            {copy.howWeWork}
          </Heading>
          <Box sx={styles.processGrid}>
            {process.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.06}>
                <Box sx={styles.step}>
                  <Text sx={styles.stepNumber}>{index + 1}</Text>
                  <Heading as="h3" sx={styles.stepTitle}>{step.title}</Heading>
                  <Text as="p" sx={styles.stepText}>{step.text}</Text>
                </Box>
              </Reveal>
            ))}
          </Box>
        </Container>
      </Box>

      <Box as="section" sx={styles.faqSection}>
        <Container sx={styles.container}>
          <Heading as="h2" sx={styles.sectionTitle}>{content.faqTitle}</Heading>
          <Box sx={styles.faqGrid}>
            {content.faq.map((item, index) => (
              <Reveal key={item.q} delay={index * 0.06}>
                <Box sx={styles.faqItem}>
                  <Heading as="h3" sx={styles.faqQ}>{item.q}</Heading>
                  <Text as="p" sx={styles.faqA}>{item.a}</Text>
                </Box>
              </Reveal>
            ))}
          </Box>

          <Reveal>
          <ServiceRelatedLinks slug={slug} />
          <Box sx={styles.cta}>
            <Heading as="h2" sx={styles.ctaTitle}>{content.cta.title}</Heading>
            <Text as="p" sx={styles.ctaText}>{content.cta.text}</Text>
            <Link href={localizedPath(locale, '/contact')} passHref>
              <a sx={styles.ctaBtn}>
                {t('cta.bookFreeConsultation')} <FaArrowRight />
              </a>
            </Link>
          </Box>
          </Reveal>
        </Container>
      </Box>
    </Layout>
  );
}

const styles = {
  hero: {
    position: 'relative',
    overflow: 'hidden',
    pt: [7, null, 9],
    pb: [6, null, 8],
    background: 'linear-gradient(135deg, #04211f 0%, #0b5d56 100%)',
  },
  heroGlowOne: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: '50%',
    top: -180,
    right: -120,
    background: 'radial-gradient(circle, rgba(94,234,212,0.28), transparent 65%)',
    filter: 'blur(20px)',
    animation: 'we2Glow 9s ease-in-out infinite',
  },
  heroGlowTwo: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: '50%',
    bottom: -200,
    left: -160,
    background: 'radial-gradient(circle, rgba(34,211,238,0.18), transparent 65%)',
    filter: 'blur(20px)',
    animation: 'we2Glow 12s ease-in-out infinite',
  },
  heroContainer: {
    position: 'relative',
    zIndex: 1,
  },
  heroGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '1.05fr 1fr'],
    gap: [5, null, 7],
    alignItems: 'center',
  },
  heroCopy: {
    minWidth: 0,
  },
  backLink: {
    display: 'inline-block',
    color: 'rgba(255,255,255,0.65)',
    fontSize: 0,
    fontWeight: 700,
    textDecoration: 'none',
    mb: 3,
    fontFamily: 'Ubuntu',
    '&:hover': { color: 'white' },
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
    fontSize: ['30px', null, '46px'],
    fontWeight: 700,
    lineHeight: 1.15,
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  slogan: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: [1, null, 2],
    lineHeight: 1.8,
    maxWidth: '560px',
    fontFamily: 'Ubuntu',
  },
  actions: {
    flexWrap: 'wrap',
    gap: 3,
    mt: 5,
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    px: 5,
    py: 3,
    borderRadius: 30,
    backgroundColor: 'white',
    color: 'teal',
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    fontSize: 1,
    textDecoration: 'none',
  },
  secondaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    px: 5,
    py: 3,
    borderRadius: 30,
    border: '1px solid rgba(255,255,255,0.45)',
    color: 'white',
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    fontSize: 1,
    textDecoration: 'none',
  },
  heroMedia: {
    display: 'flex',
    justifyContent: 'center',
  },
  mediaFrame: {
    width: '100%',
    maxWidth: '560px',
    borderRadius: 18,
    overflow: 'hidden',
    border: '1px solid rgba(255,255,255,0.18)',
    boxShadow: '0 30px 70px rgba(0,0,0,0.32)',
    backgroundColor: '#04211f',
  },
  mediaImg: {
    display: 'block',
    width: '100%',
    height: 'auto',
  },
  highlights: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(3, 1fr)'],
    gap: 3,
    mt: [5, null, 7],
    pt: [5, null, 6],
    borderTop: '1px solid rgba(255,255,255,0.14)',
  },
  highlight: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 3,
  },
  highlightIndex: {
    fontSize: 0,
    fontWeight: 700,
    color: 'cyan',
    fontFamily: 'Ubuntu',
    letterSpacing: '1px',
    pt: '2px',
  },
  highlightText: {
    fontSize: 1,
    color: 'white',
    fontWeight: 600,
    fontFamily: 'Ubuntu',
    lineHeight: 1.5,
  },
  introSection: {
    py: [7, null, 9],
    backgroundColor: 'white',
  },
  container: {
    maxWidth: ['100%', null, null, '1040px'],
  },
  intro: {
    fontSize: [2, null, 3],
    lineHeight: 1.8,
    color: 'heading',
    fontFamily: 'Ubuntu',
    maxWidth: '860px',
    mb: [5, null, 7],
  },
  audience: {
    mb: [5, null, 7],
    p: [4, null, 5],
    maxWidth: '860px',
    borderRadius: 12,
    backgroundColor: 'background_secondary',
    borderLeft: '4px solid',
    borderLeftColor: 'teal',
  },
  audienceTitle: {
    fontSize: 1,
    fontWeight: 700,
    color: 'teal',
    fontFamily: 'Ubuntu',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    mb: 2,
  },
  audienceText: {
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    fontFamily: 'Ubuntu',
    m: 0,
  },
  scenarios: {
    mb: [5, null, 7],
  },
  scenariosTitle: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 4,
  },
  scenariosGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)'],
    gap: 4,
  },
  scenario: {
    p: [4, null, 5],
    borderRadius: 12,
    backgroundColor: 'background_secondary',
    border: '1px solid',
    borderColor: 'border_color',
    borderTop: '3px solid',
    borderTopColor: 'teal',
  },
  scenarioIndex: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: 'teal',
    letterSpacing: '1px',
    mb: 2,
    fontFamily: 'Ubuntu',
  },
  scenarioTitle: {
    fontSize: 2,
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  scenarioText: {
    fontSize: 1,
    lineHeight: 1.7,
    color: 'text',
    fontFamily: 'Ubuntu',
    m: 0,
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '1.15fr 1fr'],
    gap: [5, null, 8],
  },
  col: {
    minWidth: 0,
  },
  h2: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 3,
  },
  checkList: {
    m: 0,
    p: 0,
    listStyle: 'none',
  },
  checkItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 3,
    py: 2,
    borderBottom: '1px solid',
    borderColor: 'border_color',
  },
  checkIcon: {
    flexShrink: 0,
    width: 22,
    height: 22,
    borderRadius: '50%',
    backgroundColor: 'rgba(0,139,139,0.12)',
    color: 'teal',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    mt: '3px',
  },
  checkText: {
    fontSize: 1,
    lineHeight: 1.7,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  deliverables: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 3,
  },
  deliverable: {
    p: 4,
    borderRadius: 12,
    backgroundColor: 'background_secondary',
    border: '1px solid',
    borderColor: 'border_color',
    transition: 'transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 12px 28px rgba(0,139,139,0.14)',
      borderColor: 'teal',
    },
  },
  deliverableIndex: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: 'teal',
    letterSpacing: '1px',
    mb: 2,
    fontFamily: 'Ubuntu',
  },
  deliverableText: {
    fontSize: 1,
    lineHeight: 1.6,
    color: 'heading',
    fontWeight: 600,
    fontFamily: 'Ubuntu',
  },
  processSection: {
    py: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  sectionTitle: {
    fontSize: [3, null, 4],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: [4, null, 5],
  },
  processGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(4, 1fr)'],
    gap: [3, null, 4],
  },
  step: {
    position: 'relative',
    p: 4,
    backgroundColor: 'white',
    borderRadius: 12,
    border: '1px solid',
    borderColor: 'border_color',
    borderTop: '3px solid',
    borderTopColor: 'teal',
    transition: 'transform 0.22s ease, box-shadow 0.22s ease',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 12px 28px rgba(0,139,139,0.14)',
    },
  },
  stepNumber: {
    fontSize: 0,
    fontWeight: 700,
    color: 'teal',
    letterSpacing: '1px',
    mb: 2,
    fontFamily: 'Ubuntu',
  },
  stepTitle: {
    fontSize: 2,
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  stepText: {
    fontSize: 1,
    lineHeight: 1.7,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  faqSection: {
    py: [7, null, 9],
    backgroundColor: 'white',
  },
  faqGrid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, '1fr 1fr'],
    gap: 3,
  },
  faqItem: {
    p: [4, null, 5],
    borderRadius: 12,
    backgroundColor: 'background_secondary',
    border: '1px solid',
    borderColor: 'border_color',
    transition: 'border-color 0.22s ease, box-shadow 0.22s ease',
    '&:hover': {
      borderColor: 'teal',
      boxShadow: '0 10px 24px rgba(0,139,139,0.10)',
    },
  },
  faqQ: {
    fontSize: 1,
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  faqA: {
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  cta: {
    mt: [6, null, 8],
    p: [5, null, 7],
    textAlign: 'center',
    borderRadius: 18,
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
    fontFamily: 'Ubuntu',
    mb: 4,
    maxWidth: '620px',
    mx: 'auto',
    lineHeight: 1.7,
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
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: '0 14px 30px rgba(0,0,0,0.22)',
    },
  },
};
