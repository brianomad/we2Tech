import Document, { Html, Head, Main, NextScript } from 'next/document';

function detectHtmlLang(asPath) {
  const p = asPath ? asPath.split('?')[0] : '';
  if (p.startsWith('/zh-cn')) return 'zh-Hans-CN';
  if (p.startsWith('/zh')) return 'zh-Hant-HK';
  return 'en-HK';
}

class CustomDocument extends Document {
  static async getInitialProps(ctx) {
    const initialProps = await Document.getInitialProps(ctx);
    const asPath = ctx.req ? ctx.req.url : '';
    return { ...initialProps, htmlLang: detectHtmlLang(asPath) };
  }

  render() {
    return (
      <Html lang={this.props.htmlLang || 'en-HK'}>
        <Head>
          <link rel="icon" href="/favicon.ico" />
          <link rel="icon" href="/favicon.png" type="image/png" />
          <link rel="apple-touch-icon" href="/favicon.png" />
          <meta name="theme-color" content="#008B8B" />
          <link
            rel="preload"
            as="font"
            type="font/woff2"
            href="/fonts/ubuntu-400.woff2"
            crossOrigin="anonymous"
          />
          <link
            rel="preload"
            as="font"
            type="font/woff2"
            href="/fonts/ubuntu-700.woff2"
            crossOrigin="anonymous"
          />
          <link
            rel="alternate"
            type="application/rss+xml"
            title="we2Tech Insights"
            href="/feed.xml"
          />
          <style
            dangerouslySetInnerHTML={{
              __html: [
                "@font-face{font-family:'Ubuntu';font-style:normal;font-weight:300;font-display:swap;src:url('/fonts/ubuntu-300.woff2') format('woff2');}",
                "@font-face{font-family:'Ubuntu';font-style:normal;font-weight:400;font-display:swap;src:url('/fonts/ubuntu-400.woff2') format('woff2');}",
                "@font-face{font-family:'Ubuntu';font-style:normal;font-weight:500;font-display:swap;src:url('/fonts/ubuntu-500.woff2') format('woff2');}",
                "@font-face{font-family:'Ubuntu';font-style:normal;font-weight:700;font-display:swap;src:url('/fonts/ubuntu-700.woff2') format('woff2');}",
              ].join(''),
            }}
          />
          <noscript>
            <style>{`[data-reveal]{opacity:1!important;transform:none!important;}`}</style>
          </noscript>
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default CustomDocument;
