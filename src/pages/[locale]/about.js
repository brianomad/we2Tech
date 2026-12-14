import CompanyPage from '../../components/company-page';
import { aboutPage } from '../../data/company-pages';
import { useLocale } from '../../locales';

const CRUMB = { zh: '關於我們', 'zh-cn': '关于我们' };

export default function LocaleAbout() {
  const { locale } = useLocale();
  return (
    <CompanyPage
      content={aboutPage[locale] || aboutPage.en}
      path="/about"
      crumb={CRUMB[locale] || 'About'}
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
