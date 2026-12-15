import IndustryPage from '../../../components/industry-page';
import { INDUSTRY_SLUGS, getIndustry } from '../../../data/industries';

export default function LocaleIndustryDetail({ content }) {
  return <IndustryPage content={content} />;
}

export async function getStaticPaths() {
  const locales = ['zh', 'zh-cn'];
  return {
    paths: locales.flatMap((locale) =>
      INDUSTRY_SLUGS.map((slug) => ({ params: { locale, slug } }))
    ),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  return { props: { content: getIndustry(params.slug, params.locale) } };
}
