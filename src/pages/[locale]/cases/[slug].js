import SEO from 'components/seo';
import Layout from 'components/layout';
import CaseDemo from '../../../sections/case-demo';
import JsonLd from '../../../components/json-ld';
import zhCases, { tagNames as zhTagNames } from '../../../data/case-data-zh';
import zhCnCases, { tagNames as zhCnTagNames } from '../../../data/case-data-zh-cn';
import { caseSlug, findCaseBySlug } from '../../../data/case-url';
import { isCaseIndexable } from '../../../data/case-indexing';
import { caseFaqs } from '../../../data/case-content';
import { useLocale } from '../../../locales';

const byLocale = { zh: zhCases, 'zh-cn': zhCnCases };
const tagNamesByLocale = { zh: zhTagNames, 'zh-cn': zhCnTagNames };

export default function LocaleCaseDemo({ item, tagNames, demoCopy }) {
  const { locale, t } = useLocale();
  const slug = caseSlug(item);
  const faqs = caseFaqs(item, locale, t, tagNames);
  return (
    <Layout>
      <SEO
        path={`/cases/${slug}`}
        locale={locale}
        title={`${item.title} | we2Tech`}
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
      <CaseDemo item={item} locale={locale} t={t} tagNames={tagNames} demoCopy={demoCopy} />
    </Layout>
  );
}

export async function getStaticPaths() {
  const locales = ['zh', 'zh-cn'];
  return {
    paths: locales.flatMap((locale) =>
      byLocale[locale].map((c) => ({
        params: { locale, slug: caseSlug(c) },
      }))
    ),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const list = byLocale[params.locale];
  const item = findCaseBySlug(list, params.slug);
  const demoCopy = require('../../../data/case-demos/' + item.id + '.json');
  return { props: { item, tagNames: tagNamesByLocale[params.locale], demoCopy } };
}
