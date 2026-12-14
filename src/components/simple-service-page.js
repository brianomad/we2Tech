/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Link from 'next/link';
import Layout from 'components/layout';
import SEO from 'components/seo';
import JsonLd from './json-ld';
import { useLocale, localizedPath } from '../locales';

export default function SimpleServicePage({ content }) {
  const { locale, t } = useLocale();
  const path = content.seo.path;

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

      <Box as="section" sx={styles.hero}>
        <Container>
          <Text sx={styles.eyebrow}>{content.hero.eyebrow}</Text>
          <Heading as="h1" sx={styles.title}>{content.hero.title}</Heading>
          <Text as="p" sx={styles.slogan}>{content.hero.slogan}</Text>
        </Container>
      </Box>

      <Box as="section" sx={styles.section}>
        <Container sx={styles.container}>
          <Text as="p" sx={styles.intro}>{content.intro}</Text>

          <Heading as="h2" sx={styles.h2}>{content.bullets.title}</Heading>
          <Box as="ul" sx={styles.ul}>
            {content.bullets.items.map((item) => (
              <Box as="li" key={item} sx={styles.li}>{item}</Box>
            ))}
          </Box>

          <Heading as="h2" sx={styles.h2}>{content.deliverables.title}</Heading>
          <Box as="ul" sx={styles.ul}>
            {content.deliverables.items.map((item) => (
              <Box as="li" key={item} sx={styles.li}>{item}</Box>
            ))}
          </Box>

          <Heading as="h2" sx={styles.h2}>{content.faqTitle}</Heading>
          {content.faq.map((item) => (
            <Box key={item.q} sx={styles.faqItem}>
              <Heading as="h3" sx={styles.faqQ}>{item.q}</Heading>
              <Text as="p" sx={styles.faqA}>{item.a}</Text>
            </Box>
          ))}

          <Box sx={styles.cta}>
            <Heading as="h2" sx={styles.ctaTitle}>{content.cta.title}</Heading>
            <Text as="p" sx={styles.ctaText}>{content.cta.text}</Text>
            <Link href={localizedPath(locale, '/contact')} passHref>
              <a sx={styles.ctaBtn}>{t('cta.getQuote')}</a>
            </Link>
          </Box>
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
  slogan: {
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
  intro: {
    fontSize: [1, null, 2],
    lineHeight: 1.9,
    color: 'text',
    fontFamily: 'Ubuntu',
    mb: 5,
  },
  h2: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mt: 5,
    mb: 3,
  },
  ul: {
    pl: 3,
    m: 0,
  },
  li: {
    fontSize: 1,
    lineHeight: 1.9,
    color: 'text',
    fontFamily: 'Ubuntu',
    mb: 2,
    '::marker': { color: 'teal' },
  },
  faqItem: {
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 10,
    p: [3, null, 4],
    mb: 2,
  },
  faqQ: {
    fontSize: 1,
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 1,
  },
  faqA: {
    fontSize: 1,
    lineHeight: 1.8,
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
  },
};
