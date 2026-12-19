/** @jsx jsx */
import { jsx, Container, Box, Heading, Text } from 'theme-ui';
import Link from 'next/link';
import SectionHeader from './section-header';
import Reveal from './reveal';
import { useLocale, localizedPath } from '../locales';
import { realProjects, localizedField } from '../data/real-projects';

export default function RealProjectsShowcase({
  compact = false,
  headingLevel = 'h1',
  showDemoCta = false,
}) {
  const { locale, t } = useLocale();

  return (
    <section id="real-projects" sx={styles.section}>
      <Container sx={styles.container}>
        {compact ? (
          <Box sx={styles.compactHeader}>
            <Box>
              <Text sx={styles.eyebrow}>{t('work.eyebrow')}</Text>
              <Heading as="h2" sx={styles.compactTitle}>{t('work.heading')}</Heading>
            </Box>
            <Link href={localizedPath(locale, '/cases/projects')} passHref>
              <a sx={styles.allLink}>{t('work.viewProject')} →</a>
            </Link>
          </Box>
        ) : (
          <SectionHeader
            as={headingLevel}
            eyebrow={t('work.eyebrow')}
            title={t('work.heading')}
            slogan={t('work.slogan')}
            icColor={true}
          />
        )}

        <Box sx={styles.grid}>
          {realProjects.map((project, index) => (
            <Reveal key={project.slug} delay={(index % 3) * 0.06}>
              <Link href={localizedPath(locale, `/cases/projects/${project.slug}`)} passHref>
                <a sx={styles.card}>
                  <Box sx={styles.cardMedia}>
                    <img
                      src={project.image}
                      alt={localizedField(project, 'title', locale)}
                      width="1200"
                      height="630"
                      loading="lazy"
                      decoding="async"
                      sx={styles.cardImg}
                    />
                  </Box>
                  <Box sx={styles.cardBody}>
                    <Text sx={styles.cardType}>{localizedField(project, 'type', locale)}</Text>
                    <Heading as="h3" sx={styles.cardTitle}>
                      {localizedField(project, 'title', locale)}
                    </Heading>
                    <Text as="p" sx={styles.cardSummary}>
                      {localizedField(project, 'summary', locale)}
                    </Text>
                    {compact ? null : (
                      <Box sx={styles.techRow}>
                        {project.tech.slice(0, 4).map((tech) => (
                          <Box key={tech} sx={styles.tech}>{tech}</Box>
                        ))}
                      </Box>
                    )}
                    <Text sx={styles.more}>{t('work.viewProject')} →</Text>
                  </Box>
                </a>
              </Link>
            </Reveal>
          ))}
        </Box>

        {showDemoCta ? (
          <Box sx={styles.demoBox}>
            <Box>
              <Heading as="h2" sx={styles.demoTitle}>{t('work.demosTitle')}</Heading>
              <Text as="p" sx={styles.demoText}>{t('work.demosText')}</Text>
            </Box>
            <Link href={localizedPath(locale, '/cases')} passHref>
              <a sx={styles.demoBtn}>{t('work.demosCta')} →</a>
            </Link>
          </Box>
        ) : null}
      </Container>
    </section>
  );
}

const styles = {
  section: {
    pt: [7, null, 9],
    pb: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  container: {
    maxWidth: ['100%', null, null, '1120px'],
  },
  compactHeader: {
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 3,
    mb: [4, null, 5],
  },
  eyebrow: {
    display: 'inline-block',
    fontSize: 0,
    fontWeight: 700,
    color: 'teal',
    textTransform: 'uppercase',
    letterSpacing: '1.2px',
    fontFamily: 'Ubuntu',
    mb: 1,
  },
  compactTitle: {
    fontSize: [3, null, 4],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    lineHeight: 1.3,
  },
  allLink: {
    display: 'inline-flex',
    alignItems: 'center',
    color: 'teal',
    fontWeight: 700,
    fontSize: 1,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    '&:hover': { color: 'secondary' },
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: ['1fr', null, 'repeat(2, 1fr)'],
    gap: [3, null, 4],
    mt: [4, null, 5],
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    backgroundColor: 'white',
    borderRadius: 12,
    border: '1px solid',
    borderColor: 'border_color',
    overflow: 'hidden',
    textDecoration: 'none',
    transition: 'transform 0.2s, box-shadow 0.2s',
    '&:hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 12px 28px rgba(0,109,109,0.12)',
    },
  },
  cardMedia: {
    backgroundColor: '#04211f',
  },
  cardImg: {
    display: 'block',
    width: '100%',
    height: 'auto',
    aspectRatio: '1200 / 630',
    objectFit: 'cover',
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    p: [4, null, 5],
  },
  cardType: {
    fontSize: 0,
    fontWeight: 700,
    color: 'teal',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    fontFamily: 'Ubuntu',
    mb: 2,
  },
  cardTitle: {
    fontSize: [2, null, 3],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    lineHeight: 1.35,
    mb: 2,
  },
  cardSummary: {
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    fontFamily: 'Ubuntu',
    flex: 1,
    mb: 3,
  },
  techRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    mb: 3,
  },
  tech: {
    px: 2,
    py: '3px',
    borderRadius: 16,
    backgroundColor: 'background_secondary',
    border: '1px solid',
    borderColor: 'border_color',
    color: 'heading',
    fontSize: 0,
    fontWeight: 600,
    fontFamily: 'Ubuntu',
  },
  more: {
    fontSize: 1,
    fontWeight: 700,
    color: 'teal',
    fontFamily: 'Ubuntu',
  },
  demoBox: {
    mt: [5, null, 7],
    p: [4, null, 5],
    backgroundColor: 'white',
    borderRadius: 12,
    border: '1px solid',
    borderColor: 'border_color',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 4,
  },
  demoTitle: {
    fontSize: 2,
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 1,
  },
  demoText: {
    fontSize: 1,
    lineHeight: 1.7,
    color: 'text',
    fontFamily: 'Ubuntu',
    m: 0,
    maxWidth: '620px',
  },
  demoBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    px: 4,
    py: 3,
    borderRadius: 30,
    backgroundColor: 'teal',
    color: 'white',
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    '&:hover': { backgroundColor: 'secondary' },
  },
};
