/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import SectionHeader from './section-header';
import Reveal from './reveal';
import JsonLd from './json-ld';
import reviewsData from '../data/reviews';
import { useLocale } from '../locales';

const copy = {
  en: { eyebrow: 'Reviews', title: 'What clients say', readOnGoogle: 'Read reviews on Google', rating: 'Google review' },
  zh: { eyebrow: '客戶評價', title: '客戶怎麼說', readOnGoogle: '在 Google 上閱讀評價', rating: 'Google 評價' },
  'zh-cn': { eyebrow: '客户评价', title: '客户怎么说', readOnGoogle: '在 Google 上阅读评价', rating: 'Google 评价' },
};

export default function Reviews() {
  const { locale } = useLocale();
  const { googleUrl, reviews } = reviewsData;
  const text = copy[locale] || copy.en;
  if (!googleUrl || !reviews.length) return null;

  return (
    <section id="reviews" sx={styles.section}>
      <JsonLd
        type="reviewItems"
        locale={locale}
        items={reviews.map((review) => ({
          name: review.name,
          rating: review.rating,
          text: review.text,
          date: review.date,
        }))} />
      <Container sx={styles.container}>
        <SectionHeader eyebrow={text.eyebrow} title={text.title} icColor={true} />
        <Box sx={styles.grid}>
          {reviews.map((review, index) => (
            <Reveal key={`${review.name}-${review.date}`} delay={index * 0.05}>
              <Box sx={styles.card}>
                <Text sx={styles.stars} aria-label={`${review.rating} stars`}>
                  {'★'.repeat(Number(review.rating) || 0)}
                  {'☆'.repeat(5 - (Number(review.rating) || 0))}
                </Text>
                <Text as="p" sx={styles.text}>“{review.text}”</Text>
                <Box sx={styles.meta}>
                  <Text sx={styles.name}>{review.name}</Text>
                  {review.date ? <Text sx={styles.date}>{review.date}</Text> : null}
                </Box>
              </Box>
            </Reveal>
          ))}
        </Box>
        <a
          href={googleUrl}
          target="_blank"
          rel="noopener noreferrer"
          sx={styles.link}>
          {text.readOnGoogle} ↗
        </a>
      </Container>
    </section>
  );
}

const styles = {
  section: {
    py: [7, null, 9],
    backgroundColor: 'white',
  },
  container: {
    maxWidth: ['100%', null, null, '1080px'],
  },
  grid: {
    mt: 4,
    display: 'grid',
    gridTemplateColumns: ['repeat(1,1fr)', null, 'repeat(2,1fr)', 'repeat(3,1fr)'],
    gap: 3,
  },
  card: {
    height: '100%',
    p: [4, null, 5],
    backgroundColor: 'background_secondary',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 12,
    display: 'flex',
    flexDirection: 'column',
  },
  stars: {
    color: 'teal',
    letterSpacing: '2px',
    fontSize: 2,
    mb: 3,
  },
  text: {
    fontFamily: 'Ubuntu',
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    flex: 1,
  },
  meta: {
    mt: 4,
    display: 'flex',
    justifyContent: 'space-between',
    gap: 2,
    flexWrap: 'wrap',
  },
  name: {
    fontFamily: 'Ubuntu',
    fontWeight: 700,
    color: 'heading',
    fontSize: 1,
  },
  date: {
    fontFamily: 'Ubuntu',
    color: 'text_secondary',
    fontSize: 0,
    opacity: 0.75,
  },
  link: {
    display: 'inline-block',
    mt: 5,
    color: 'teal',
    fontFamily: 'Ubuntu',
    fontWeight: 700,
    textDecoration: 'none',
    '&:hover': { textDecoration: 'underline' },
  },
};
