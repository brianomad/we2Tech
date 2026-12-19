/** @jsx jsx */
import { jsx, Container, Box, Text, Heading } from 'theme-ui';
import Link from 'next/link';
import Reveal from '../components/reveal';
import SectionHeader from '../components/section-header';
import { useLocale, localizedPath } from '../locales';
import { extraServices, EXTRA_SERVICE_SLUGS } from '../data/extra-services';
import { postsByLocale } from '../data/blog-data';
import { getTeamMember } from '../data/team';

function Block({ block, index, locale }) {
  if (block.type === 'h2') {
    return <Heading as="h2" sx={styles.h2}>{block.text}</Heading>;
  }
  if (block.type === 'ul') {
    return (
      <Box as="ul" sx={styles.ul}>
        {block.items.map((item, i) => (
          <Box as="li" key={i} sx={styles.li}>{item}</Box>
        ))}
      </Box>
    );
  }
  if (block.type === 'links') {
    return (
      <Box sx={styles.inlineLinks}>
        {block.items.map((item) => (
          <Link key={item.path} href={localizedPath(locale, item.path)} passHref>
            <a sx={styles.inlineLink}>{item.label} ↗</a>
          </Link>
        ))}
      </Box>
    );
  }
  return <Text as="p" sx={styles.p}>{block.text}</Text>;
}

