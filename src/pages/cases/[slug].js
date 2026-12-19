import SEO from 'components/seo';
import Layout from 'components/layout';
import CaseDemo from '../../sections/case-demo';
import JsonLd from '../../components/json-ld';
import cases from '../../sections/case-data';
import { caseSlug, findCaseBySlug } from '../../data/case-url';
import { isCaseIndexable } from '../../data/case-indexing';
import { caseFaqs } from '../../data/case-content';
import { useLocale } from '../../locales';

export default function CaseDemoPage({ item, demoCopy }) {
  const { locale, t } = useLocale();
  const slug = caseSlug(item);
  const faqs = caseFaqs(item, locale, t, {});
  return (
    <Layout>
      <SEO
        path={`/cases/${slug}`}
        locale={locale}
        title={`${item.title} Demo | we2Tech`}
        description={item.summary}
        noindex={!isCaseIndexable(item.id)} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: t('nav.cases'), path: '/cases' },
          { name: item.title, path: `/cases/${slug}` },
        ]} />
      {isCaseIndexable(item.id) ? (
        <JsonLd
          type="faqItems"
          locale={locale}
          items={faqs.map((faq) => ({ question: faq.q, answer: faq.a }))} />
      ) : null}
      <CaseDemo item={item} locale={locale} t={t} tagNames={{}} demoCopy={demoCopy} />
    </Layout>
  );
}

export async function getStaticPaths() {
  const paths = cases.map((c) => ({ params: { slug: caseSlug(c) } }));
  return { paths, fallback: false };
}

export async function getStaticProps({ params }) {
  const item = findCaseBySlug(cases, params.slug);
  const demoCopy = require('../../data/case-demos/' + item.id + '.json');
  return { props: { item, demoCopy } };
}
