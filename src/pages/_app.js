import { useEffect } from 'react';
import Router from 'next/router';
import { ThemeProvider } from 'theme-ui';
import { StickyProvider } from '../contexts/app/app.provider';
import theme from 'theme';
import { initGA, logPageView } from 'analytics';
import { LocaleProvider, getLocaleInfo } from '../locales';
import SiteAnimations from '../components/site-animations';
import CookieConsent from '../components/cookie-consent';
import { getConsent } from '../analytics/consent';
import 'react-multi-carousel/lib/styles.css';
import 'react-modal-video/css/modal-video.min.css';
import 'rc-drawer/assets/index.css';

function detectLocale(asPath) {
  const p = asPath.split('?')[0];
  if (p.startsWith('/zh-cn')) return 'zh-cn';
  if (p.startsWith('/zh')) return 'zh';
  return 'en';
}

export default function CustomApp({ Component, pageProps, router }) {
  useEffect(() => {
    if (getConsent() === 'accepted') {
      initGA();
      logPageView();
    }
    const onRouteChange = () => {
      if (getConsent() === 'accepted') logPageView();
    };
    Router.events.on('routeChangeComplete', onRouteChange);
    return () => Router.events.off('routeChangeComplete', onRouteChange);
  }, []);

  const locale = detectLocale(router.asPath);
  const localeInfo = getLocaleInfo(locale);
  const isLocalConsole = router.pathname === '/console' || router.asPath.startsWith('/console');

  useEffect(() => {
    document.documentElement.lang = localeInfo.htmlLang;
  }, [localeInfo.htmlLang]);

  return (
    <ThemeProvider theme={theme}>
      <SiteAnimations />
      <StickyProvider>
        <LocaleProvider locale={locale}>
          <Component {...pageProps} />
          {isLocalConsole ? null : <CookieConsent />}
        </LocaleProvider>
      </StickyProvider>
    </ThemeProvider>
  );
}
