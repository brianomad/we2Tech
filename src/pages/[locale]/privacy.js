import LegalPage from '../../components/legal-page';
import { privacyPage } from '../../data/legal-pages';
import { useLocale } from '../../locales';

export default function LocalePrivacy() {
  const { locale } = useLocale();
  return <LegalPage content={privacyPage[locale] || privacyPage.en} path="/privacy" />;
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
