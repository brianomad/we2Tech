/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Link from 'next/link';
import Layout from 'components/layout';
import SEO from 'components/seo';
import JsonLd from './json-ld';
import Reviews from './reviews';
import Reveal from './reveal';
import { useLocale, localizedPath } from '../locales';

export default function CompanyPage({ content, path, crumb }) {
  const { locale, t } = useLocale();

  return (
    <Layout>
      <SEO
        path={path}
        locale={locale}
        title={content.seo.title}
        description={content.seo.description} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: crumb, path },
        ]} />

      <Box as="section" sx={styles.hero}>
        <Container>
          <Text sx={styles.eyebrow}>{content.eyebrow}</Text>
          <Heading as="h1" sx={styles.title}>{content.title}</Heading>
          <Text as="p" sx={styles.intro}>{content.intro}</Text>
        </Container>
      </Box>

      <Box as="section" sx={styles.section}>
        <Container sx={styles.container}>
          {content.sections.map((section, index) => (
            <Reveal key={section.h} delay={index * 0.07}>
              <Box sx={styles.block}>
                <Heading as="h2" sx={styles.h2}>{section.h}</Heading>
                <Text as="p" sx={styles.p}>{section.p}</Text>
              </Box>
            </Reveal>
          ))}

          <Reviews />

          <Reveal>
            <Box sx={styles.cta}>
              <Heading as="h2" sx={styles.ctaTitle}>{content.cta.title}</Heading>
              <Text as="p" sx={styles.ctaText}>{content.cta.text}</Text>
              <Link href={localizedPath(locale, '/contact')} passHref>
                <a sx={styles.ctaBtn}>{t('cta.getQuote')}</a>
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
    pt: [8, null, 10],
    pb: [6, null, 7],
    backgroundColor: 'teal',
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
    lineHeight: 1.2,
    maxWidth: '900px',
    mb: 3,
    fontFamily: 'Ubuntu',
  },
  intro: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: [1, null, 2],
    lineHeight: 1.8,
    maxWidth: '760px',
    fontFamily: 'Ubuntu',
  },
  section: {
    py: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  container: {
    maxWidth: ['100%', null, null, '860px'],
  },
  block: {
    mb: 5,
  },
  h2: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  p: {
    fontSize: 1,
    lineHeight: 1.9,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  cta: {
    mt: 6,
    p: [5, null, 6],
    textAlign: 'center',
    backgroundColor: 'teal',
    borderRadius: 14,
  },
  ctaTitle: {
    color: 'white',
    fontSize: [3, null, 4],
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  ctaText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 1,
    fontFamily: 'Ubuntu',
    mb: 4,
    maxWidth: '560px',
    mx: 'auto',
    lineHeight: 1.7,
  },
  ctaBtn: {
    display: 'inline-block',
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
