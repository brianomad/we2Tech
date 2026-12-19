import SEO from 'components/seo';
import Layout from 'components/layout';
import JsonLd from '../../../components/json-ld';
import RealProjectsShowcase from '../../../components/real-projects-showcase';
import { useLocale } from '../../../locales';

export default function LocaleCasesProjectsPage() {
  const { locale, t } = useLocale();
  return (
    <Layout>
      <SEO
        path="/cases/projects"
        locale={locale}
        title={t('work.title')}
        description={t('work.desc')} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: t('nav.cases'), path: '/cases' },
          { name: t('work.eyebrow'), path: '/cases/projects' },
        ]} />
      <RealProjectsShowcase headingLevel="h1" showDemoCta />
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
  return { props: {} };
}
