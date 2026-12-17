import SEO from 'components/seo';
import Layout from 'components/layout';
import JsonLd from '../components/json-ld';
import Services from '../sections/services';
import Explore from '../sections/explore';
import { getServicesCopy } from '../locales/services-copy';

export default function ServicesPage() {
  const copy = getServicesCopy('en');
  return (
    <Layout>
      <SEO path="/services" title={copy.seoTitle} description={copy.seoDesc} />
      <JsonLd
        type="breadcrumb"
        items={[
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
        ]} />
      <Services />
      <Explore />
    </Layout>
  );
}