export default function PostBody({ post }) {
  const { locale, t } = useLocale();
  const authorMember = post.author ? getTeamMember(post.author) : null;
  const localize = (value) =>
    (value && (value[locale] || value.en)) || '';
  const authorName = authorMember ? localize(authorMember.name) : t('nav.about');
  const authorPath = authorMember ? '/team' : '/about';
  const related = [
    { slug: 'mobile-app-development', label: t('serviceNames.0') },
    { slug: 'web-app-development', label: t('serviceNames.1') },
    ...EXTRA_SERVICE_SLUGS.map((slug) => ({
      slug,
      label: (extraServices[slug][locale] || extraServices[slug].en).name,
    })),
  ];
  const faqLabels = {
    en: 'Frequently asked questions',
    zh: '常見問題',
    'zh-cn': '常见问题',
  };
  const updatedLabels = {
    en: 'Last updated',
    zh: '最後更新',
    'zh-cn': '最后更新',
  };
  const allPosts = postsByLocale[locale] || postsByLocale.en;
  const currentTags = post.tags || [];
  const relatedPosts = allPosts
    .filter((item) => item.slug !== post.slug)
    .map((item) => {
      const shared = (item.tags || []).filter((tag) => currentTags.includes(tag)).length;
      const sameCategory = item.category === post.category ? 1 : 0;
      return { item, score: shared * 2 + sameCategory };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.item);
  return (
    <section sx={styles.section}>
      <Container sx={styles.container}>
        <SectionHeader
          as="h1"
          eyebrow={post.category}
          title={post.title}
          slogan={post.description}
          icColor={true} />
        <Reveal delay={0.1}>
          <Box sx={styles.metaRow}>
            <Text sx={styles.date}>{post.date}</Text>
            {post.updated && post.updated !== post.date ? (
              <>
                <Text sx={styles.dot}>·</Text>
                <Text sx={styles.updated}>
                  {updatedLabels[locale] || updatedLabels.en} {post.updated}
                </Text>
              </>
            ) : null}
            <Text sx={styles.dot}>·</Text>
            <Text sx={styles.readingTime}>{post.readingTime}</Text>
            <Text sx={styles.dot}>·</Text>
            <Text sx={styles.tags}>{post.tags.join(' · ')}</Text>
          </Box>
          <Text as="p" sx={styles.byline}>
            {t('post.byline')} ·{' '}
            <Link href={localizedPath(locale, authorPath)} passHref>
              <a sx={styles.bylineLink}>{authorName}</a>
            </Link>
          </Text>
        </Reveal>
        <Reveal delay={0.15}>
          <Box sx={styles.body}>
            {post.content.map((block, index) => (
              <Block key={index} block={block} index={index} locale={locale} />
            ))}
          </Box>
        </Reveal>
        {post.source && post.source.url ? (
          <Reveal delay={0.18}>
            <Box sx={styles.sourceBox}>
              <Text sx={styles.sourceText}>
                {t('blog.sourceLabel')}:{' '}
                <a
                  href={post.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={styles.sourceLink}>
                  {post.source.name}
                </a>
              </Text>
              <a
                href={post.source.url}
                target="_blank"
                rel="noopener noreferrer"
                sx={styles.sourceCta}>
                {t('blog.readOriginal')}
              </a>
            </Box>
          </Reveal>
        ) : null}
        {post.faq && post.faq.length ? (
          <Reveal delay={0.185}>
            <Box sx={styles.faqBox}>
              <Text sx={styles.relatedTitle}>
                {faqLabels[locale] || faqLabels.en}
              </Text>
              {post.faq.map((item) => (
                <Box key={item.q} sx={styles.faqItem}>
                  <Heading as="h3" sx={styles.faqQ}>{item.q}</Heading>
                  <Text as="p" sx={styles.faqA}>{item.a}</Text>
                </Box>
              ))}
            </Box>
          </Reveal>
        ) : null}
        <Reveal delay={0.19}>
          <Box sx={styles.relatedBox}>
            <Text sx={styles.relatedTitle}>{t('post.relatedTitle')}</Text>
            <Box sx={styles.relatedLinks}>
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={localizedPath(locale, `/services/${item.slug}`)}
                  passHref>
                  <a sx={styles.relatedLink}>{item.label}</a>
                </Link>
              ))}
            </Box>
          </Box>
        </Reveal>
        <Reveal delay={0.2}>
          <Box sx={styles.relatedBox}>
            <Text sx={styles.relatedTitle}>{t('post.moreTitle')}</Text>
            <Box sx={styles.relatedLinks}>
              {relatedPosts.map((item) => (
                <Link
                  key={item.slug}
                  href={localizedPath(locale, `/blog/${item.slug}`)}
                  passHref>
                  <a sx={styles.relatedLink}>{item.title}</a>
                </Link>
              ))}
            </Box>
          </Box>
        </Reveal>
        <Reveal delay={0.2}>
          <Box sx={styles.ctaBox}>
            <Heading as="h3" sx={styles.ctaTitle}>{t('post.similarTitle')}</Heading>
            <Text sx={styles.ctaText}>
              {t('post.similarText')}
            </Text>
            <a href={localizedPath(locale, '/contact')}>
              <Box as="button" sx={styles.ctaBtn}>{t('post.bookFree')}</Box>
            </a>
          </Box>
        </Reveal>
      </Container>
    </section>
  );
}

