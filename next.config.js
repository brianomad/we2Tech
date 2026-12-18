module.exports = {
  target: 'serverless',
  poweredByHeader: false,

  // Redirects and security headers live in vercel.json. Next 9.5 predates
  // stable support for them in the Vercel builder and applying them there has
  // broken production deploys before.
  webpack(config) {
    config.module.rules.push({
      test: /\.(png|jpe?g|gif|svg|ico|webp)$/,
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
