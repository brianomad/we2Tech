import SEO from 'components/seo';
import Layout from 'components/layout';
import JsonLd from '../../components/json-ld';
import Services from '../../sections/services';
import { useLocale } from '../../locales';
import { getServicesCopy } from '../../locales/services-copy';

export default function LocaleServices() {
  const { locale, t } = useLocale();
  const copy = getServicesCopy(locale);
  return (
    <Layout>
      <SEO
        path="/services"
        locale={locale}
        title={copy.seoTitle}
        description={copy.seoDesc} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: t('nav.services'), path: '/services' },
        ]} />
      <Services />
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