const styles = {
  section: {
    pt: [8, null, 10],
    pb: [7, null, 9],
    backgroundColor: 'background_secondary',
  },
  container: {
    maxWidth: ['100%', null, null, '860px'],
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    mt: 3,
    flexWrap: 'wrap',
  },
  date: {
    fontSize: 0,
    fontFamily: 'Ubuntu',
    color: 'text_secondary',
  },
  updated: {
    fontSize: 0,
    fontFamily: 'Ubuntu',
    color: 'text_secondary',
  },
  readingTime: {
    fontSize: 0,
    fontFamily: 'Ubuntu',
    color: 'text_secondary',
  },
  tags: {
    fontSize: 0,
    fontFamily: 'Ubuntu',
    color: 'teal',
    fontWeight: 600,
  },
  dot: {
    color: 'text_secondary',
  },
  body: {
    mt: [4, null, 5],
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 12,
    p: [4, null, 6],
  },
  h2: {
    fontFamily: 'Ubuntu',
    fontSize: 3,
    fontWeight: 700,
    color: 'heading',
    mt: 4,
    mb: 2,
    '&:first-of-type': {
      mt: 0,
    },
  },
  p: {
    fontFamily: 'Ubuntu',
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    mb: 3,
  },
  ul: {
    mb: 3,
    pl: 3,
  },
  li: {
    fontFamily: 'Ubuntu',
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    mb: 2,
    '::marker': {
      color: 'teal',
    },
  },
  inlineLinks: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
    mt: 3,
    mb: 3,
  },
  inlineLink: {
    display: 'inline-block',
    px: 3,
    py: 2,
    borderRadius: 30,
    backgroundColor: 'rgba(0,139,139,0.08)',
    color: 'teal',
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    '&:hover': {
      backgroundColor: 'teal',
      color: 'white',
    },
  },
  sourceBox: {
    mt: 4,
    px: [4, null, 5],
    py: [3, null, 4],
    backgroundColor: 'white',
    border: '1px dashed',
    borderColor: 'border_color',
    borderRadius: 12,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 2,
  },
  sourceText: {
    fontSize: 0,
    fontFamily: 'Ubuntu',
    color: 'text_secondary',
  },
  sourceLink: {
    color: 'teal',
    fontWeight: 700,
  },
  sourceCta: {
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    color: 'teal',
    textDecoration: 'none',
    '&:hover': {
      textDecoration: 'underline',
    },
  },
  byline: {
    fontSize: 0,
    fontFamily: 'Ubuntu',
    color: 'text_secondary',
    textAlign: 'center',
    mt: 2,
  },
  bylineLink: {
    color: 'teal',
    fontWeight: 700,
    textDecoration: 'none',
  },
  relatedBox: {
    mt: 4,
    p: [4, null, 5],
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 12,
  },
  faqBox: {
    mt: 4,
    p: [4, null, 5],
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'border_color',
    borderRadius: 12,
  },
  faqItem: {
    pt: 3,
    pb: 3,
    borderTop: '1px solid',
    borderColor: 'border_color',
    '&:first-of-type': {
      borderTop: 'none',
      pt: 0,
    },
    '&:last-of-type': {
      pb: 0,
    },
  },
  faqQ: {
    fontFamily: 'Ubuntu',
    fontSize: 2,
    fontWeight: 700,
    color: 'heading',
    mb: 2,
  },
  faqA: {
    fontFamily: 'Ubuntu',
    fontSize: 1,
    lineHeight: 1.8,
    color: 'text',
    m: 0,
  },
  relatedTitle: {
    display: 'block',
    fontSize: 0,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '1px',
    color: 'teal',
    fontFamily: 'Ubuntu',
    mb: 3,
  },
  relatedLinks: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 2,
  },
  relatedLink: {
    display: 'inline-block',
    px: 3,
    py: 2,
    borderRadius: 30,
    backgroundColor: 'rgba(0,139,139,0.08)',
    color: 'teal',
    fontSize: 0,
    fontWeight: 700,
    fontFamily: 'Ubuntu',
    textDecoration: 'none',
    transition: 'all 0.2s ease',
    '&:hover': {
      backgroundColor: 'teal',
      color: 'white',
    },
  },
  ctaBox: {
    mt: 5,
    textAlign: 'center',
    p: [4, null, 5],
    backgroundColor: 'white',
    border: '1px solid',
    borderColor: 'teal',
    borderRadius: 12,
  },
  ctaTitle: {
    fontFamily: 'Ubuntu',
    fontSize: 3,
    fontWeight: 700,
    color: 'heading',
    mb: 2,
  },
  ctaText: {
    fontFamily: 'Ubuntu',
    fontSize: 1,
    color: 'text',
    mb: 4,
    maxWidth: '480px',
    mx: 'auto',
    lineHeight: 1.7,
  },
  ctaBtn: {
    fontFamily: 'Ubuntu',
    fontWeight: 700,
    fontSize: 1,
    color: 'white',
    backgroundColor: 'teal',
    border: 'none',
    borderRadius: 8,
    py: '12px',
    px: '28px',
    cursor: 'pointer',
    transition: 'all 0.25s',
    '&:hover': {
      backgroundColor: 'secondary',
    },
  },
};
