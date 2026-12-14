/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Link from 'next/link';
import SectionHeader from '../components/section-header';
import Reveal from '../components/reveal';
import { useLocale, localizedPath } from '../locales';
import { getServicesCopy, SERVICE_SLUGS } from '../locales/services-copy';
import { extraServices, EXTRA_SERVICE_SLUGS } from '../data/extra-services';

export default function Services() {
  const { locale, t } = useLocale();
  const copy = getServicesCopy(locale);
  const services = [
    ...SERVICE_SLUGS.map((slug, index) => ({
      slug,
      name: t(`serviceNames.${index}`),
      blurb: copy.blurbs[index],
    })),
    ...EXTRA_SERVICE_SLUGS.map((slug) => {
      const entry = extraServices[slug][locale] || extraServices[slug].en;
      return { slug, name: entry.name, blurb: entry.hubBlurb };
    }),
  ];

  return (
    <section id="services" sx={styles.section}>
      <Container>
        <SectionHeader
          as="h1"
          eyebrow={copy.eyebrow}
          title={copy.title}
          slogan={copy.slogan}
          icColor={true} />
        <Box sx={styles.grid}>
          {services.map((service, index) => (
            <Reveal key={service.slug} delay={index * 0.06}>
              <Link href={localizedPath(locale, `/services/${service.slug}`)} passHref>
                <a sx={styles.cardLink}>
                  <Box sx={styles.card}>
                    <Text sx={styles.number}>
                      {String(index + 1).padStart(2, '0')}
                    </Text>
                    <Heading as="h2" sx={styles.title}>
                      {service.name}
                    </Heading>
                    <Text as="p" sx={styles.blurb}>
                      {service.blurb}
                    </Text>
                    <Text sx={styles.more}>{copy.learnMore} →</Text>
                  </Box>
                </a>
              </Link>
            </Reveal>
          ))}
        </Box>
      </Container>
    </section>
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
    gridTemplateColumns: ['repeat(1,1fr)', null, 'repeat(2,1fr)', 'repeat(3,1fr)'],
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
    lineHeight: 1.35,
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
