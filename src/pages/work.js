import SEO from 'components/seo';
import Layout from 'components/layout';
import JsonLd from '../components/json-ld';
import RealProjectsShowcase from '../components/real-projects-showcase';
import { useLocale } from '../locales';

export default function WorkPage() {
  const { locale, t } = useLocale();
  return (
    <Layout>
      <SEO
        path="/work"
        locale={locale}
        title={t('work.title')}
        description={t('work.desc')} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: t('work.eyebrow'), path: '/work' },
        ]} />
      <RealProjectsShowcase headingLevel="h1" showDemoCta />
    </Layout>
  );
}
