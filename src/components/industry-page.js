/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Link from 'next/link';
import { FaCheck, FaArrowRight } from 'react-icons/fa';
import Layout from 'components/layout';
import SEO from 'components/seo';
import JsonLd from './json-ld';
import Reveal from './reveal';
import { useLocale, localizedPath } from '../locales';
import { getServicesCopy } from '../locales/services-copy';

export default function IndustryPage({ content }) {
  const { locale, t } = useLocale();
  const copy = getServicesCopy(locale);
  const path = content.seo.path;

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
          { name: copy.industries, path: '/industries' },
          { name: content.hero.eyebrow, path },
        ]} />
      <JsonLd
        type="faqItems"
        locale={locale}
        items={content.faq.map((item) => ({ question: item.q, answer: item.a }))} />

      <Box as="section" sx={styles.hero}>
        <Container>
          <Link href={localizedPath(locale, '/industries')} passHref>
            <a sx={styles.back}>← {copy.industries}</a>
          </Link>
          <Text sx={styles.eyebrow}>{content.hero.eyebrow}</Text>
          <Heading as="h1" sx={styles.title}>{content.hero.title}</Heading>
          <Text as="p" sx={styles.slogan}>{content.hero.slogan}</Text>
        </Container>
      </Box>

      <Box as="section" sx={styles.section}>
        <Container sx={styles.container}>
          <Reveal>
            <Text as="p" sx={styles.intro}>{content.intro}</Text>
          </Reveal>

          <Reveal delay={0.05}>
            <Heading as="h2" sx={styles.h2}>{content.challenges.title}</Heading>
            <Box as="ul" sx={styles.list}>
              {content.challenges.items.map((item) => (
                <Box as="li" key={item} sx={styles.listItem}>
                  <Box sx={styles.check}><FaCheck size={12} /></Box>
                  <Text sx={styles.listText}>{item}</Text>
                </Box>
              ))}
            </Box>
          </Reveal>

          <Reveal delay={0.05}>
            <Heading as="h2" sx={styles.h2}>{content.approach.title}</Heading>
            <Text as="p" sx={styles.p}>{content.approach.text}</Text>
          </Reveal>

          <Reveal delay={0.05}>
            <Heading as="h2" sx={styles.h2}>FAQ</Heading>
            {content.faq.map((item) => (
              <Box key={item.q} sx={styles.faq}>
                <Heading as="h3" sx={styles.faqQ}>{item.q}</Heading>
                <Text as="p" sx={styles.p}>{item.a}</Text>
              </Box>
            ))}
          </Reveal>

          <Reveal>
            <Box sx={styles.cta}>
              <Heading as="h2" sx={styles.ctaTitle}>{content.cta.title}</Heading>
              <Text as="p" sx={styles.ctaText}>{content.cta.text}</Text>
              <Link href={localizedPath(locale, '/contact')} passHref>
                <a sx={styles.ctaBtn}>{t('cta.getQuote')} <FaArrowRight /></a>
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
    background: 'linear-gradient(135deg, #04211f 0%, #0b5d56 100%)',
  },
  back: {
    display: 'inline-block',
    color: 'rgba(255,255,255,0.65)',
    fontSize: 0,
    fontWeight: 700,
    textDecoration: 'none',
    mb: 3,
    fontFamily: 'Ubuntu',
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
    maxWidth: '900px',
    fontFamily: 'Ubuntu',
  },
  slogan: {
    color: 'rgba(255,255,255,0.88)',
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
    fontSize: [2, null, 3],
    lineHeight: 1.8,
    color: 'heading',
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
  p: {
    fontSize: 1,
    lineHeight: 1.9,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  list: {
    m: 0,
    p: 0,
    listStyle: 'none',
  },
  listItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 3,
    py: 2,
    borderBottom: '1px solid',
    borderColor: 'border_color',
  },
  check: {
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
  listText: {
    fontSize: 1,
    lineHeight: 1.7,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  faq: {
    p: [4, null, 5],
    mb: 2,
    borderRadius: 12,
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
  },
  faqQ: {
    fontSize: 1,
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  cta: {
    mt: 6,
    p: [5, null, 6],
    borderRadius: 16,
    textAlign: 'center',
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
    maxWidth: '560px',
    mx: 'auto',
    mb: 4,
    fontFamily: 'Ubuntu',
  },
  ctaBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    px: 5,
    py: 3,
    borderRadius: 30,
    backgroundColor: 'white',
    color: 'teal',
    fontWeight: 700,
    fontSize: 1,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
  },
};
