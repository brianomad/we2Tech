import IndustryPage from '../../components/industry-page';
import { INDUSTRY_SLUGS, getIndustry } from '../../data/industries';

export default function IndustryDetail({ content }) {
  return <IndustryPage content={content} />;
}

export async function getStaticPaths() {
  return {
    paths: INDUSTRY_SLUGS.map((slug) => ({ params: { slug } })),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  return { props: { content: getIndustry(params.slug, 'en') } };
}
