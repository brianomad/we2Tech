import SEO from 'components/seo';
import Layout from 'components/layout';
import Cases from '../sections/cases';
import JsonLd from '../components/json-ld';
import RealProjectsShowcase from '../components/real-projects-showcase';

export default function CasesPage() {
  return (
    <Layout>
      <SEO
        path="/cases"
        title="Real Projects & Demo Cases | we2Tech"
        description="See real projects built by we2Tech plus interactive demo cases and blueprints for mobile apps, websites, cloud systems and IT services." />
      <JsonLd type="breadcrumb" items={[{ name: 'Home', path: '/' }, { name: 'Cases', path: '/cases' }]} />
      <RealProjectsShowcase compact />
      <Cases />
    </Layout>
  );
}
