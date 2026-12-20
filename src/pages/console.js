import Head from 'next/head';
import SocialConsole from '../components/console/social-console';
import { isConsoleAllowed } from '../lib/console/store';

export default function ConsolePage() {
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
    return { notFound: true };
  }
  return { props: {} };
}
