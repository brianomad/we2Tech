import SEO from 'components/seo';
import Layout from 'components/layout';
import JsonLd from '../../../components/json-ld';
import { postsByLocale } from '../../../data/blog-data';
import { getTeamMember } from '../../../data/team';
import PostBody from '../../../components/blog-post-body';
import { useLocale, localizedPath } from '../../../locales';

export default function LocaleBlogPost({ post }) {
  const { locale, t } = useLocale();
  const url = `https://we2tech.pro${localizedPath(locale, `/blog/${post.slug}`)}`;
  return (
    <Layout>
      <SEO
        path={`/blog/${post.slug}`}
        locale={locale}
        title={`${post.title} | we2Tech`}
        description={post.description}
        type="article"
        publishedTime={post.date}
        modifiedTime={post.updated || post.date} />
      <JsonLd
        type="article"
        locale={locale}
        post={{ ...post, url, authorMember: getTeamMember(post.author) }} />
      <JsonLd
        type="breadcrumb"
        locale={locale}
        items={[
          { name: t('nav.home'), path: '/' },
          { name: t('blog.title'), path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ]} />
      {post.faq && post.faq.length ? (
        <JsonLd
          type="faqItems"
          locale={locale}
          items={post.faq.map((item) => ({ question: item.q, answer: item.a }))} />
      ) : null}
      <PostBody post={post} />
    </Layout>
  );
}

const LOCALE_CODES = ['zh', 'zh-cn'];

// Build one page per published slug per locale. Slugs are the union of every
// locale so that a partially translated post never leaves a dangling path,
// and getStaticProps falls back to the English body when a translation is
// missing. Without this, publishing an English-only post breaks `next build`
// because the localized path resolves to `undefined`.
export async function getStaticPaths() {
  const slugs = Array.from(
    new Set(
      LOCALE_CODES.flatMap((locale) =>
        (postsByLocale[locale] || []).map((post) => post.slug)
      ).concat(postsByLocale.en.map((post) => post.slug))
    )
  );
  return {
    paths: LOCALE_CODES.flatMap((locale) =>
      slugs.map((slug) => ({ params: { locale, slug } }))
    ),
    fallback: false,
  };
}

export async function getStaticProps({ params }) {
  const posts = postsByLocale[params.locale] || [];
  const post =
    posts.find((p) => p.slug === params.slug) ||
    postsByLocale.en.find((p) => p.slug === params.slug);

  if (!post) return { notFound: true };
  return { props: { post } };
}
