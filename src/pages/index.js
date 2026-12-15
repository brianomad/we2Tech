import SEO from 'components/seo';
import Layout from 'components/layout';
import Head from 'next/head';
import JsonLd from '../components/json-ld';
import Home from '../sections/home';
import Stats from '../sections/stats';
import TechStack from '../sections/techStack';
import Instagram from '../sections/instagram';
import Location from '../sections/location';
import { useLocale } from '../locales';

export default function IndexPage() {
  const { t } = useLocale();
  return (
    <Layout>
      <Head>
        <link rel="preload" as="image" href="/images/home-hero.jpg" />
      </Head>
      <SEO
        path="/"
        title={t('seo.home.title')}
        description={t('seo.home.desc')} />
      <JsonLd type="organization" />
      <Home />
      <Stats />
      <TechStack />
      <Instagram />
      <Location />
    </Layout>
  );
}
