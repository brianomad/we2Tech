/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Layout from 'components/layout';
import SEO from 'components/seo';
import JsonLd from './json-ld';
import Reveal from './reveal';
import { useLocale } from '../locales';

export default function LegalPage({ content, path }) {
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
          { name: content.title, path },
        ]} />

      <Box as="section" sx={styles.hero}>
        <Container>
          <Text sx={styles.eyebrow}>{content.eyebrow}</Text>
          <Heading as="h1" sx={styles.title}>{content.title}</Heading>
          <Text as="p" sx={styles.updated}>{content.updated}</Text>
        </Container>
      </Box>

      <Box as="section" sx={styles.section}>
        <Container sx={styles.container}>
          {content.sections.map((section, index) => (
            <Reveal key={section.h} delay={Math.min(index, 5) * 0.04}>
              <Box sx={styles.block}>
                <Heading as="h2" sx={styles.h2}>{section.h}</Heading>
                <Text as="p" sx={styles.p}>{section.p}</Text>
              </Box>
            </Reveal>
          ))}
        </Container>
      </Box>
    </Layout>
  );
}

const styles = {
  hero: {
    pt: [8, null, 10],
    pb: [5, null, 6],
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
    fontSize: ['30px', null, '42px'],
    fontWeight: 700,
    lineHeight: 1.2,
    mb: 2,
    fontFamily: 'Ubuntu',
  },
  updated: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 0,
    fontFamily: 'Ubuntu',
  },
  section: {
    py: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  container: {
    maxWidth: ['100%', null, null, '820px'],
  },
  block: {
    mb: 4,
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
};
