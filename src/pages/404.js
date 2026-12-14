/** @jsx jsx */
import { jsx, Container, Box, Heading, Text } from 'theme-ui';
import SEO from 'components/seo';
import Layout from 'components/layout';
import { useLocale, localizedPath } from '../locales';

const copy = {
  en: {
    code: '404',
    title: 'Page not found',
    text: 'The page you were looking for has moved or no longer exists. Try one of these instead.',
  },
  zh: {
    code: '404',
    title: '找不到頁面',
    text: '你要尋找的頁面已移動或不存在。可以試試以下連結。',
  },
  'zh-cn': {
    code: '404',
    title: '找不到页面',
    text: '你要寻找的页面已移动或不存在。可以试试以下链接。',
  },
};

export default function NotFoundPage() {
  const { locale, t } = useLocale();
  const c = copy[locale] || copy.en;
  const links = [
    { href: localizedPath(locale, '/'), label: t('nav.home') },
    { href: localizedPath(locale, '/cases'), label: t('nav.cases') },
    { href: localizedPath(locale, '/blog'), label: t('nav.insights') },
    { href: localizedPath(locale, '/contact'), label: t('nav.contact') },
  ];

  return (
    <Layout>
      <SEO
        path="/"
        canonical={false}
        noindex
        title={`${c.title} | we2Tech`}
        description={c.text} />
      <Box as="section" sx={styles.section}>
        <Container sx={styles.container}>
          <Heading as="h1" sx={styles.code}>{c.code}</Heading>
          <Heading as="h2" sx={styles.title}>{c.title}</Heading>
          <Text as="p" sx={styles.text}>{c.text}</Text>
          <Box sx={styles.links}>
            {links.map((link) => (
              <a key={link.href} href={link.href} sx={styles.link}>
                {link.label}
              </a>
            ))}
          </Box>
        </Container>
      </Box>
    </Layout>
  );
}

const styles = {
  section: {
    pt: [8, null, 10],
    pb: [7, null, 9],
    backgroundColor: 'background_secondary',
    minHeight: '60vh',
  },
  container: {
    maxWidth: '640px',
    textAlign: 'center',
  },
  code: {
    fontSize: [6, null, 7],
    fontWeight: 700,
    color: 'teal',
    fontFamily: 'Ubuntu',
    lineHeight: 1,
    mb: 3,
  },
  title: {
    fontSize: [4, null, 5],
    fontWeight: 700,
    color: 'heading',
    fontFamily: 'Ubuntu',
    mb: 3,
  },
  text: {
    fontSize: 1,
    color: 'text',
    fontFamily: 'Ubuntu',
    lineHeight: 1.8,
  },
  links: {
    display: 'flex',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 3,
    mt: 4,
  },
  link: {
    display: 'inline-block',
    px: 4,
    py: 2,
    borderRadius: 30,
    backgroundColor: 'teal',
    color: 'white',
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    fontSize: 1,
  },
};
