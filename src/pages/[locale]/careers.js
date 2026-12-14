import CompanyPage from '../../components/company-page';
import { careersPage } from '../../data/company-pages';
import { useLocale } from '../../locales';

const CRUMB = { zh: '招聘', 'zh-cn': '招聘' };

export default function LocaleCareers() {
  const { locale } = useLocale();
  return (
    <CompanyPage
      content={careersPage[locale] || careersPage.en}
      path="/careers"
      crumb={CRUMB[locale] || 'Careers'}
    />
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
