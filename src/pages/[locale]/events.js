import SEO from 'components/seo';
import Layout from 'components/layout';
import JsonLd from '../../components/json-ld';
import Events from '../../sections/events';
import { useLocale } from '../../locales';
import { getEventsCopy } from '../../locales/events-copy';
import { upcomingEvents } from '../../data/events';

export default function LocaleEvents({ events }) {
  const { locale, t } = useLocale();
  const copy = getEventsCopy(locale);
  return (
    <Layout>
      <SEO
        path="/events"
        locale={locale}
        title={copy.seoTitle}
        description={copy.seoDesc}
        noindex={events.length === 0} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: t('nav.events'), path: '/events' },
        ]} />
      {events.map((event) => (
        <JsonLd key={event.slug} type="event" event={event} locale={locale} />
      ))}
      <Events events={events} />
    </Layout>
  );
}

export async function getStaticPaths() {
  return {
    paths: [{ params: { locale: 'zh' } }, { params: { locale: 'zh-cn' } }],
    fallback: false,
  };
}

export async function getStaticProps() {
  return { props: { events: upcomingEvents() } };
}
