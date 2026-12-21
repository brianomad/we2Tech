import { useEffect } from 'react';
import Head from 'next/head';
import SocialConsole from '../components/console/social-console';
import { isConsoleAllowed } from '../lib/console/store';

export default function ConsolePage({ allowed, redirectTo }) {
  useEffect(() => {
    if (!allowed || !redirectTo || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('local') === '1') return;
    try {
      const target = new URL(redirectTo, window.location.origin);
      params.forEach((value, key) => {
        if (key !== 'local') target.searchParams.set(key, value);
      });
      window.location.replace(target.toString());
    } catch (err) {
      // stay on the fallback link below
    }
  }, [allowed, redirectTo]);

  if (!allowed) return null;

  if (redirectTo) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          fontFamily: 'Ubuntu, sans-serif',
          color: '#16343a',
          background: '#f2f6f7',
          textAlign: 'center',
          lineHeight: 1.6,
        }}>
        <div>
          <strong>Opening the primary we2Tech console…</strong>
          <br />
          <a href={redirectTo} style={{ color: '#006D6D', fontWeight: 700 }}>
            {redirectTo}
          </a>
          <br />
          <span style={{ fontSize: 13, color: '#5d7a80' }}>
            This local instance is a secondary dev copy. Use{' '}
            <a href="/console?local=1" style={{ color: '#006D6D' }}>
              ?local=1
            </a>{' '}
            to open it anyway.
          </span>
        </div>
      </div>
    );
  }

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
    return { props: { allowed: false, redirectTo: '' } };
  }
  const localBypass = req.query && req.query.local === '1';
  return {
    props: {
      allowed: true,
      redirectTo:
        !localBypass && process.env.CONSOLE_PRIMARY_URL ? process.env.CONSOLE_PRIMARY_URL : '',
    },
  };
}
