/** @jsx jsx */
import { jsx, Container, Box, Text, Button, Heading } from 'theme-ui';
import Link from 'next/link';
import SectionHeader from '../components/section-header';
import Reveal from '../components/reveal';
import { AiFillInstagram } from 'react-icons/ai';
import { useLocale, localizedPath } from '../locales';
import { realProjects, localizedField } from '../data/real-projects';

export default function Instagram() {
  const { t, locale } = useLocale();

  return (
    <section id="instagram" sx={styles.section}>
      <Container>
        <SectionHeader
          eyebrow={t('instagram.eyebrow')}
          title={t('instagram.title')}
          slogan={t('instagram.slogan')}
          icColor={true} />

        <Text as="p" sx={styles.galleryNote}>{t('instagram.galleryNote')}</Text>

        <Box sx={styles.grid}>
          {realProjects.map((project, index) => {
            const title = localizedField(project, 'title', locale);
            return (
              <Reveal key={project.slug} delay={(index % 3) * 0.06}>
                <Link
                  href={localizedPath(locale, `/cases/projects/${project.slug}`)}
                  passHref>
                  <a sx={styles.card}>
                    <img
                      src={project.image}
                      alt={title}
                      width="1200"
                      height="630"
                      loading="lazy"
                      decoding="async"
                      sx={styles.image}
                    />
                    <Box sx={styles.overlay} />
                    <Box sx={styles.cardContent}>
                      <Text sx={styles.cardType}>{localizedField(project, 'type', locale)}</Text>
                      <Heading as="h3" sx={styles.cardTitle}>{title}</Heading>
                      <Text sx={styles.cardLink}>{t('cases.viewDemo')} →</Text>
                    </Box>
                  </a>
                </Link>
              </Reveal>
            );
          })}
        </Box>

        <Reveal delay={0.2}>
          <Box sx={styles.followWrap}>
            <a
              href="https://www.instagram.com/we2tech/"
              target="_blank"
              rel="noopener noreferrer">
              <Button variant="primary" sx={styles.followBtn}>
                <AiFillInstagram /> {t('instagram.follow')}
              </Button>
            </a>
          </Box>
        </Reveal>
      </Container>
    </section>
  );
}

const styles = {
  section: {
    py: [7, null, 9],
    scrollMarginTop: '70px',
    backgroundColor: 'background_secondary',
  },
  galleryNote: {
    textAlign: 'center',
    fontSize: 1,
    color: 'text',
    fontFamily: 'Ubuntu',
    lineHeight: 1.7,
    maxWidth: '600px',
    mx: 'auto',
    mt: [4, null, 5],
    mb: [4, null, 5],
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: ['repeat(2, 1fr)', null, 'repeat(3, 1fr)'],
    gap: [3, null, 4],
  },
  card: {
    position: 'relative',
    display: 'block',
    overflow: 'hidden',
    borderRadius: 12,
    backgroundColor: '#04211f',
    aspectRatio: '4 / 3',
    textDecoration: 'none',
    '&:hover img': {
      transform: 'scale(1.04)',
    },
  },
  image: {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
    transition: 'transform 0.35s ease',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    background:
      'linear-gradient(180deg, rgba(0,30,30,0.05) 0%, rgba(0,30,30,0.86) 100%)',
  },
  cardContent: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
    p: [3, null, 4],
  },
  cardType: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    color: 'cyan',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    fontFamily: 'Ubuntu',
    mb: 1,
  },
  cardTitle: {
    fontSize: [1, null, 2],
    fontWeight: 700,
    color: 'white',
    fontFamily: 'Ubuntu',
    lineHeight: 1.35,
    mb: 2,
  },
  cardLink: {
    fontSize: 0,
    fontWeight: 700,
    color: 'white',
    fontFamily: 'Ubuntu',
  },
  followWrap: {
    textAlign: 'center',
    mt: 6,
  },
  followBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 2,
    fontFamily: 'Ubuntu',
    svg: {
      fontSize: 3,
    },
  },
};
