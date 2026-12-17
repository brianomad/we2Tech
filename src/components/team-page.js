/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Layout from 'components/layout';
import SEO from 'components/seo';
import JsonLd from './json-ld';
import Reveal from './reveal';
import teamMembers from '../data/team';
import { useLocale, localizedPath } from '../locales';

const copy = {
  en: {
    title: 'Meet the team',
    intro: 'The people who design, build and support your product.',
    emptyTitle: 'Team profiles are being prepared',
    emptyText: 'We will publish named profiles here once the team has approved them.',
    cta: 'Talk to the team',
  },
  zh: {
    title: '認識我們的團隊',
    intro: '負責設計、開發與支援您產品的團隊成員。',
    emptyTitle: '團隊簡介正在準備中',
    emptyText: '當團隊成員確認後，我們會在此發佈具名簡介。',
    cta: '與團隊聯絡',
  },
  'zh-cn': {
    title: '认识我们的团队',
    intro: '负责设计、构建与支持您产品的团队成员。',
    emptyTitle: '团队简介正在准备中',
    emptyText: '当团队成员确认后，我们会在此发布实名简介。',
    cta: '联系团队',
  },
};

const localize = (value, locale) =>
  (value && (value[locale] || value.en)) || '';

export default function TeamPage({ path }) {
  const { locale, t } = useLocale();
  const text = copy[locale] || copy.en;
  const hasMembers = teamMembers.length > 0;

  return (
    <Layout>
      <SEO
        path={path}
        locale={locale}
        title={`${text.title} | we2Tech`}
        description={text.intro}
        noindex={!hasMembers} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: text.title, path },
        ]} />

      <Box as="section" sx={styles.hero}>
        <Container>
          <Heading as="h1" sx={styles.title}>{text.title}</Heading>
          <Text as="p" sx={styles.intro}>{text.intro}</Text>
        </Container>
      </Box>

      <Box as="section" sx={styles.section}>
        <Container sx={styles.container}>
          {hasMembers ? (
            <Box sx={styles.grid}>
              {teamMembers.map((member, index) => (
                <Reveal key={member.slug} delay={index * 0.06}>
                  <Box sx={styles.card}>
                    {member.photo ? (
                      <img
                        src={member.photo}
                        alt={localize(member.name, locale)}
                        width="400"
                        height="400"
                        loading="lazy"
                        sx={styles.photo} />
                    ) : null}
                    <Heading as="h2" sx={styles.name}>
                      {localize(member.name, locale)}
                    </Heading>
                    <Text sx={styles.role}>{localize(member.role, locale)}</Text>
                    <Text as="p" sx={styles.bio}>{localize(member.bio, locale)}</Text>
                    {member.linkedIn ? (
                      <a
                        href={member.linkedIn}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={styles.link}>
                        LinkedIn ↗
                      </a>
                    ) : null}
                  </Box>
                </Reveal>
              ))}
            </Box>
          ) : (
            <Box sx={styles.empty}>
              <Heading as="h2" sx={styles.emptyTitle}>{text.emptyTitle}</Heading>
              <Text as="p" sx={styles.emptyText}>{text.emptyText}</Text>
            </Box>
          )}

          <Box sx={styles.cta}>
            <a href={localizedPath(locale, '/contact')} sx={styles.ctaBtn}>
              {text.cta} →
            </a>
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
  title: {
    color: 'white',
    fontSize: ['30px', null, '46px'],
    fontWeight: 700,
    lineHeight: 1.2,
    fontFamily: 'Ubuntu',
  },
  intro: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: [1, null, 2],
    lineHeight: 1.8,
    maxWidth: '760px',
    mt: 3,
    fontFamily: 'Ubuntu',
  },
  section: {
    py: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  container: {
    maxWidth: ['100%', null, null, '1080px'],
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: ['repeat(1,1fr)', null, 'repeat(2,1fr)', 'repeat(3,1fr)'],
    gap: 3,
  },
  card: {
    height: '100%',
    p: [4, null, 5],
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 12,
  },
  photo: {
    width: '100%',
    maxWidth: '180px',
    height: 'auto',
    aspectRatio: '1 / 1',
    objectFit: 'cover',
    borderRadius: '50%',
    mb: 3,
  },
  name: {
    fontSize: 2,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'heading',
  },
  role: {
    color: 'teal',
    fontWeight: 700,
    fontSize: 0,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    mt: 1,
    fontFamily: 'Ubuntu',
  },
  bio: {
    mt: 3,
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  link: {
    display: 'inline-block',
    mt: 3,
    color: 'teal',
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
  },
  empty: {
    textAlign: 'center',
    py: [5, null, 7],
    maxWidth: '620px',
    mx: 'auto',
  },
  emptyTitle: {
    fontSize: 3,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'heading',
  },
  emptyText: {
    mt: 3,
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    fontFamily: 'Ubuntu',
  },
  cta: {
    mt: 6,
    textAlign: 'center',
  },
  ctaBtn: {
    display: 'inline-block',
    px: 5,
    py: 3,
    backgroundColor: 'teal',
    color: 'white',
    borderRadius: 30,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
  },
};
