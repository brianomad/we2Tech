module.exports = {
  target: 'serverless',
  poweredByHeader: false,

  async redirects() {
    // Case pages used to be generated under both their slug and their numeric
    // id. Only slugs are generated now; send any surviving numeric links to the
    // case index instead of returning a 404.
    return [
      {
        source: '/cases/:slug(\\d+)',
        destination: '/cases',
        permanent: true,
      },
      {
        source: '/zh/cases/:slug(\\d+)',
        destination: '/zh/cases',
        permanent: true,
      },
      {
        source: '/zh-cn/cases/:slug(\\d+)',
        destination: '/zh-cn/cases',
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },

  webpack(config) {
    config.module.rules.push({
      test: /\.(png|jpg|gif|svg|ico)$/,
      use: {
        loader: 'file-loader',
        options: {
          publicPath: '/_next/static/images',
          outputPath: 'static/images',
          name: '[name]-[hash].[ext]',
        },
      },
    });
    return config;
  },
};
