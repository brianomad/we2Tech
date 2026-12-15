import Layout from 'components/layout';
import SEO from 'components/seo';
import JsonLd from '../../components/json-ld';
import Industries from '../../sections/industries';
import { useLocale } from '../../locales';
import { getServicesCopy } from '../../locales/services-copy';

export default function LocaleIndustries() {
  const { locale, t } = useLocale();
  const copy = getServicesCopy(locale);
  return (
    <Layout>
      <SEO
        path="/industries"
        locale={locale}
        title={`${copy.industries} | we2Tech`}
        description={
          locale === 'zh'
            ? '為金融科技、醫療、物流與零售團隊建立軟件——圍繞每個行業的實際運作。'
            : '为金融科技、医疗、物流与零售团队构建软件——围绕每个行业的实际运营。'
        } />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: copy.industries, path: '/industries' },
        ]} />
      <Industries />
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
