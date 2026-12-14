import LegalPage from '../../components/legal-page';
import { termsPage } from '../../data/legal-pages';
import { useLocale } from '../../locales';

export default function LocaleTerms() {
  const { locale } = useLocale();
  return <LegalPage content={termsPage[locale] || termsPage.en} path="/terms" />;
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
