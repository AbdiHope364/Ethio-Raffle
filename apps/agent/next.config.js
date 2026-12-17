const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.join(__dirname, '../../'),
  ...(process.env.VERCEL ? { basePath: '/agent' } : {}),
  transpilePackages: [
    '@raffle/ui',
    '@raffle/utils',
    '@raffle/types',
    '@raffle/api-client',
  ],
};

module.exports = nextConfig;
