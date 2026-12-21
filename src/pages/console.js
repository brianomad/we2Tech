import Head from 'next/head';
import SocialConsole from '../components/console/social-console';
import { isConsoleAllowed } from '../lib/console/store';

export default function ConsolePage({ allowed }) {
  if (!allowed) return null;
  return (
    <>
      <Head>
        <title>we2Tech Social Console (Local)</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <SocialConsole />
    </>
  );
}

export async function getServerSideProps({ req, res }) {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  if (!isConsoleAllowed(req)) {
    // Next 9 does not support `notFound: true` from getServerSideProps;
    // return an empty 404 response instead (never render the console).
    res.statusCode = 404;
    return { props: { allowed: false } };
  }
  return { props: { allowed: true } };
}
