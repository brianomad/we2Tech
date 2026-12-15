/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Link from 'next/link';
import Reveal from '../components/reveal';
import SectionHeader from '../components/section-header';
import { useLocale, localizedPath } from '../locales';
import { INDUSTRY_SLUGS, getIndustry, getIndustryName } from '../data/industries';
import { getServicesCopy } from '../locales/services-copy';

const HERO = {
  en: {
    eyebrow: 'Industries',
    title: 'Software built around how your industry works',
    slogan:
      'We focus on a small number of sectors where domain detail matters: fintech, healthcare, logistics and retail.',
    more: 'Learn more →',
  },
  zh: {
    eyebrow: '行業',
    title: '圍繞你所屬行業運作的軟件',
    slogan: '我們專注於少數需要行業細節的領域：金融科技、醫療、物流與零售。',
    more: '了解更多 →',
  },
  'zh-cn': {
    eyebrow: '行业',
    title: '围绕你所在行业运作的软件',
    slogan: '我们专注于少数需要行业细节的领域：金融科技、医疗、物流与零售。',
    more: '了解更多 →',
  },
};

export default function Industries() {
  const { locale } = useLocale();
  const copy = HERO[locale] || HERO.en;
  const servicesCopy = getServicesCopy(locale);

  return (
    <section sx={styles.section}>
      <Container>
        <SectionHeader
          as="h1"
          eyebrow={copy.eyebrow}
          title={copy.title}
          slogan={copy.slogan}
          icColor={true} />
        <Box sx={styles.grid}>
          {INDUSTRY_SLUGS.map((slug, index) => {
            const content = getIndustry(slug, locale);
            return (
              <Reveal key={slug} delay={index * 0.06}>
                <Link href={localizedPath(locale, `/industries/${slug}`)} passHref>
                  <a sx={styles.cardLink}>
                    <Box sx={styles.card}>
                      <Text sx={styles.number}>
                        {String(index + 1).padStart(2, '0')}
                      </Text>
                      <Heading as="h2" sx={styles.title}>
                        {getIndustryName(slug, locale)}
                      </Heading>
                      <Text as="p" sx={styles.blurb}>{content.hero.slogan}</Text>
                      <Text sx={styles.more}>{copy.more}</Text>
                    </Box>
                  </a>
                </Link>
              </Reveal>
            );
          })}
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
