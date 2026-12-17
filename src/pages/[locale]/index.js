import SEO from 'components/seo';
import Layout from 'components/layout';
import Head from 'next/head';
import JsonLd from '../../components/json-ld';
import Home from '../../sections/home';
import Explore from '../../sections/explore';
import Reviews from '../../components/reviews';
import Stats from '../../sections/stats';
import TechStack from '../../sections/techStack';
import Instagram from '../../sections/instagram';
import Location from '../../sections/location';
import { useLocale } from '../../locales';

export default function LocaleIndex() {
  const { locale, t } = useLocale();
  return (
    <Layout>
      <Head>
        <link rel="preload" as="image" href="/images/home-hero.webp" type="image/webp" />
      </Head>
      <SEO path="/" locale={locale} title={t('seo.home.title')} description={t('seo.home.desc')} />
      <JsonLd type="organization" locale={locale} />
      <Home />
      <Explore />
      <Reviews />
      <Stats />
      <TechStack />
      <Instagram />
      <Location />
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
