/** @jsx jsx */
import { jsx, Container, Box, Text, Flex } from 'theme-ui';
import SectionHeader from '../components/section-header';
import Reveal from '../components/reveal';
import { useLocale } from '../locales';
import { getEventsCopy } from '../locales/events-copy';
import { upcomingEvents, localizedEvent } from '../data/events';

const INTL_LOCALE = {
  en: 'en-HK',
  zh: 'zh-HK',
  'zh-cn': 'zh-CN',
};

function formatEventDate(event, locale) {
  const start = new Date(event.start);
  if (Number.isNaN(start.getTime())) return '';
  return new Intl.DateTimeFormat(INTL_LOCALE[locale] || 'en-HK', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Hong_Kong',
  }).format(start);
}

function EventCard({ event, copy, locale }) {
  const item = localizedEvent(event, locale);
  const venue = event.venue && event.venue.name;
  return (
    <Box sx={styles.card}>
      <Box sx={styles.datePill}>{formatEventDate(event, locale)}</Box>
      <Text as="h3" sx={styles.title}>{item.title}</Text>
      <Text as="p" sx={styles.summary}>{item.summary}</Text>
      <Flex sx={styles.meta}>
        {venue ? (
          <Text sx={styles.metaItem}>
            {event.venue.address ? `${venue} · ${event.venue.address}` : venue}
          </Text>
        ) : (
          <Text sx={styles.metaItem}>{copy.venueTbc}</Text>
        )}
        {event.price ? <Text sx={styles.price}>{event.price}</Text> : null}
      </Flex>
      <Flex sx={styles.footer}>
        {event.source && event.source.name ? (
          <Text sx={styles.source}>
            {copy.sourceLabel} {event.source.name}
          </Text>
        ) : (
          <span />
        )}
        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          sx={styles.register}>
          {copy.register} →
        </a>
      </Flex>
    </Box>
  );
}

export default function Events({ events: provided }) {
  const { locale } = useLocale();
  const copy = getEventsCopy(locale);
  const events = provided || upcomingEvents();

  return (
    <section id="events" sx={styles.section}>
      <Container>
        <SectionHeader
          as="h1"
          eyebrow={copy.eyebrow}
          title={copy.title}
          slogan={copy.slogan}
          icColor={true} />
        {events.length === 0 ? (
          <Box sx={styles.empty}>{copy.empty}</Box>
        ) : (
          <Box sx={styles.list}>
            {events.map((event, index) => (
              <Reveal key={event.slug} delay={(index % 3) * 0.08}>
                <EventCard event={event} copy={copy} locale={locale} />
              </Reveal>
            ))}
          </Box>
        )}
      </Container>
    </section>
  );
}

const styles = {
  section: {
    pt: [8, null, 10],
    pb: [7, null, 9],
    scrollMarginTop: '70px',
    backgroundColor: 'background_secondary',
  },
  list: {
    mt: [5, null, 7],
    display: 'grid',
    gridTemplateColumns: ['repeat(1,1fr)', null, 'repeat(2,1fr)'],
    gap: ['24px', null, '28px'],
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
      transform: 'translateY(-4px)',
      boxShadow: '0 12px 32px rgba(0,139,139,0.18)',
      borderColor: 'teal',
    },
  },
  datePill: {
    alignSelf: 'flex-start',
    px: 3,
    py: 1,
    mb: 3,
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'teal',
    backgroundColor: 'rgba(0,139,139,0.1)',
    borderRadius: 30,
  },
  title: {
    fontSize: 3,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'heading',
    lineHeight: 1.35,
    mb: 3,
  },
  summary: {
    fontSize: 1,
    fontFamily: 'Ubuntu',
    color: 'text',
    lineHeight: 1.6,
    flex: 1,
    mb: 3,
  },
  meta: {
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 2,
    flexWrap: 'wrap',
    mb: 3,
  },
  metaItem: {
    fontSize: 0,
    fontFamily: 'Ubuntu',
    color: 'text_secondary',
  },
  price: {
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'teal',
  },
  footer: {
    justifyContent: 'space-between',
    alignItems: 'center',
    pt: 3,
    borderTop: '1px solid',
    borderColor: 'border_color',
  },
  source: {
    fontSize: 0,
    fontFamily: 'Ubuntu',
    color: 'text_secondary',
  },
  register: {
    fontSize: 1,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'teal',
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  },
  empty: {
    mt: [5, null, 7],
    p: [5, null, 6],
    textAlign: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    border: '1px solid',
    borderColor: 'border_color',
    fontSize: 1,
    fontFamily: 'Ubuntu',
    color: 'text_secondary',
  },
};
