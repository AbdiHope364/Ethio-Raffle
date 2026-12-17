const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  experimental: {
    outputFileTracingRoot: path.join(__dirname, '../../'),
  },

  // Transpile packages used by the web application.
  transpilePackages: [
    '@raffle/ui',
    '@raffle/utils',
    '@raffle/database',
    '@raffle/shared',
  ],

  // Enable standalone output when requested by deployment.
  output:
    process.env.NEXT_OUTPUT_STANDALONE === 'true'
      ? 'standalone'
      : undefined,

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },

  // Security response headers.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
