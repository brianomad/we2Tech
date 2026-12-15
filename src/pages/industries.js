import Layout from 'components/layout';
import SEO from 'components/seo';
import JsonLd from '../components/json-ld';
import Industries from '../sections/industries';

export default function IndustriesPage() {
  return (
    <Layout>
      <SEO
        path="/industries"
        title="Industries We Build Software For | we2Tech"
        description="Software development for fintech, healthcare, logistics and retail teams — workflows, apps and platforms built for how each industry operates." />
      <JsonLd
        type="breadcrumb"
        items={[
          { name: 'Home', path: '/' },
          { name: 'Industries', path: '/industries' },
        ]} />
      <Industries />
    </Layout>
  );
}
