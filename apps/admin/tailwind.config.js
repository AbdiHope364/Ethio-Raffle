const baseConfig = require('@raffle/config/tailwind.config.base.js');

/** @type {import('tailwindcss').Config} */
module.exports = {
  ...baseConfig,
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    ...baseConfig.theme,
    extend: {
      ...(baseConfig.theme?.extend || {}),
      colors: {
        ...(baseConfig.theme?.extend?.colors || {}),
        admin: {
          bg: '#0B1120',
          sidebar: '#101827',
          card: '#151F30',
          elevated: '#1B273B',
          accent: '#10B981',
          amber: '#F59E0B',
          text: '#F8FAFC',
          muted: '#94A3B8',
          border: '#263449',
          danger: '#EF4444',
          success: '#22C55E',
        },
      },
    },
  },
};
