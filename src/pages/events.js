import SEO from 'components/seo';
import Layout from 'components/layout';
import JsonLd from '../components/json-ld';
import Events from '../sections/events';
import { getEventsCopy } from '../locales/events-copy';
import { upcomingEvents } from '../data/events';

export default function EventsPage({ events }) {
  const copy = getEventsCopy('en');
  return (
    <Layout>
      <SEO
        path="/events"
        title={copy.seoTitle}
        description={copy.seoDesc}
        noindex={events.length === 0} />
      <JsonLd
        type="breadcrumb"
        items={[
          { name: 'Home', path: '/' },
          { name: 'Events', path: '/events' },
        ]} />
      {events.map((event) => (
        <JsonLd key={event.slug} type="event" event={event} />
      ))}
      <Events events={events} />
    </Layout>
  );
}

export async function getStaticProps() {
  return { props: { events: upcomingEvents() } };
}
