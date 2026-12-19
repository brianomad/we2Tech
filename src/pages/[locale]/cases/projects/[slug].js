import SEO from 'components/seo';
import Layout from 'components/layout';
import JsonLd from '../../../../components/json-ld';
import RealProjectPage from '../../../../components/real-project-page';
import {
  REAL_PROJECT_SLUGS,
  getRealProject,
  localizedField,
} from '../../../../data/real-projects';
import { useLocale, localizedPath } from '../../../../locales';

export default function LocaleCaseProjectPage({ slug }) {
  const { locale, t } = useLocale();
  const project = getRealProject(slug);
  if (!project) return null;
  const title = localizedField(project, 'title', locale);
  const summary = localizedField(project, 'summary', locale);
  const url = `https://we2tech.pro${localizedPath(locale, `/cases/projects/${slug}`)}`;
  return (
    <Layout>
      <SEO
        path={`/cases/projects/${slug}`}
        locale={locale}
        title={`${title} | we2Tech`}
        description={summary} />
      <JsonLd
        type="caseStudy"
        locale={locale}
        project={{ title, summary, url, tech: project.tech }} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: t('nav.cases'), path: '/cases' },
          { name: t('work.eyebrow'), path: '/cases/projects' },
          { name: title, path: `/cases/projects/${slug}` },
        ]} />
      <RealProjectPage project={project} />
    </Layout>
  );
}

export async function getStaticPaths() {
  const locales = ['zh', 'zh-cn'];
  return {
    paths: locales.flatMap((locale) =>
      REAL_PROJECT_SLUGS.map((slug) => ({ params: { locale, slug } }))
    ),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  return { props: { slug: params.slug } };
}
