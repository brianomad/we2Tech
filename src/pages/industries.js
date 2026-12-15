/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Link from 'next/link';
import Layout from 'components/layout';
import SEO from 'components/seo';
import JsonLd from '../components/json-ld';
import Reveal from '../components/reveal';
import SectionHeader from '../components/section-header';
import { industries, INDUSTRY_SLUGS } from '../data/industries';

export default function IndustriesPage() {
  return (
    <Layout>
      <SEO
        path="/industries"
        title="Industries We Build Software For | we2Tech"
        description="Software development for fintech, healthcare, logistics and retail teams — workflows, apps and platforms built for how each industry operates."
        availableLocales={['en']} />
      <JsonLd
        type="breadcrumb"
        items={[
          { name: 'Home', path: '/' },
          { name: 'Industries', path: '/industries' },
        ]} />

      <section sx={styles.section}>
        <Container>
          <SectionHeader
            as="h1"
            eyebrow="Industries"
            title="Software built around how your industry works"
            slogan="We focus on a small number of sectors where domain detail matters: fintech, healthcare, logistics and retail."
            icColor={true} />
          <Box sx={styles.grid}>
            {INDUSTRY_SLUGS.map((slug, index) => {
              const item = industries[slug];
              return (
                <Reveal key={slug} delay={index * 0.06}>
                  <Link href={`/industries/${slug}`} passHref>
                    <a sx={styles.cardLink}>
                      <Box sx={styles.card}>
                        <Text sx={styles.number}>
                          {String(index + 1).padStart(2, '0')}
                        </Text>
                        <Heading as="h2" sx={styles.title}>{item.name}</Heading>
                        <Text as="p" sx={styles.blurb}>{item.hero.slogan}</Text>
                        <Text sx={styles.more}>Learn more →</Text>
                      </Box>
                    </a>
                  </Link>
                </Reveal>
              );
            })}
          </Box>
        </Container>
      </section>
    </Layout>
  );
}

const styles = {
  section: {
    pt: [8, null, 10],
    pb: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  grid: {
    mt: [5, null, 7],
    display: 'grid',
    gridTemplateColumns: ['repeat(1,1fr)', null, 'repeat(2,1fr)'],
    gap: ['24px', null, '28px'],
  },
  cardLink: {
    textDecoration: 'none',
    display: 'block',
    height: '100%',
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    p: [4, null, 5],
    backgroundColor: 'white',
    borderRadius: 12,
    border: '1px solid',
    borderColor: 'border_color',
    transition: 'all 0.25s',
    '&:hover': {
      transform: 'translateY(-6px)',
      boxShadow: '0 12px 32px rgba(0,139,139,0.18)',
      borderColor: 'teal',
    },
  },
  number: {
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'teal',
    mb: 2,
    letterSpacing: '1px',
  },
  title: {
    fontSize: 3,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'heading',
    mb: 3,
  },
  blurb: {
    fontSize: 1,
    fontFamily: 'Ubuntu',
    color: 'text',
    lineHeight: 1.7,
    flex: 1,
    mb: 4,
  },
  more: {
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'teal',
  },
};
